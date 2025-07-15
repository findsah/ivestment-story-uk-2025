import React, { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MousePointer, Square, Trash2 } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface Measurement {
  id: string;
  points: Point[];
  type: 'length' | 'area';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
  pixelsPerMm?: number;
}

interface DrawingCanvasProps {
  imageUrl: string | null;
  pixelsPerMm: number;
  onMeasurementAdded: (measurement: Measurement) => void;
  onMeasurementSelected: (measurement: Measurement | null) => void;
  scaleOption: string;
  calibrationScale: number;
}

const MEASUREMENT_COLORS = [
  { fill: 'rgba(59, 130, 246, 0.25)', stroke: '#3b82f6', name: 'Blue' },
  { fill: 'rgba(16, 185, 129, 0.25)', stroke: '#10b981', name: 'Green' },
  { fill: 'rgba(245, 158, 11, 0.25)', stroke: '#f59e0b', name: 'Amber' },
  { fill: 'rgba(139, 92, 246, 0.25)', stroke: '#8b5cf6', name: 'Purple' }
];

const DrawingCanvasComplete: React.FC<DrawingCanvasProps> = ({ 
  imageUrl, 
  pixelsPerMm, 
  onMeasurementAdded, 
  onMeasurementSelected,
  scaleOption,
  calibrationScale
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [mode, setMode] = useState<'select' | 'draw'>('select');

  const calculateDistance = (p1: Point, p2: Point): number => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const calculatePolygonArea = (points: Point[]): number => {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      area += points[i].x * points[j].y;
      area -= points[j].x * points[i].y;
    }
    return Math.abs(area) / 2;
  };

  const getScaleRatio = (scaleStr: string): number => {
    const parts = scaleStr.split(':');
    if (parts.length === 2) {
      return parseInt(parts[1]) / parseInt(parts[0]);
    }
    return 100;
  };

  const createMeasurement = (points: Point[]): Measurement | null => {
    if (points.length < 2) return null;
    
    const colorIndex = measurements.length % MEASUREMENT_COLORS.length;
    const id = Date.now().toString();
    const scaleRatio = getScaleRatio(scaleOption);
    
    if (points.length === 2) {
      const pixelDistance = calculateDistance(points[0], points[1]);
      let lengthM = 0;
      
      if (calibrationScale > 0) {
        const lengthMm = pixelDistance / calibrationScale;
        lengthM = lengthMm / 1000;
      } else {
        const lengthMm = pixelDistance * scaleRatio / 10;
        lengthM = lengthMm / 1000;
      }
      
      return {
        id,
        points,
        type: 'length',
        value: lengthM,
        unit: 'm',
        label: `Length ${measurements.filter(m => m.type === 'length').length + 1}`,
        color: MEASUREMENT_COLORS[colorIndex].name,
        pixelsPerMm: calibrationScale || (10 / scaleRatio)
      };
    } else if (points.length >= 3) {
      const pixelArea = calculatePolygonArea(points);
      let areaM2 = 0;
      
      if (calibrationScale > 0) {
        const areaMm2 = pixelArea / (calibrationScale * calibrationScale);
        areaM2 = areaMm2 / 1000000;
      } else {
        const pixelsPerMmFallback = 10 / scaleRatio;
        const areaMm2 = pixelArea / (pixelsPerMmFallback * pixelsPerMmFallback);
        areaM2 = areaMm2 / 1000000;
      }
      
      return {
        id,
        points,
        type: 'area',
        value: areaM2,
        unit: 'm²',
        label: `Area ${measurements.filter(m => m.type === 'area').length + 1}`,
        color: MEASUREMENT_COLORS[colorIndex].name,
        height: 2600,
        pixelsPerMm: calibrationScale || (10 / scaleRatio)
      };
    }
    
    return null;
  };

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoordinates(e);
    if (!coords) return;
    
    if (mode === 'draw') {
      const newPoints = [...currentPoints, coords];
      setCurrentPoints(newPoints);
    }
  };

  const finishDrawing = () => {
    const measurement = createMeasurement(currentPoints);
    if (measurement) {
      const updatedMeasurements = [...measurements, measurement];
      setMeasurements(updatedMeasurements);
      onMeasurementAdded(measurement);
      onMeasurementSelected(measurement);
    }
    setCurrentPoints([]);
  };

  const clearAll = () => {
    setMeasurements([]);
    setCurrentPoints([]);
    onMeasurementSelected(null);
  };