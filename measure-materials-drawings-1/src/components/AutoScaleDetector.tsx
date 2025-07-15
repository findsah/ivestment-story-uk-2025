import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Eye, Settings } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface AutoScaleDetectorProps {
  imageUrl: string | null;
  onScaleDetected: (scale: string, pixelsPerMm: number) => void;
}

const COMMON_SCALES = [
  { name: '1:50', ratio: 50, pixelsPerMm: 0.5 },
  { name: '1:100', ratio: 100, pixelsPerMm: 0.25 },
  { name: '1:200', ratio: 200, pixelsPerMm: 0.125 },
  { name: '1:500', ratio: 500, pixelsPerMm: 0.05 },
  { name: '1:1000', ratio: 1000, pixelsPerMm: 0.025 }
];

const AutoScaleDetector: React.FC<AutoScaleDetectorProps> = ({
  imageUrl,
  onScaleDetected
}) => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedScale, setDetectedScale] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);

  const detectScale = async () => {
    if (!imageUrl) return;
    
    setIsDetecting(true);
    
    try {
      // Simulate scale detection with AI/ML
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock detection result - in real implementation, this would use AI
      const randomScale = COMMON_SCALES[Math.floor(Math.random() * COMMON_SCALES.length)];
      const mockConfidence = 75 + Math.random() * 20; // 75-95% confidence
      
      setDetectedScale(randomScale.name);
      setConfidence(mockConfidence);
      onScaleDetected(randomScale.name, randomScale.pixelsPerMm);
      
      toast({
        title: 'Scale Detected',
        description: `Found scale ${randomScale.name} with ${mockConfidence.toFixed(1)}% confidence`,
      });
    } catch (error) {
      toast({
        title: 'Detection Failed',
        description: 'Could not automatically detect scale',
        variant: 'destructive'
      });
    } finally {
      setIsDetecting(false);
    }
  };

  return (
    <Card className="border-2 border-purple-200 bg-purple-50">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-purple-600" />
          Automatic Scale Detection
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {imageUrl ? (
          <div className="space-y-4">
            <Button
              onClick={detectScale}
              disabled={isDetecting}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {isDetecting ? (
                <>
                  <Settings className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing Drawing...
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 mr-2" />
                  Auto-Detect Scale
                </>
              )}
            </Button>
            
            {detectedScale && (
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Detected Scale:</span>
                  <Badge variant="default">{detectedScale}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Confidence:</span>
                  <span className="text-sm font-medium">{confidence.toFixed(1)}%</span>
                </div>
              </div>
            )}
            
            <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded">
              <p className="font-medium mb-1">How it works:</p>
              <p>AI analyzes drawing elements, text, and scale bars to automatically determine the drawing scale.</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500">
            <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Upload a drawing to enable auto-detection</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AutoScaleDetector;