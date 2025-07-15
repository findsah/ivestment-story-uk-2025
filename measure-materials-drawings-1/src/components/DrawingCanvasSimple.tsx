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
  type: 'area';
  value: number;
  unit: string;
  label: string;
  color: string;
  pixelsPerMm?: number;
}

interface DrawingCanvasSimpleProps {
  imageUrl: string | null;
  pixelsPerMm: number;
  onMeasurementAdded: (measurement: Measurement) => void;
  onMeasurementSelected: (measurement: Measurement | null) => void;
  scaleOption: string;
  calibrationScale: number;
}

const AREA_COLORS = [
  { fill: 'rgba(59, 130, 246, 0.3)', stroke: '#3b82f6', name: 'Floor' },
  { fill: 'rgba(16, 185, 129, 0.3)', stroke: '#10b981', name: 'Ceiling' },
  { fill: 'rgba(245, 158, 11, 0.3)', stroke: '#f59e0b', name: 'Wall 1' },
  { fill: 'rgba(239, 68, 68, 0.3)', stroke: '#ef4444', name: 'Wall 2' },
  { fill: 'rgba(139, 92, 246, 0.3)', stroke: '#8b5cf6', name: 'Wall 3' },
  { fill: 'rgba(236, 72, 153, 0.3)', stroke: '#ec4899', name: 'Wall 4' }
];

const DrawingCanvasSimple: React.FC<DrawingCanvasSimpleProps> = ({ 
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
  const [selectedMeasurement, setSelectedMeasurement] = useState<Measurement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      imageRef.current = img;
      redrawCanvas();
    };
    img.src = imageUrl;
  }, [imageUrl]);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !imageRef.current) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imageRef.current, 0, 0);

    // Draw completed measurements
    measurements.forEach((measurement, index) => {
      const colorIndex = index % AREA_COLORS.length;
      const color = AREA_COLORS[colorIndex];
      
      if (measurement.points.length >= 3) {
        ctx.beginPath();
        ctx.moveTo(measurement.points[0].x, measurement.points[0].y);
        measurement.points.forEach(point => {
          ctx.lineTo(point.x, point.y);
        });
        ctx.closePath();
        
        // Highlight selected measurement
        const isSelected = selectedMeasurement?.id === measurement.id;
        ctx.fillStyle = isSelected ? 'rgba(255, 255, 0, 0.4)' : color.fill;
        ctx.fill();
        ctx.strokeStyle = isSelected ? '#ffd700' : color.stroke;
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.stroke();
        
        // Add label
        const centerX = measurement.points.reduce((sum, p) => sum + p.x, 0) / measurement.points.length;
        const centerY = measurement.points.reduce((sum, p) => sum + p.y, 0) / measurement.points.length;
        
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${measurement.label}\n${measurement.value.toFixed(2)} ${measurement.unit}`, centerX, centerY);
      }
    });

    // Draw current drawing
    if (currentPoints.length > 0) {
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      currentPoints.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.stroke();

      // Draw points
      currentPoints.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#000';
        ctx.fill();
      });
    }
  };

  useEffect(() => {
    redrawCanvas();
  }, [measurements, currentPoints, selectedMeasurement]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    
    if (mode === 'select') {
      // Check if click is inside any measurement
      const clickedMeasurement = measurements.find(measurement => {
        if (measurement.points.length < 3) return false;
        
        // Point-in-polygon test
        let inside = false;
        for (let i = 0, j = measurement.points.length - 1; i < measurement.points.length; j = i++) {
          if (((measurement.points[i].y > y) !== (measurement.points[j].y > y)) &&
              (x < (measurement.points[j].x - measurement.points[i].x) * (y - measurement.points[i].y) / (measurement.points[j].y - measurement.points[i].y) + measurement.points[i].x)) {
            inside = !inside;
          }
        }
        return inside;
      });
      
      setSelectedMeasurement(clickedMeasurement || null);
      onMeasurementSelected(clickedMeasurement || null);
    } else if (mode === 'draw') {
      setCurrentPoints(prev => [...prev, { x, y }]);
    }
  };

  const finishMeasurement = () => {
    if (currentPoints.length < 3) return;
    
    const effectivePixelsPerMm = calibrationScale > 0 ? calibrationScale : pixelsPerMm;
    
    let area = 0;
    for (let i = 0; i < currentPoints.length; i++) {
      const j = (i + 1) % currentPoints.length;
      area += currentPoints[i].x * currentPoints[j].y;
      area -= currentPoints[j].x * currentPoints[i].y;
    }
    
    const pixelArea = Math.abs(area) / 2;
    const realAreaMm2 = pixelArea / (effectivePixelsPerMm * effectivePixelsPerMm);
    const areaM2 = realAreaMm2 / 1000000;
    
    const colorIndex = measurements.length % AREA_COLORS.length;
    const colorName = AREA_COLORS[colorIndex].name;
    const colorHex = AREA_COLORS[colorIndex].stroke;
    
    const measurement: Measurement = {
      id: Date.now().toString(),
      points: [...currentPoints],
      type: 'area',
      value: areaM2,
      unit: 'm²',
      label: colorName,
      color: colorHex,
      pixelsPerMm: effectivePixelsPerMm
    };
    
    setMeasurements(prev => [...prev, measurement]);
    onMeasurementAdded(measurement);
    setCurrentPoints([]);
  };

  const clearAll = () => {
    setMeasurements([]);
    setCurrentPoints([]);
    setSelectedMeasurement(null);
    onMeasurementSelected(null);
  };

  if (!imageUrl) {
    return (
      <Card className="w-full h-96 flex items-center justify-center">
        <p className="text-gray-500">Upload a drawing to start measuring</p>
      </Card>
    );
  }

  const hasScale = calibrationScale > 0 || scaleOption !== '';

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Area Measurement Canvas</CardTitle>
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
            Draw Area
          </Button>
          {currentPoints.length >= 3 && (
            <Button size="sm" onClick={finishMeasurement}>
              Finish Area
            </Button>
          )}
          <Button variant="destructive" size="sm" onClick={clearAll}>
            <Trash2 className="h-4 w-4 mr-1" />
            Clear
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-auto max-h-96">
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

export default DrawingCanvasSimple;