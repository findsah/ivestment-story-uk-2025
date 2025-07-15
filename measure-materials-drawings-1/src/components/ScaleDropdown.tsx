import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Ruler } from 'lucide-react';

interface ScaleOption {
  name: string;
  ratio: number;
  pixelsPerMm: number;
  description: string;
}

const SCALE_OPTIONS: ScaleOption[] = [
  { name: '1:10', ratio: 10, pixelsPerMm: 2.5, description: 'Detail drawings' },
  { name: '1:20', ratio: 20, pixelsPerMm: 1.25, description: 'Room details' },
  { name: '1:50', ratio: 50, pixelsPerMm: 0.5, description: 'Floor plans' },
  { name: '1:100', ratio: 100, pixelsPerMm: 0.25, description: 'Building plans' },
  { name: '1:200', ratio: 200, pixelsPerMm: 0.125, description: 'Site plans' },
  { name: '1:500', ratio: 500, pixelsPerMm: 0.05, description: 'Large buildings' },
  { name: '1:1000', ratio: 1000, pixelsPerMm: 0.025, description: 'Master plans' },
  { name: '1:2000', ratio: 2000, pixelsPerMm: 0.0125, description: 'Urban planning' }
];

interface ScaleDropdownProps {
  currentScale: string | null;
  onScaleChange: (scale: string, pixelsPerMm: number) => void;
  detectedScale?: string | null;
}

const ScaleDropdown: React.FC<ScaleDropdownProps> = ({
  currentScale,
  onScaleChange,
  detectedScale
}) => {
  const handleScaleSelect = (scaleName: string) => {
    const selectedScale = SCALE_OPTIONS.find(s => s.name === scaleName);
    if (selectedScale) {
      onScaleChange(selectedScale.name, selectedScale.pixelsPerMm);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Ruler className="h-4 w-4 text-blue-600" />
        <Label className="text-sm font-medium">Drawing Scale</Label>
        {detectedScale && (
          <Badge variant="outline" className="text-xs">
            Auto: {detectedScale}
          </Badge>
        )}
      </div>
      
      <Select value={currentScale || ''} onValueChange={handleScaleSelect}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select or confirm scale" />
        </SelectTrigger>
        <SelectContent>
          {SCALE_OPTIONS.map((scale) => (
            <SelectItem key={scale.name} value={scale.name}>
              <div className="flex items-center justify-between w-full">
                <div className="flex flex-col">
                  <span className="font-medium">{scale.name}</span>
                  <span className="text-xs text-gray-500">{scale.description}</span>
                </div>
                {detectedScale === scale.name && (
                  <Badge variant="default" className="ml-2 text-xs">
                    Detected
                  </Badge>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {currentScale && (
        <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
          <div className="flex justify-between">
            <span>Current Scale:</span>
            <span className="font-medium">{currentScale}</span>
          </div>
          <div className="flex justify-between">
            <span>Pixels per mm:</span>
            <span className="font-medium">
              {SCALE_OPTIONS.find(s => s.name === currentScale)?.pixelsPerMm || 'Custom'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScaleDropdown;