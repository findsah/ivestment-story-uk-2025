import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Target, RotateCcw, Check, Ruler } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAppContext } from '@/contexts/AppContext';
import AutoScaleDetector from './AutoScaleDetector';
import ScaleDropdown from './ScaleDropdown';

interface EnhancedScaleCalibrationProps {
  imageUrl: string | null;
  onCalibrationChange: (pixelsPerMm: number) => void;
}

const EnhancedScaleCalibration: React.FC<EnhancedScaleCalibrationProps> = ({
  imageUrl,
  onCalibrationChange
}) => {
  const { isCalibrated, setIsCalibrated, setPixelsPerMm, currentScale, setCurrentScale } = useAppContext();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [calibrationPoints, setCalibrationPoints] = useState<{x: number, y: number}[]>([]);
  const [knownDistance, setKnownDistance] = useState<string>('1000');
  const [unit, setUnit] = useState<string>('mm');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [detectedScale, setDetectedScale] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('auto');

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const img = new Image();
    img.onload = () => {
      canvas.width = Math.min(img.width, 800);
      canvas.height = Math.min(img.height, 600);
      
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
        }
      }
    };
    img.src = imageUrl;
  };

  useEffect(() => {
    drawCanvas();
  }, [imageUrl, calibrationPoints]);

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
    
    const distanceInMm = unit === 'mm' ? distance : distance * 1000;
    const pixelsPerMm = pixelDistance / distanceInMm;
    
    applyScale(pixelsPerMm, 'Manual Calibration');
  };

  const applyScale = (pixelsPerMm: number, source: string) => {
    setPixelsPerMm(pixelsPerMm);
    setIsCalibrated(true);
    onCalibrationChange(pixelsPerMm);
    
    toast({
      title: 'Scale Applied',
      description: `${source}: ${pixelsPerMm.toFixed(4)} pixels per mm`,
    });
  };

  const handleAutoScaleDetected = (scale: string, pixelsPerMm: number) => {
    setDetectedScale(scale);
    setCurrentScale(scale);
    applyScale(pixelsPerMm, `Auto-detected ${scale}`);
  };

  const handleScaleDropdownChange = (scale: string, pixelsPerMm: number) => {
    setCurrentScale(scale);
    applyScale(pixelsPerMm, `Selected ${scale}`);
  };

  const resetCalibration = () => {
    setCalibrationPoints([]);
    setIsCalibrated(false);
    setPixelsPerMm(1);
    setDetectedScale(null);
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
          <div className="flex items-center gap-2">
            <Badge variant={isCalibrated ? 'default' : 'secondary'}>
              {isCalibrated ? '✓ Calibrated' : 'Not Calibrated'}
            </Badge>
            {currentScale && (
              <Badge variant="outline" className="bg-blue-100 text-blue-800 font-semibold">
                Scale: {currentScale}
              </Badge>
            )}
          </div>
        </div>
        {isCalibrated && currentScale && (
          <div className="mt-2 p-3 bg-green-100 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <Ruler className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">
                Current Scale: {currentScale}
              </span>
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="auto">Auto Detect</TabsTrigger>
            <TabsTrigger value="preset">Scale Presets</TabsTrigger>
            <TabsTrigger value="manual">Manual</TabsTrigger>
          </TabsList>
          
          <TabsContent value="auto" className="space-y-4">
            <AutoScaleDetector
              imageUrl={imageUrl}
              onScaleDetected={handleAutoScaleDetected}
            />
          </TabsContent>
          
          <TabsContent value="preset" className="space-y-4">
            <ScaleDropdown
              currentScale={currentScale}
              onScaleChange={handleScaleDropdownChange}
              detectedScale={detectedScale}
            />
          </TabsContent>
          
          <TabsContent value="manual" className="space-y-4">
            {imageUrl && (
              <>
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
                  </div>
                </div>
                
                <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium mb-1">Instructions:</p>
                  <p>Click two points on the drawing that represent a known distance, then enter the actual distance.</p>
                  <p className="mt-1 text-xs">Points selected: {calibrationPoints.length}/2</p>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-between items-center mt-4 pt-4 border-t">
          <Button
            variant="outline"
            onClick={resetCalibration}
            disabled={!isCalibrated && calibrationPoints.length === 0}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          
          {isCalibrated && (
            <div className="text-sm text-green-600 font-medium">
              ✓ Scale calibrated and ready for measurements
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default EnhancedScaleCalibration;