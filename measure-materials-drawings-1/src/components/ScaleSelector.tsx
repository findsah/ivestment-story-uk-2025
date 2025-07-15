import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Ruler } from 'lucide-react';

interface ScaleSelectorProps {
  scale: string;
  onScaleChange: (scale: string) => void;
}

const ARCHITECT_SCALES = [
  { value: '1:50', label: '1:50 (1cm = 50cm)' },
  { value: '1:100', label: '1:100 (1cm = 1m)' },
  { value: '1:200', label: '1:200 (1cm = 2m)' },
  { value: '1:500', label: '1:500 (1cm = 5m)' },
  { value: '1:1000', label: '1:1000 (1cm = 10m)' },
  { value: '1:2000', label: '1:2000 (1cm = 20m)' },
];

const ScaleSelector: React.FC<ScaleSelectorProps> = ({ scale, onScaleChange }) => {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ruler className="h-5 w-5" />
          Drawing Scale
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Select value={scale} onValueChange={onScaleChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select scale" />
          </SelectTrigger>
          <SelectContent>
            {ARCHITECT_SCALES.map((scaleOption) => (
              <SelectItem key={scaleOption.value} value={scaleOption.value}>
                {scaleOption.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  );
};

export default ScaleSelector;