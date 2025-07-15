import { Point, Measurement, MEASUREMENT_COLORS } from '@/types/measurement';

const getEffectivePixelsPerMm = (
  contextPixelsPerMm: number,
  calibrationScale: number,
  scaleOption: string
): number => {
  const contextPpm = contextPixelsPerMm || 0;
  const calibScale = calibrationScale || 0;
  
  if (contextPpm > 1) {
    return contextPpm;
  }
  if (calibScale > 1) {
    return calibScale;
  }
  const scaleRatio = getScaleRatio(scaleOption);
  return Math.max(1 / scaleRatio, 0.001);
};

const getScaleRatio = (scaleStr?: string | null): number => {
  if (!scaleStr || typeof scaleStr !== 'string') return 100;
  try {
    const parts = scaleStr.split(':');
    if (parts.length === 2) {
      const first = parseInt(parts[0], 10);
      const second = parseInt(parts[1], 10);
      if (!isNaN(first) && !isNaN(second) && first > 0 && second > 0) {
        return second / first;
      }
    }
  } catch (error) {
    console.warn('Error parsing scale ratio:', error);
  }
  return 100;
};

const calculateDistance = (p1: Point, p2: Point): number => {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
};

const calculatePolygonArea = (points: Point[]): number => {
  if (points.length < 3) return 0;
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  return Math.abs(area) / 2;
};

const calculateDimensions = (points: Point[], effectivePixelsPerMm: number): { width: number; length: number } => {
  if (points.length < 3) return { width: 0, length: 0 };
  
  let minX = points[0].x, maxX = points[0].x;
  let minY = points[0].y, maxY = points[0].y;
  
  points.forEach(point => {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  });
  
  const pixelWidth = maxX - minX;
  const pixelHeight = maxY - minY;
  
  return {
    width: (pixelWidth / effectivePixelsPerMm) / 1000,
    length: (pixelHeight / effectivePixelsPerMm) / 1000
  };
};

export const createMeasurement = (
  points: Point[],
  measurements: Measurement[],
  contextPixelsPerMm: number,
  calibrationScale: number,
  scaleOption: string,
  measurementType: 'length' | 'area'
): Measurement | null => {
  if (points.length < 2) return null;
  
  try {
    const colorIndex = measurements.length % MEASUREMENT_COLORS.length;
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
    const effectivePixelsPerMm = getEffectivePixelsPerMm(contextPixelsPerMm, calibrationScale, scaleOption);
    
    if (measurementType === 'length' && points.length === 2) {
      const pixelDistance = calculateDistance(points[0], points[1]);
      const realDistanceMm = pixelDistance / effectivePixelsPerMm;
      const lengthM = realDistanceMm / 1000;
      
      return {
        id,
        points,
        type: 'length',
        value: lengthM,
        unit: 'm',
        label: `Length ${measurements.filter(m => m.type === 'length').length + 1}`,
        color: MEASUREMENT_COLORS[colorIndex].name,
        pixelsPerMm: effectivePixelsPerMm
      };
    } else if (measurementType === 'area' && points.length >= 3) {
      const pixelArea = calculatePolygonArea(points);
      const realAreaMm2 = pixelArea / (effectivePixelsPerMm * effectivePixelsPerMm);
      const areaM2 = realAreaMm2 / 1000000;
      const dimensions = calculateDimensions(points, effectivePixelsPerMm);
      
      return {
        id,
        points,
        type: 'area',
        value: areaM2,
        unit: 'm²',
        label: `Area ${measurements.filter(m => m.type === 'area').length + 1}`,
        color: MEASUREMENT_COLORS[colorIndex].name,
        height: 2.6,
        width: dimensions.width,
        length: dimensions.length,
        pixelsPerMm: effectivePixelsPerMm
      };
    }
  } catch (error) {
    console.error('Error creating measurement:', error);
  }
  
  return null;
};

export { getEffectivePixelsPerMm };