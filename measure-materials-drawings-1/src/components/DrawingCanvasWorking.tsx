import React, { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MousePointer, Square, Trash2 } from 'lucide-react';
import { renderCanvas } from './CanvasRenderer';

interface Point { x: number; y: number; }

interface Measurement {
  id: string; points: Point[]; type: 'length' | 'area'; value: number; unit: string;
  label: string; color: string; height?: number; pixelsPerMm?: number;
  taskType?: string; customName?: string;
}

interface Props {
  imageUrl: string | null; pixelsPerMm: number;
  onMeasurementAdded: (measurement: Measurement) => void;
  onMeasurementSelected: (measurement: Measurement | null) => void;
  scaleOption: string; calibrationScale: number; measurements: Measurement[];
  onMeasurementUpdate: (id: string, updates: Partial<Measurement>) => void;
}

const COLORS = [
  { fill: 'rgba(59, 130, 246, 0.3)', stroke: '#3b82f6', name: 'Blue' },
  { fill: 'rgba(16, 185, 129, 0.3)', stroke: '#10b981', name: 'Green' },
  { fill: 'rgba(245, 158, 11, 0.3)', stroke: '#f59e0b', name: 'Amber' },
  { fill: 'rgba(139, 92, 246, 0.3)', stroke: '#8b5cf6', name: 'Purple' },
  { fill: 'rgba(239, 68, 68, 0.3)', stroke: '#ef4444', name: 'Red' },
  { fill: 'rgba(236, 72, 153, 0.3)', stroke: '#ec4899', name: 'Pink' }
];

const DrawingCanvasWorking: React.FC<Props> = ({
  imageUrl, onMeasurementAdded, onMeasurementSelected, scaleOption,
  calibrationScale, measurements, onMeasurementUpdate
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [mode, setMode] = useState<'select' | 'draw'>('select');
  const [imgDimensions, setImgDimensions] = useState({ width: 0, height: 0 });
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 });

  const calculateDistance = (p1: Point, p2: Point): number => {
    const dx = p2.x - p1.x; const dy = p2.y - p1.y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const calculatePolygonArea = (points: Point[]): number => {
    if (points.length < 3) return 0;
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      area += points[i].x * points[j].y - points[j].x * points[i].y;
    }
    return Math.abs(area) / 2;
  };

  const getScaleRatio = (): number => {
    if (calibrationScale > 0) return calibrationScale;
    if (!scaleOption) return 10;
    const parts = scaleOption.split(':');
    if (parts.length === 2) {
      const drawing = parseInt(parts[0]);
      const real = parseInt(parts[1]);
      return real / drawing;
    }
    return 10;
  };

  const createMeasurement = (points: Point[]): Measurement | null => {
    if (!points || points.length < 2) return null;
    
    const colorIndex = measurements.length % COLORS.length;
    const id = Date.now().toString();
    const scaleRatio = getScaleRatio();
    
    if (points.length === 2) {
      const pixelDistance = calculateDistance(points[0], points[1]);
      const realDistance = pixelDistance * scaleRatio;
      const lengthM = realDistance / 1000;
      
      return {
        id, points, type: 'length', value: lengthM, unit: 'm',
        label: `Length ${measurements.filter(m => m.type === 'length').length + 1}`,
        color: COLORS[colorIndex].name, pixelsPerMm: scaleRatio
      };
    }
    
    if (points.length >= 3) {
      const pixelArea = calculatePolygonArea(points);
      const realArea = pixelArea * scaleRatio * scaleRatio;
      const areaM2 = realArea / 1000000;
      
      return {
        id, points, type: 'area', value: areaM2, unit: 'm²',
        label: `Area ${measurements.filter(m => m.type === 'area').length + 1}`,
        color: COLORS[colorIndex].name, pixelsPerMm: scaleRatio, height: 2600
      };
    }
    
    return null;
  };

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !imgDimensions.width || !canvasDimensions.width) return null;
    
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // Convert from canvas display coordinates to image coordinates
    const scaleX = imgDimensions.width / canvasDimensions.width;
    const scaleY = imgDimensions.height / canvasDimensions.height;
    
    return {
      x: clickX * scaleX,
      y: clickY * scaleY
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoordinates(e);
    if (!coords || mode === 'select') return;
    
    const newPoints = [...currentPoints, coords];
    setCurrentPoints(newPoints);
  };

  const finishDrawing = () => {
    const measurement = createMeasurement(currentPoints);
    if (measurement) {
      onMeasurementAdded(measurement);
      onMeasurementSelected(measurement);
    }
    setCurrentPoints([]);
  };

  const clearAll = () => {
    setCurrentPoints([]);
    onMeasurementSelected(null);
    measurements.forEach(measurement => {
      onMeasurementUpdate(measurement.id, { points: [] });
    });
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    renderCanvas(canvas, imageUrl, measurements, currentPoints, imgDimensions, setImgDimensions, setCanvasDimensions);
  };

  useEffect(() => { drawCanvas(); }, [imageUrl, measurements, currentPoints]);

  if (!imageUrl) {
    return (
      <Card className="w-full h-96 flex items-center justify-center">
        <p className="text-gray-500">Upload a drawing to start measuring</p>
      </Card>
    );
  }

  const hasScale = calibrationScale > 0 || (scaleOption && scaleOption !== '');
  const canFinish = currentPoints.length === 2 || currentPoints.length >= 3;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Drawing Canvas - Enhanced Measurements</CardTitle>
        <div className="flex gap-2 flex-wrap">
          <Button variant={mode === 'select' ? 'default' : 'outline'} size="sm" onClick={() => setMode('select')}>
            <MousePointer className="h-4 w-4 mr-1" />Select
          </Button>
          <Button variant={mode === 'draw' ? 'default' : 'outline'} size="sm" onClick={() => setMode('draw')} disabled={!hasScale}>
            <Square className="h-4 w-4 mr-1" />Draw
          </Button>
          {canFinish && (
            <Button size="sm" onClick={finishDrawing}>
              Finish
            </Button>
          )}
          <Button variant="destructive" size="sm" onClick={clearAll}>
            <Trash2 className="h-4 w-4 mr-1" />Clear All
          </Button>
        </div>
        {mode === 'draw' && (
          <div className="text-sm text-blue-600 bg-blue-50 p-2 rounded">
            Click to add points. 2 points = length, 3+ points = area (floors/ceilings)
          </div>
        )}
        {currentPoints.length > 0 && (
          <div className="text-sm text-green-600">
            Points: {currentPoints.length} | 
            {currentPoints.length === 1 && ' Add 1+ more points'}
            {currentPoints.length === 2 && ' Ready for length OR add more for area'}
            {currentPoints.length >= 3 && ' Ready for area measurement (m²)'}
          </div>
        )}
        {!hasScale && (
          <p className="text-sm text-amber-600">Please calibrate scale or select a scale option to start measuring</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden" style={{ height: '500px' }}>
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
            className={mode === 'select' ? 'cursor-pointer' : 'cursor-crosshair'}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default DrawingCanvasWorking;