import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Scale } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { Badge } from '@/components/ui/badge';

const SCALE_OPTIONS = [
  '1:20',
  '1:25', 
  '1:50',
  '1:75',
  '1:100',
  '1:125',
  '1:150',
  '1:200',
  '1:250',
  '1:300',
  '1:400',
  '1:500'
];

const ScaleOptions: React.FC = () => {
  const { scaleOption, setScaleOption, currentScale, isCalibrated } = useAppContext();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scale className="h-5 w-5" />
          Drawing Scale
          {isCalibrated && currentScale && (
            <Badge className="bg-green-100 text-green-700 ml-2">
              Detected: {currentScale}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Select Scale:</label>
          <Select
            value={scaleOption || currentScale || '1:100'}
            onValueChange={(scale) => {
              if (setScaleOption) {
                setScaleOption(scale);
              }
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choose scale..." />
            </SelectTrigger>
            <SelectContent>
              {Array.isArray(SCALE_OPTIONS) && SCALE_OPTIONS.map((scale) => (
                <SelectItem key={scale} value={scale}>
                  {scale}
                  {currentScale === scale && (
                    <Badge className="ml-2 bg-blue-100 text-blue-700 text-xs">
                      Auto-detected
                    </Badge>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        {/* Show current scale info */}
        <div className="mt-4 space-y-2">
          {isCalibrated && currentScale && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm font-medium text-green-800">
                Scale Found: {currentScale}
              </p>
              <p className="text-xs text-green-600 mt-1">
                Auto-detected from calibration
              </p>
            </div>
          )}
          
          {(scaleOption || currentScale) && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-blue-800">
                Current Scale: {scaleOption || currentScale}
              </p>
              <p className="text-xs text-blue-600 mt-1">
                1 unit on drawing = {(scaleOption || currentScale)?.split(':')[1]} units in reality
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ScaleOptions;