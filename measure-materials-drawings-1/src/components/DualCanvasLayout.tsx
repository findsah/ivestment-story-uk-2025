import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import ScaleCalibration from '@/components/ScaleCalibration';
import InteractiveDrawingCanvas from '@/components/InteractiveDrawingCanvas';
import { Target, Ruler, Square, ArrowDown } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';

interface Measurement {
  id: string;
  points: { x: number; y: number }[];
  type: 'area' | 'line';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
  pixelsPerMm?: number;
  visible?: boolean;
}

interface DualCanvasLayoutProps {
  imageUrl: string | null;
  pixelsPerMm: number;
  onMeasurementAdded: (measurement: Measurement) => void;
  onMeasurementSelected: (measurement: Measurement | null) => void;
  onCalibrationChange: (pixelsPerMm: number) => void;
  onClearAll?: () => void;
}

const DualCanvasLayout: React.FC<DualCanvasLayoutProps> = ({
  imageUrl,
  pixelsPerMm,
  onMeasurementAdded,
  onMeasurementSelected,
  onCalibrationChange,
  onClearAll
}) => {
  const { isCalibrated } = useAppContext();
  const [measurementMode, setMeasurementMode] = useState<'area' | 'line'>('area');

  const handleCalibrationChange = (newPixelsPerMm: number) => {
    onCalibrationChange(newPixelsPerMm);
  };

  const handleClearAll = () => {
    if (onClearAll) {
      onClearAll();
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Target className="h-6 w-6 text-blue-600" />
              Step 1: Scale Calibration
            </CardTitle>
            <Badge variant={isCalibrated ? 'default' : 'secondary'} className="px-3 py-1">
              {isCalibrated ? 'Calibrated' : 'Pending'}
            </Badge>
          </div>
          <p className="text-sm text-gray-600">
            First, calibrate the scale by clicking two points of a known distance
          </p>
        </CardHeader>
        <CardContent>
          <ScaleCalibration 
            imageUrl={imageUrl}
            onCalibrationChange={handleCalibrationChange}
          />
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <div className="flex flex-col items-center gap-2 text-blue-600">
          <ArrowDown className="h-8 w-8 animate-bounce" />
          <span className="text-sm font-medium">Then measure areas below</span>
        </div>
      </div>

      <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Square className="h-6 w-6 text-green-600" />
              Step 2: Area Measurement Canvas
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant={measurementMode === 'area' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMeasurementMode('area')}
              >
                <Square className="h-4 w-4 mr-1" />
                Areas
              </Button>
              <Button
                variant={measurementMode === 'line' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMeasurementMode('line')}
              >
                <Ruler className="h-4 w-4 mr-1" />
                Lines
              </Button>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            {measurementMode === 'area' 
              ? 'Click to draw area shapes. Continue clicking to add points, double-click to finish.'
              : 'Click two points to measure distance in meters.'
            }
          </p>
        </CardHeader>
        <CardContent className="relative">
          <div className={`transition-opacity duration-300 ${
            isCalibrated ? 'opacity-100' : 'opacity-50 pointer-events-none'
          }`}>
            <InteractiveDrawingCanvas
              imageUrl={imageUrl}
              pixelsPerMm={pixelsPerMm}
              onMeasurementAdded={onMeasurementAdded}
              onMeasurementSelected={onMeasurementSelected}
              measurementMode={measurementMode}
              onClearAll={handleClearAll}
            />
          </div>
          
          {!isCalibrated && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-lg z-10">
              <div className="text-center p-6">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  Calibrate Scale to Continue
                </h3>
                <p className="text-gray-600">
                  Please complete scale calibration above to enable area measurements
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DualCanvasLayout;