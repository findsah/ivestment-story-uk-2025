import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Ruler } from 'lucide-react';

interface HeightSelectorProps {
  height: number;
  onHeightChange: (height: number) => void;
}

const HeightSelector: React.FC<HeightSelectorProps> = ({ height, onHeightChange }) => {
  const presetHeights = [
    { value: 2.4, label: '2.4m (Standard)' },
    { value: 2.6, label: '2.6m (Common)' },
    { value: 2.7, label: '2.7m (High)' },
    { value: 3.0, label: '3.0m (Very High)' },
    { value: 3.5, label: '3.5m (Commercial)' }
  ];

  const [isCustom, setIsCustom] = React.useState(false);
  const [customValue, setCustomValue] = React.useState(height.toString());

  const handlePresetSelect = (value: string) => {
    if (value === 'custom') {
      setIsCustom(true);
      return;
    }
    setIsCustom(false);
    const selectedHeight = parseFloat(value);
    onHeightChange(selectedHeight);
    setCustomValue(selectedHeight.toString());
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomValue(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      onHeightChange(numValue);
    }
  };

  const isPresetHeight = presetHeights.some(preset => Math.abs(preset.value - height) < 0.01);
  const currentValue = isCustom ? 'custom' : (isPresetHeight ? height.toString() : 'custom');

  React.useEffect(() => {
    if (!isPresetHeight && !isCustom) {
      setIsCustom(true);
      setCustomValue(height.toString());
    }
  }, [height, isPresetHeight, isCustom]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Ruler className="h-4 w-4 text-blue-600" />
        <Label className="text-sm font-medium">Room Height</Label>
      </div>
      
      <div className="space-y-2">
        <Select
          value={currentValue}
          onValueChange={handlePresetSelect}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select height" />
          </SelectTrigger>
          <SelectContent>
            {presetHeights.map((preset) => (
              <SelectItem key={preset.value} value={preset.value.toString()}>
                {preset.label}
              </SelectItem>
            ))}
            <SelectItem value="custom">Custom Height</SelectItem>
          </SelectContent>
        </Select>
        
        {isCustom && (
          <div className="space-y-1">
            <Label className="text-xs text-gray-600">Custom Height (meters)</Label>
            <Input
              type="number"
              value={customValue}
              onChange={handleCustomChange}
              placeholder="2.6"
              className="w-full"
              step="0.01"
              min="0"
              max="10"
            />
          </div>
        )}
        
        <div className="text-xs text-gray-500">
          Current height: <span className="font-medium">{height > 0 ? `${height.toFixed(1)}m` : 'Not set'}</span>
        </div>
      </div>
    </div>
  );
};

export default HeightSelector;