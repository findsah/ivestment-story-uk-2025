import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator } from 'lucide-react';

interface AreaCalculatorProps {
  floorArea: number;
  height?: number;
  walls?: number;
  onHeightChange: (height: number) => void;
  onWallsChange: (walls: number) => void;
}

const AreaCalculator: React.FC<AreaCalculatorProps> = ({
  floorArea,
  height = 0,
  walls = 0,
  onHeightChange,
  onWallsChange
}) => {
  const ceilingArea = floorArea;
  const wallArea = walls > 0 && height > 0 ? (Math.sqrt(floorArea) * 4 * height) : 0;
  const totalArea = floorArea + ceilingArea + wallArea;

  return (
    <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
      <div className="flex items-center gap-2 mb-3">
        <Calculator className="h-4 w-4 text-blue-600" />
        <span className="text-sm font-medium text-gray-700">Area Calculator</span>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <Label htmlFor="height" className="text-xs text-gray-600">Height (m)</Label>
          <Input
            id="height"
            type="number"
            value={height || ''}
            onChange={(e) => onHeightChange(parseFloat(e.target.value) || 0)}
            placeholder="0.00"
            className="h-8 text-sm"
            step="0.1"
            min="0"
          />
        </div>
        <div>
          <Label htmlFor="walls" className="text-xs text-gray-600">Walls Count</Label>
          <Input
            id="walls"
            type="number"
            value={walls || ''}
            onChange={(e) => onWallsChange(parseInt(e.target.value) || 0)}
            placeholder="0"
            className="h-8 text-sm"
            min="0"
          />
        </div>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-gray-600">Floor Area:</span>
          <span className="font-medium">{floorArea.toFixed(2)} m²</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Ceiling Area:</span>
          <span className="font-medium">{ceilingArea.toFixed(2)} m²</span>
        </div>
        {wallArea > 0 && (
          <div className="flex justify-between">
            <span className="text-gray-600">Wall Area:</span>
            <span className="font-medium">{wallArea.toFixed(2)} m²</span>
          </div>
        )}
        <div className="flex justify-between pt-2 border-t border-gray-200">
          <span className="text-gray-800 font-medium">Total Area:</span>
          <span className="font-bold text-blue-600">{totalArea.toFixed(2)} m²</span>
        </div>
      </div>
    </div>
  );
};

export default AreaCalculator;