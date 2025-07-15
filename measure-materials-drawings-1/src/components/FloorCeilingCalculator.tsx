import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Square } from 'lucide-react';

interface FloorCeilingCalculatorProps {
  width?: number;
  length?: number;
  onWidthChange: (width: number) => void;
  onLengthChange: (length: number) => void;
}

const FloorCeilingCalculator: React.FC<FloorCeilingCalculatorProps> = ({
  width = 7.08,
  length = 7.08,
  onWidthChange,
  onLengthChange
}) => {
  // Floor and ceiling have the same area: width × length
  // Example: 7.08m × 7.08m = 50.13 m² for floor, same for ceiling
  const floorArea = width * length;
  const ceilingArea = floorArea; // Same as floor
  const totalFloorCeilingArea = floorArea + ceilingArea;

  return (
    <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
      <div className="flex items-center gap-2 mb-3">
        <Square className="h-4 w-4 text-green-600" />
        <span className="text-sm font-medium text-gray-700">Floor & Ceiling Calculator</span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 mb-3">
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
      </div>

      {(width > 0 && length > 0) && (
        <div className="space-y-1 text-xs">
          <div className="text-xs font-medium text-green-700 mb-2">Area Calculations:</div>
          <div className="flex justify-between">
            <span className="text-gray-600">Floor ({width.toFixed(2)}m × {length.toFixed(2)}m):</span>
            <span className="font-medium text-green-600">{floorArea.toFixed(2)} m²</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Ceiling ({width.toFixed(2)}m × {length.toFixed(2)}m):</span>
            <span className="font-medium text-green-600">{ceilingArea.toFixed(2)} m²</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-green-200">
            <span className="text-gray-800 font-medium">Total Floor + Ceiling:</span>
            <span className="font-bold text-green-600">{totalFloorCeilingArea.toFixed(2)} m²</span>
          </div>
        </div>
      )}
      
      {(!width || !length || width === 0 || length === 0) && (
        <div className="text-xs text-gray-500 text-center py-2">
          Enter width and length to see floor and ceiling areas in m²
        </div>
      )}
    </div>
  );
};

export default FloorCeilingCalculator;