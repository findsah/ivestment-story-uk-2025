import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Ruler, Target, RotateCcw, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAppContext } from '@/contexts/AppContext';
import ScaleDisplay from '@/components/ScaleDisplay';

interface ScaleCalibrationProps {
  imageUrl: string | null;
  onCalibrationChange: (pixelsPerMm: number) => void;
}

const ScaleCalibration: React.FC<ScaleCalibrationProps> = ({
  imageUrl,
  onCalibrationChange
}) => {
  const { isCalibrated, setIsCalibrated, setPixelsPerMm, setCurrentScale } = useAppContext();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [calibrationPoints, setCalibrationPoints] = useState<{x: number, y: number}[]>([]);
  const [knownDistance, setKnownDistance] = useState<string>('1000');
  const [unit, setUnit] = useState<string>('mm');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 600, height: 400 });

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const img = new Image();
    img.onload = () => {
      canvas.width = Math.min(img.width, 800);
      canvas.height = Math.min(img.height, 600);
      setCanvasSize({ width: canvas.width, height: canvas.height });
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setImageLoaded(true);
      
      // Draw calibration points and line
      if (calibrationPoints.length > 0) {
        ctx.strokeStyle = '#EF4444';
        ctx.fillStyle = '#EF4444';
        ctx.lineWidth = 3;
        
        calibrationPoints.forEach((point, index) => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 6, 0, 2 * Math.PI);
          ctx.fill();
          
          // Add point labels
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px Arial';
          ctx.textAlign = 'center';
          ctx.fillText((index + 1).toString(), point.x, point.y + 4);
          ctx.fillStyle = '#EF4444';
        });
        
        if (calibrationPoints.length === 2) {
          ctx.beginPath();
          ctx.moveTo(calibrationPoints[0].x, calibrationPoints[0].y);
          ctx.lineTo(calibrationPoints[1].x, calibrationPoints[1].y);
          ctx.stroke();
          
          // Show distance label
          const midX = (calibrationPoints[0].x + calibrationPoints[1].x) / 2;
          const midY = (calibrationPoints[0].y + calibrationPoints[1].y) / 2;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(midX - 30, midY - 10, 60, 20);
          ctx.fillStyle = '#EF4444';
          ctx.font = 'bold 12px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(`${knownDistance}${unit}`, midX, midY + 4);
        }
      }
    };
    img.src = imageUrl;
  };

  useEffect(() => {
    drawCanvas();
  }, [imageUrl, calibrationPoints, knownDistance, unit]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!imageLoaded || calibrationPoints.length >= 2) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const point = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
    
    setCalibrationPoints(prev => [...prev, point]);
  };

  const calculateScale = () => {
    if (calibrationPoints.length !== 2 || !knownDistance) return;
    
    const distance = parseFloat(knownDistance);
    if (isNaN(distance) || distance <= 0) {
      toast({
        title: 'Invalid Distance',
        description: 'Please enter a valid distance value',
        variant: 'destructive'
      });
      return;
    }
    
    const dx = calibrationPoints[1].x - calibrationPoints[0].x;
    const dy = calibrationPoints[1].y - calibrationPoints[0].y;
    const pixelDistance = Math.sqrt(dx * dx + dy * dy);
    
    // Convert to mm if needed
    const distanceInMm = unit === 'mm' ? distance : distance * 1000;
    const pixelsPerMm = pixelDistance / distanceInMm;
    
    // Determine scale based on calibration
    const scaleRatio = distanceInMm / pixelDistance;
    let detectedScale = '1:1';
    
    if (scaleRatio > 0.001 && scaleRatio <= 0.01) detectedScale = '1:100';
    else if (scaleRatio > 0.01 && scaleRatio <= 0.02) detectedScale = '1:50';
    else if (scaleRatio > 0.02 && scaleRatio <= 0.05) detectedScale = '1:20';
    else if (scaleRatio > 0.05 && scaleRatio <= 0.1) detectedScale = '1:10';
    else if (scaleRatio > 0.1 && scaleRatio <= 0.2) detectedScale = '1:5';
    else if (scaleRatio > 0.2 && scaleRatio <= 0.5) detectedScale = '1:2';
    else if (scaleRatio > 0.5) detectedScale = '1:1';
    
    setPixelsPerMm(pixelsPerMm);
    setIsCalibrated(true);
    setCurrentScale(detectedScale);
    onCalibrationChange(pixelsPerMm);
    
    toast({
      title: 'Scale Calibrated',
      description: `Scale detected as ${detectedScale} (${pixelsPerMm.toFixed(4)} pixels per mm)`,
    });
  };

  const resetCalibration = () => {
    setCalibrationPoints([]);
    setIsCalibrated(false);
    setPixelsPerMm(1);
    setCurrentScale(null);
    onCalibrationChange(1);
  };

  return (
    <Card className={`border-2 ${isCalibrated ? 'border-green-200 bg-green-50' : 'border-blue-200 bg-blue-50'}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Scale Calibration
          </CardTitle>
          <Badge variant={isCalibrated ? 'default' : 'secondary'}>
            {isCalibrated ? '✓ Calibrated' : 'Not Calibrated'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Scale Display */}
        {isCalibrated && (
          <ScaleDisplay showCard={true} />
        )}
        
        {imageUrl && (
          <div className="space-y-4">
            <canvas
              ref={canvasRef}
              className="border border-gray-300 rounded-lg cursor-crosshair w-full max-w-full"
              onClick={handleCanvasClick}
              style={{ maxHeight: '400px' }}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="distance">Known Distance</Label>
                <Input
                  id="distance"
                  type="number"
                  value={knownDistance}
                  onChange={(e) => setKnownDistance(e.target.value)}
                  placeholder="Enter distance"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <select
                  id="unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="mm">Millimeters (mm)</option>
                  <option value="m">Meters (m)</option>
                </select>
              </div>
              
              <div className="flex items-end gap-2">
                <Button
                  onClick={calculateScale}
                  disabled={calibrationPoints.length !== 2 || !knownDistance}
                  className="flex-1"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Calibrate
                </Button>
                <Button
                  variant="outline"
                  onClick={resetCalibration}
                  disabled={calibrationPoints.length === 0 && !isCalibrated}
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
              <p className="font-medium mb-1">Instructions:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Click two points on the drawing that represent a known distance</li>
                <li>Enter the actual distance between those points</li>
                <li>Click "Calibrate" to set the scale</li>
              </ol>
              <p className="mt-2 text-xs">
                Points selected: {calibrationPoints.length}/2
              </p>
            </div>
          </div>
        )}
        
        {!imageUrl && (
          <div className="text-center py-8 text-gray-500">
            <Ruler className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Upload a drawing to start scale calibration</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ScaleCalibration;