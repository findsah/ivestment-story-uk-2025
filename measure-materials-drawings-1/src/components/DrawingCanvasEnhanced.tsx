import React, { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MousePointer, Square, Trash2 } from 'lucide-react';
import { Measurement, Point, MEASUREMENT_COLORS } from '@/types/measurement';
import { AreaDetector } from './AreaDetector';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

interface DrawingCanvasEnhancedProps {
  imageUrl: string | null;
  pixelsPerMm: number;
  onMeasurementAdded: (measurement: Measurement) => void;
  onMeasurementSelected: (measurement: Measurement | null) => void;
  scaleOption: string;
  calibrationScale: number;
}

const DrawingCanvasEnhanced: React.FC<DrawingCanvasEnhancedProps> = ({ 
  imageUrl, pixelsPerMm, onMeasurementAdded, onMeasurementSelected, scaleOption, calibrationScale
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [mode, setMode] = useState<'select' | 'draw'>('select');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showAutoDialog, setShowAutoDialog] = useState(false);

  const getEffectivePixelsPerMm = (): number => {
    if (calibrationScale > 0) return calibrationScale;
    const parts = scaleOption.split(':');
    if (parts.length === 2) {
      const drawingUnit = parseInt(parts[0]);
      const realUnit = parseInt(parts[1]);
      return drawingUnit / realUnit;
    }
    return 1;
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      measurements.forEach((measurement, index) => {
        const color = MEASUREMENT_COLORS[index % MEASUREMENT_COLORS.length];
        ctx.strokeStyle = color.stroke;
        ctx.fillStyle = color.fill;
        ctx.lineWidth = 2;
        
        if (measurement.type === 'area' && measurement.points.length >= 3) {
          ctx.beginPath();
          ctx.moveTo(measurement.points[0].x, measurement.points[0].y);
          for (let i = 1; i < measurement.points.length; i++) {
            ctx.lineTo(measurement.points[i].x, measurement.points[i].y);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      });
      
      if (currentPoints.length > 0) {
        ctx.strokeStyle = '#ef4444';
        ctx.fillStyle = '#ef4444';
        ctx.lineWidth = 2;
        currentPoints.forEach(point => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI);
          ctx.fill();
        });
      }
    };
    img.src = imageUrl;
  };

  useEffect(() => {
    if (imageUrl) {
      const img = new Image();
      img.onload = () => setImageLoaded(true);
      img.src = imageUrl;
    }
  }, [imageUrl]);

  useEffect(() => {
    drawCanvas();
  }, [imageLoaded, measurements, currentPoints, imageUrl]);

  useEffect(() => {
    const areaMeasurements = measurements.filter(m => m.type === 'area');
    if (areaMeasurements.length === 1 && canvasRef.current && !showAutoDialog) {
      setShowAutoDialog(true);
    }
  }, [measurements, showAutoDialog]);

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    return { x, y };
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

  const createMeasurement = (points: Point[]): Measurement | null => {
    if (points.length < 3) return null;
    const colorIndex = measurements.length % MEASUREMENT_COLORS.length;
    const effectivePixelsPerMm = getEffectivePixelsPerMm();
    const pixelArea = calculatePolygonArea(points);
    const realAreaMm2 = pixelArea / (effectivePixelsPerMm * effectivePixelsPerMm);
    const areaM2 = realAreaMm2 / 1000000;
    
    return {
      id: Date.now().toString(),
      points,
      type: 'area',
      value: areaM2,
      unit: 'm²',
      label: `Area ${measurements.filter(m => m.type === 'area').length + 1}`,
      color: MEASUREMENT_COLORS[colorIndex].name,
      height: 2600,
      pixelsPerMm: effectivePixelsPerMm
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoordinates(e);
    if (!coords || mode !== 'draw') return;
    setCurrentPoints([...currentPoints, coords]);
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

  const handleAutoMeasure = () => {
    if (!canvasRef.current) return;
    const detector = new AreaDetector(canvasRef.current);
    const detectedAreas = detector.detectAreas();
    const effectivePixelsPerMm = getEffectivePixelsPerMm();
    
    const newMeasurements = detectedAreas.slice(0, 4).map((area, index) => {
      const colorIndex = (measurements.length + index) % MEASUREMENT_COLORS.length;
      const pixelArea = calculatePolygonArea(area.points);
      const realAreaMm2 = pixelArea / (effectivePixelsPerMm * effectivePixelsPerMm);
      const areaM2 = realAreaMm2 / 1000000;
      
      return {
        id: area.id,
        points: area.points,
        type: 'area' as const,
        value: areaM2,
        unit: 'm²',
        label: `Area ${measurements.filter(m => m.type === 'area').length + index + 1}`,
        color: MEASUREMENT_COLORS[colorIndex].name,
        height: 2600,
        pixelsPerMm: effectivePixelsPerMm
      };
    });
    
    const updatedMeasurements = [...measurements, ...newMeasurements];
    setMeasurements(updatedMeasurements);
    newMeasurements.forEach(measurement => onMeasurementAdded(measurement));
    setShowAutoDialog(false);
  };

  const clearAll = () => {
    setMeasurements([]);
    setCurrentPoints([]);
    onMeasurementSelected(null);
    setShowAutoDialog(false);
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
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Auto-Measure Canvas</CardTitle>
          <div className="flex gap-2">
            <Button variant={mode === 'select' ? 'default' : 'outline'} size="sm" onClick={() => setMode('select')}>
              <MousePointer className="h-4 w-4 mr-1" />Select
            </Button>
            <Button variant={mode === 'draw' ? 'default' : 'outline'} size="sm" onClick={() => setMode('draw')} disabled={!hasScale}>
              <Square className="h-4 w-4 mr-1" />Draw Area
            </Button>
            {currentPoints.length >= 3 && (
              <Button size="sm" onClick={finishDrawing}>Finish Area</Button>
            )}
            <Button variant="destructive" size="sm" onClick={clearAll}>
              <Trash2 className="h-4 w-4 mr-1" />Clear
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-auto max-h-96">
            <canvas ref={canvasRef} onClick={handleCanvasClick} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} className={mode === 'select' ? 'cursor-pointer' : 'cursor-crosshair'} />
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={showAutoDialog} onOpenChange={setShowAutoDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Auto-Measure All Areas</DialogTitle></DialogHeader>
          <p>Would you like to automatically measure all detected areas using the same scale?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAutoDialog(false)}>Cancel</Button>
            <Button onClick={handleAutoMeasure}>Auto-Measure All</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DrawingCanvasEnhanced;