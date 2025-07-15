import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator } from 'lucide-react';
import FloorCeilingCalculator from './FloorCeilingCalculator';

interface WallAreaCalculatorProps {
  width?: number;
  length?: number;
  height?: number;
  onWidthChange: (width: number) => void;
  onLengthChange: (length: number) => void;
  onHeightChange: (height: number) => void;
}

const WallAreaCalculator: React.FC<WallAreaCalculatorProps> = ({
  width = 7.08,
  length = 7.08,
  height = 2.6,
  onWidthChange,
  onLengthChange,
  onHeightChange
}) => {
  // Each room has 4 walls: 2 width walls and 2 length walls
  // Example: width 7.08m x height 2.6m = 18.41 m²
  // Example: length 7.08m x height 2.6m = 18.41 m²
  const widthWallArea = width * height; // Two walls with width dimension
  const lengthWallArea = length * height; // Two walls with length dimension
  const totalWallArea = (widthWallArea * 2) + (lengthWallArea * 2);

  return (
    <div className="space-y-3">
      <div className="p-3 bg-gray-50 rounded-lg border">
        <div className="flex items-center gap-2 mb-3">
          <Calculator className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-medium text-gray-700">Wall Area Calculator (4 Walls)</span>
        </div>
        
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div>
            <Label className="text-xs text-gray-600">Width (m)</Label>
            <Input
              type="number"
              value={width || ''}
              onChange={(e) => onWidthChange(parseFloat(e.target.value) || 0)}
              placeholder="7.08"
              className="h-8 text-sm"
              step="0.01"
              min="0"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Length (m)</Label>
            <Input
              type="number"
              value={length || ''}
              onChange={(e) => onLengthChange(parseFloat(e.target.value) || 0)}
              placeholder="7.08"
              className="h-8 text-sm"
              step="0.01"
              min="0"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Height (m)</Label>
            <Input
              type="number"
              value={height || ''}
              onChange={(e) => onHeightChange(parseFloat(e.target.value) || 0)}
              placeholder="2.6"
              className="h-8 text-sm"
              step="0.1"
              min="0"
            />
          </div>
        </div>

        {(width > 0 && height > 0) && (
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">2 Width Walls ({width}m × {height}m each):</span>
              <span className="font-medium">{(widthWallArea * 2).toFixed(2)} m²</span>
            </div>
            {length > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">2 Length Walls ({length}m × {height}m each):</span>
                <span className="font-medium">{(lengthWallArea * 2).toFixed(2)} m²</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="text-gray-800 font-medium">Total Wall Area:</span>
              <span className="font-bold text-blue-600">{totalWallArea.toFixed(2)} m²</span>
            </div>
          </div>
        )}
      </div>
      
      <FloorCeilingCalculator
        width={width}
        length={length}
        onWidthChange={onWidthChange}
        onLengthChange={onLengthChange}
      />
    </div>
  );
};

export default WallAreaCalculator;