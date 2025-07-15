import React, { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MousePointer, Square, Trash2, Ruler } from 'lucide-react';
import { drawCanvas } from './DrawingCanvasRender';
import { useAppContext } from '@/contexts/AppContext';
import { Point, Measurement } from '@/types/measurement';
import { createMeasurement, getEffectivePixelsPerMm } from './DrawingCanvasCore';

interface DrawingCanvasProps {
  imageUrl: string | null;
  pixelsPerMm: number;
  onMeasurementAdded: (measurement: Measurement) => void;
  onMeasurementSelected: (measurement: Measurement | null) => void;
  scaleOption: string;
  calibrationScale: number;
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ 
  imageUrl, 
  pixelsPerMm, 
  onMeasurementAdded, 
  onMeasurementSelected,
  scaleOption,
  calibrationScale
}) => {
  const { pixelsPerMm: contextPixelsPerMm } = useAppContext();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [mode, setMode] = useState<'select' | 'area' | 'length'>('select');
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    try {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      
      if (x < 0 || y < 0 || x > imageDimensions.width || y > imageDimensions.height) {
        return null;
      }
      
      return { x, y };
    } catch (error) {
      console.error('Error getting canvas coordinates:', error);
      return null;
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    try {
      const coords = getCanvasCoordinates(e);
      if (!coords) return;
      
      if (mode === 'length') {
        const newPoints = [...currentPoints, coords];
        if (newPoints.length === 2) {
          // Auto-finish length measurement after 2 points
          const measurement = createMeasurement(
            newPoints, 
            measurements, 
            contextPixelsPerMm || 0, 
            calibrationScale, 
            scaleOption, 
            'length'
          );
          if (measurement) {
            const updatedMeasurements = [...measurements, measurement];
            setMeasurements(updatedMeasurements);
            onMeasurementAdded(measurement);
            onMeasurementSelected(measurement);
          }
          setCurrentPoints([]);
        } else {
          setCurrentPoints(newPoints);
        }
      } else if (mode === 'area') {
        const newPoints = [...currentPoints, coords];
        setCurrentPoints(newPoints);
      }
    } catch (error) {
      console.error('Error handling canvas click:', error);
    }
  };

  const finishDrawing = () => {
    try {
      if (mode === 'area' && currentPoints.length >= 3) {
        const measurement = createMeasurement(
          currentPoints, 
          measurements, 
          contextPixelsPerMm || 0, 
          calibrationScale, 
          scaleOption, 
          'area'
        );
        if (measurement) {
          const updatedMeasurements = [...measurements, measurement];
          setMeasurements(updatedMeasurements);
          onMeasurementAdded(measurement);
          onMeasurementSelected(measurement);
        }
      }
      setCurrentPoints([]);
    } catch (error) {
      console.error('Error finishing drawing:', error);
      setCurrentPoints([]);
    }
  };

  const clearAll = () => {
    setMeasurements([]);
    setCurrentPoints([]);
    onMeasurementSelected(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && imageUrl) {
      const img = new Image();
      img.onload = () => {
        try {
          setImageDimensions({ width: img.width, height: img.height });
          drawCanvas(canvas, imageUrl, measurements, currentPoints);
        } catch (error) {
          console.error('Error drawing canvas:', error);
        }
      };
      img.onerror = (error) => {
        console.error('Failed to load image:', error);
      };
      img.src = imageUrl;
    }
  }, [imageUrl, measurements, currentPoints]);

  if (!imageUrl) {
    return (
      <Card className="w-full h-96 flex items-center justify-center">
        <p className="text-gray-500">Upload a drawing to start measuring</p>
      </Card>
    );
  }

  const canFinish = mode === 'area' && currentPoints.length >= 3;
  const hasScale = getEffectivePixelsPerMm(contextPixelsPerMm || 0, calibrationScale, scaleOption) > 1;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Drawing Canvas</CardTitle>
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
            variant={mode === 'length' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode('length')}
            disabled={!hasScale}
          >
            <Ruler className="h-4 w-4 mr-1" />
            Length
          </Button>
          <Button
            variant={mode === 'area' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode('area')}
            disabled={!hasScale}
          >
            <Square className="h-4 w-4 mr-1" />
            Area
          </Button>
          {canFinish && (
            <Button size="sm" onClick={finishDrawing}>
              Finish Area
            </Button>
          )}
          <Button variant="destructive" size="sm" onClick={clearAll}>
            <Trash2 className="h-4 w-4 mr-1" />
            Clear All
          </Button>
        </div>
        {!hasScale && (
          <p className="text-sm text-amber-600">
            ⚠️ Please calibrate the scale or select a scale option first
          </p>
        )}
        {hasScale && (
          <div className="text-sm space-y-1">
            <p className="text-blue-600">
              Scale: {scaleOption || 'Calibrated'} {(contextPixelsPerMm || 0) > 1 ? '(Calibrated)' : '(Estimated)'}
            </p>
            <p className="text-gray-600">
              Pixels per mm: {getEffectivePixelsPerMm(contextPixelsPerMm || 0, calibrationScale, scaleOption).toFixed(4)}
            </p>
          </div>
        )}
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
        {mode === 'length' && hasScale && (
          <p className="text-sm text-gray-600 mt-2">
            Click 2 points to measure length. Measurement will be created automatically.
          </p>
        )}
        {mode === 'area' && hasScale && (
          <p className="text-sm text-gray-600 mt-2">
            Click to add points for area measurement. Click "Finish Area" when done (minimum 3 points).
          </p>
        )}
        {currentPoints.length > 0 && (
          <div className="mt-2 text-sm text-blue-600">
            Points added: {currentPoints.length} | 
            {mode === 'length' && currentPoints.length === 1 && ' Add 1 more point to complete length measurement'}
            {mode === 'area' && currentPoints.length < 3 && ` Add ${3 - currentPoints.length} more points minimum for area`}
            {mode === 'area' && currentPoints.length >= 3 && ' Ready for area measurement - click "Finish Area"'}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DrawingCanvas;