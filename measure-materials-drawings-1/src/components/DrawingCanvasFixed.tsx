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
  taskType?: string;
  customName?: string;
}

interface DrawingCanvasFixedProps {
  imageUrl: string | null;
  pixelsPerMm: number;
  onMeasurementAdded: (measurement: Measurement) => void;
  onMeasurementSelected: (measurement: Measurement | null) => void;
  scaleOption: string;
  calibrationScale: number;
  measurements: Measurement[];
  onMeasurementUpdate: (id: string, updates: Partial<Measurement>) => void;
}

const COLORS = [
  { name: 'Blue', hex: '#3B82F6', stroke: '#1D4ED8' },
  { name: 'Green', hex: '#10B981', stroke: '#047857' },
  { name: 'Amber', hex: '#F59E0B', stroke: '#D97706' },
  { name: 'Purple', hex: '#8B5CF6', stroke: '#7C3AED' },
  { name: 'Red', hex: '#EF4444', stroke: '#DC2626' },
  { name: 'Pink', hex: '#EC4899', stroke: '#DB2777' }
];

const DrawingCanvasFixed: React.FC<DrawingCanvasFixedProps> = ({ 
  imageUrl, 
  pixelsPerMm, 
  onMeasurementAdded, 
  onMeasurementSelected,
  scaleOption,
  calibrationScale,
  measurements,
  onMeasurementUpdate
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [mode, setMode] = useState<'select' | 'draw'>('select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

  const calculateDistance = (p1: Point, p2: Point): number => {
    return Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
  };

  const getScaleRatio = (scale: string): number => {
    if (!scale) return 100;
    const parts = scale.split(':');
    return parts.length === 2 ? parseInt(parts[1]) / parseInt(parts[0]) : 100;
  };

  const createMeasurement = (points: Point[]): Measurement | null => {
    if (points.length !== 2) return null;
    
    const colorIndex = measurements.length % COLORS.length;
    const pixelDistance = calculateDistance(points[0], points[1]);
    const scaleRatio = getScaleRatio(scaleOption);
    
    let lengthM = 0;
    if (calibrationScale > 0) {
      lengthM = (pixelDistance / calibrationScale) / 1000;
    } else {
      lengthM = (pixelDistance * scaleRatio / 10) / 1000;
    }
    
    return {
      id: Date.now().toString(),
      points,
      type: 'length',
      value: lengthM,
      unit: 'm',
      label: `Length ${measurements.filter(m => m.type === 'length').length + 1}`,
      color: COLORS[colorIndex].name,
      pixelsPerMm: calibrationScale || (10 / scaleRatio)
    };
  };

  const getCanvasCoords = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / canvasSize.width) * imageSize.width;
    const y = ((e.clientY - rect.top) / canvasSize.height) * imageSize.height;
    
    return { x, y };
  };

  const handleClick = (e: React.MouseEvent) => {
    const coords = getCanvasCoords(e);
    if (!coords) return;
    
    if (mode === 'select') {
      const clicked = findMeasurementAt(coords);
      setSelectedId(clicked?.id || null);
      onMeasurementSelected(clicked);
    } else {
      const newPoints = [...currentPoints, coords];
      setCurrentPoints(newPoints);
      
      if (newPoints.length === 2) {
        const measurement = createMeasurement(newPoints);
        if (measurement) {
          onMeasurementAdded(measurement);
        }
        setCurrentPoints([]);
      }
    }
  };

  const findMeasurementAt = (point: Point): Measurement | null => {
    for (const m of measurements) {
      for (const p of m.points) {
        const canvasP = {
          x: (p.x / imageSize.width) * canvasSize.width,
          y: (p.y / imageSize.height) * canvasSize.height
        };
        const clickP = {
          x: (point.x / imageSize.width) * canvasSize.width,
          y: (point.y / imageSize.height) * canvasSize.height
        };
        if (calculateDistance(canvasP, clickP) < 15) return m;
      }
    }
    return null;
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const img = new Image();
    img.onload = () => {
      const maxWidth = 800;
      const maxHeight = 600;
      const ratio = Math.min(maxWidth / img.width, maxHeight / img.height);
      
      const width = img.width * ratio;
      const height = img.height * ratio;
      
      canvas.width = width;
      canvas.height = height;
      setCanvasSize({ width, height });
      setImageSize({ width: img.width, height: img.height });
      
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      
      // Draw measurements with enhanced visibility
      measurements.forEach(m => {
        const color = COLORS.find(c => c.name === m.color) || COLORS[0];
        const isSelected = selectedId === m.id;
        
        ctx.strokeStyle = isSelected ? '#FF0000' : color.stroke;
        ctx.lineWidth = isSelected ? 6 : 4;
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 4;
        
        const points = m.points.map(p => ({
          x: (p.x / img.width) * width,
          y: (p.y / img.height) * height
        }));
        
        // Draw line
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        ctx.lineTo(points[1].x, points[1].y);
        ctx.stroke();
        
        // Draw points
        ctx.shadowBlur = 0;
        points.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, isSelected ? 12 : 8, 0, 2 * Math.PI);
          ctx.fillStyle = isSelected ? '#FF0000' : color.hex;
          ctx.fill();
          
          ctx.beginPath();
          ctx.arc(p.x, p.y, isSelected ? 12 : 8, 0, 2 * Math.PI);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.stroke();
        });
      });
      
      // Draw current points
      if (currentPoints.length > 0) {
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 4;
        ctx.shadowBlur = 4;
        
        currentPoints.forEach(p => {
          const canvasP = {
            x: (p.x / img.width) * width,
            y: (p.y / img.height) * height
          };
          
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(canvasP.x, canvasP.y, 10, 0, 2 * Math.PI);
          ctx.fillStyle = '#FF0000';
          ctx.fill();
          
          ctx.beginPath();
          ctx.arc(canvasP.x, canvasP.y, 10, 0, 2 * Math.PI);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.stroke();
        });
      }
    };
    img.src = imageUrl;
  };

  useEffect(() => {
    draw();
  }, [imageUrl, measurements, currentPoints, selectedId]);

  if (!imageUrl) {
    return (
      <Card className="w-full h-96 flex items-center justify-center">
        <p className="text-gray-500">Upload a drawing to start measuring</p>
      </Card>
    );
  }

  const hasScale = calibrationScale > 0 || scaleOption;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Drawing Canvas - Enhanced</CardTitle>
        <div className="flex gap-2">
          <Button 
            variant={mode === 'select' ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setMode('select')}
          >
            <MousePointer className="h-4 w-4 mr-1" />
            Select
          </Button>
          <Button 
            variant={mode === 'draw' ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setMode('draw')}
            disabled={!hasScale}
          >
            <Square className="h-4 w-4 mr-1" />
            Measure
          </Button>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={() => {
              setCurrentPoints([]);
              setSelectedId(null);
              onMeasurementSelected(null);
            }}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Clear
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden bg-gray-100">
          <canvas
            ref={canvasRef}
            onClick={handleClick}
            className={`max-w-full cursor-${mode === 'select' ? 'pointer' : 'crosshair'}`}
            style={{ display: 'block' }}
          />
        </div>
        {!hasScale && (
          <p className="text-amber-600 text-sm mt-2">
            Please set scale calibration or select scale option to measure
          </p>
        )}
        {currentPoints.length === 1 && (
          <p className="text-blue-600 text-sm mt-2">
            Click second point to complete measurement
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default DrawingCanvasFixed;