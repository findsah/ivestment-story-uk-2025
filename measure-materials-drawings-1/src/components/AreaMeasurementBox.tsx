import React, { useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator, Square } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';

interface AreaMeasurementBoxProps {
  floorArea: number;
  width?: number;
  length?: number;
  height?: number;
  onWidthChange: (width: number) => void;
  onLengthChange: (length: number) => void;
  onHeightChange: (height: number) => void;
}

const AreaMeasurementBox: React.FC<AreaMeasurementBoxProps> = ({
  floorArea,
  width = 0,
  length = 0,
  height = 2.6,
  onWidthChange,
  onLengthChange,
  onHeightChange
}) => {
  const { pixelsPerMm } = useAppContext();
  
  // Calculate dimensions from area if not provided
  useEffect(() => {
    if (floorArea > 0 && (!width || !length)) {
      const estimatedSide = Math.sqrt(floorArea);
      if (!width) onWidthChange(estimatedSide);
      if (!length) onLengthChange(estimatedSide);
    }
  }, [floorArea, width, length, onWidthChange, onLengthChange]);

  // Use provided dimensions or calculate from area
  const effectiveWidth = width || Math.sqrt(floorArea) || 0;
  const effectiveLength = length || Math.sqrt(floorArea) || 0;
  const effectiveHeight = height || 2.6;
  
  // Calculate areas - Floor area can be calculated from width * length if manually edited
  const calculatedFloorArea = effectiveWidth * effectiveLength;
  const displayFloorArea = calculatedFloorArea > 0 ? calculatedFloorArea : floorArea;
  const ceilingArea = displayFloorArea;
  
  // Wall calculations using height in meters
  const wall1Area = effectiveWidth * effectiveHeight;
  const wall2Area = effectiveLength * effectiveHeight;
  const wall3Area = effectiveWidth * effectiveHeight;
  const wall4Area = effectiveLength * effectiveHeight;
  const totalWallArea = wall1Area + wall2Area + wall3Area + wall4Area;
  const totalFloorCeilingArea = displayFloorArea + ceilingArea;
  const totalArea = totalFloorCeilingArea + totalWallArea;

  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onWidthChange(value);
  };

  const handleLengthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onLengthChange(value);
  };

  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 2.6;
    onHeightChange(value);
  };

  return (
    <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
      <div className="flex items-center gap-2 mb-3">
        <Square className="h-4 w-4 text-blue-600" />
        <span className="text-sm font-medium text-blue-800">Area Breakdown</span>
        <span className="text-xs text-gray-500">(Scale: {pixelsPerMm.toFixed(2)} px/mm)</span>
      </div>
      
      {/* Floor Area Display */}
      <div className="mb-3 p-2 bg-green-50 rounded border border-green-200">
        <div className="text-sm font-medium text-green-800 mb-1">Floor Area:</div>
        <div className="text-lg font-bold text-green-700">{displayFloorArea.toFixed(2)} m²</div>
        {floorArea > 0 && Math.abs(displayFloorArea - floorArea) > 0.01 && (
          <div className="text-xs text-orange-600 mt-1">
            Original measured: {floorArea.toFixed(2)} m²
          </div>
        )}
      </div>
      
      {/* Editable Dimensions */}
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-2">
          <Calculator className="h-3 w-3 text-gray-600" />
          <span className="text-xs font-medium text-gray-700">Room Dimensions (Editable)</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label className="text-xs text-gray-600">Width (m)</Label>
            <Input
              type="number"
              value={effectiveWidth.toFixed(2)}
              onChange={handleWidthChange}
              placeholder="0.00"
              className="h-7 text-xs"
              step="0.01"
              min="0"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Length (m)</Label>
            <Input
              type="number"
              value={effectiveLength.toFixed(2)}
              onChange={handleLengthChange}
              placeholder="0.00"
              className="h-7 text-xs"
              step="0.01"
              min="0"
            />
          </div>
          <div>
            <Label className="text-xs text-gray-600">Height (m)</Label>
            <Input
              type="number"
              value={effectiveHeight.toFixed(1)}
              onChange={handleHeightChange}
              placeholder="2.6"
              className="h-7 text-xs"
              step="0.1"
              min="0"
            />
          </div>
        </div>
        <div className="text-xs text-blue-600 mt-1">
          ✓ All dimensions are now editable - Floor area updates automatically
        </div>
      </div>

      {/* Floor and Ceiling Areas */}
      <div className="mb-3 space-y-1 text-sm">
        <div className="text-xs font-medium text-green-700 mb-1">Floor & Ceiling Areas:</div>
        <div className="flex justify-between">
          <span className="text-gray-700">Floor ({effectiveWidth.toFixed(2)}m × {effectiveLength.toFixed(2)}m):</span>
          <span className="font-medium text-green-600">{displayFloorArea.toFixed(2)} m²</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">Ceiling (same as floor):</span>
          <span className="font-medium text-green-600">{ceilingArea.toFixed(2)} m²</span>
        </div>
        <div className="flex justify-between pt-1 border-t border-green-200">
          <span className="text-green-800 font-medium">Floor + Ceiling Total:</span>
          <span className="font-bold text-green-700">{totalFloorCeilingArea.toFixed(2)} m²</span>
        </div>
      </div>

      {/* Wall Area Calculations */}
      {effectiveHeight > 0 && effectiveWidth > 0 && effectiveLength > 0 && (
        <div className="space-y-1 text-xs">
          <div className="text-xs font-medium text-blue-700 mb-1">Wall Areas (Height: {effectiveHeight.toFixed(1)}m):</div>
          <div className="flex justify-between">
            <span className="text-gray-600">Wall 1 ({effectiveWidth.toFixed(2)}m × {effectiveHeight.toFixed(1)}m):</span>
            <span>{wall1Area.toFixed(2)} m²</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Wall 2 ({effectiveLength.toFixed(2)}m × {effectiveHeight.toFixed(1)}m):</span>
            <span>{wall2Area.toFixed(2)} m²</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Wall 3 ({effectiveWidth.toFixed(2)}m × {effectiveHeight.toFixed(1)}m):</span>
            <span>{wall3Area.toFixed(2)} m²</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Wall 4 ({effectiveLength.toFixed(2)}m × {effectiveHeight.toFixed(1)}m):</span>
            <span>{wall4Area.toFixed(2)} m²</span>
          </div>
          <div className="flex justify-between pt-1 border-t border-blue-200">
            <span className="text-blue-800 font-medium">Total Wall Area:</span>
            <span className="font-bold text-blue-700">{totalWallArea.toFixed(2)} m²</span>
          </div>
          <div className="flex justify-between pt-1 border-t border-blue-300">
            <span className="text-blue-900 font-bold">TOTAL AREA:</span>
            <span className="font-bold text-blue-900">{totalArea.toFixed(2)} m²</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AreaMeasurementBox;