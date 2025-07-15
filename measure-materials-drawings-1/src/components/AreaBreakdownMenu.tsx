import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface Measurement {
  id: string;
  points: { x: number; y: number }[];
  type: 'length' | 'area';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
  pixelsPerMm?: number;
  customName?: string;
  drawingIndex?: number;
  width?: number;
  length?: number;
}

interface AreaBreakdownMenuProps {
  selectedArea: Measurement | null;
  selectedAreaColor?: string;
}

const AreaBreakdownMenu: React.FC<AreaBreakdownMenuProps> = ({
  selectedArea,
  selectedAreaColor = '#3b82f6'
}) => {
  const [customName, setCustomName] = useState('');
  const [taskType, setTaskType] = useState('');
  const [isAreaBreakdownChecked, setIsAreaBreakdownChecked] = useState(true);
  const [isWallMeasurementsExpanded, setIsWallMeasurementsExpanded] = useState(true);
  
  if (!selectedArea) {
    return (
      <Card className="w-full max-w-sm bg-gray-50 border-0 shadow-sm">
        <CardContent className="p-4 text-center text-gray-500">
          Select an area to view breakdown
        </CardContent>
      </Card>
    );
  }
  
  const floorArea = selectedArea.value || 0;
  const ceilingArea = floorArea; // Same as floor area
  const height = selectedArea.height || 2.6;
  const width = selectedArea.width || Math.sqrt(floorArea);
  const length = selectedArea.length || Math.sqrt(floorArea);
  
  // Calculate wall areas
  const wall1Area = width * height;
  const wall2Area = length * height;
  const wall3Area = width * height;
  const wall4Area = length * height;
  
  const totalWallArea = wall1Area + wall2Area + wall3Area + wall4Area;
  const totalArea = floorArea + ceilingArea + totalWallArea;
  
  const formatArea = (value: number) => value.toFixed(2);

  return (
    <Card className="w-full max-w-sm bg-gray-50 border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="text-right text-xl font-bold text-gray-800">
          {formatArea(totalArea)} m²
        </div>
        <div className="flex items-center justify-end gap-2 mt-2">
          <div 
            className="w-4 h-4 rounded border border-gray-300"
            style={{ backgroundColor: selectedArea.color || selectedAreaColor }}
          />
          <span className="text-xs text-gray-600">
            {selectedArea.label || `Area ${selectedArea.id}`}
          </span>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <Label className="text-sm text-gray-700 font-medium">
            Custom name (optional)
          </Label>
          <Input
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            className="mt-1 bg-white border-gray-300"
            placeholder="Enter custom name"
          />
        </div>
        
        <div>
          <Label className="text-base font-semibold text-gray-900">
            Select task type
          </Label>
          <Select value={taskType} onValueChange={setTaskType}>
            <SelectTrigger className="mt-1 bg-white border-gray-300">
              <SelectValue placeholder="Choose task type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="flooring">Flooring</SelectItem>
              <SelectItem value="painting">Painting</SelectItem>
              <SelectItem value="tiling">Tiling</SelectItem>
              <SelectItem value="renovation">Renovation</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center space-x-2">
          <Checkbox 
            id="areaBreakdown"
            checked={isAreaBreakdownChecked}
            onCheckedChange={setIsAreaBreakdownChecked}
            className="border-blue-500 data-[state=checked]:bg-blue-500"
          />
          <Label htmlFor="areaBreakdown" className="text-base font-semibold text-blue-600">
            Area Breakdown
          </Label>
        </div>
        
        {isAreaBreakdownChecked && (
          <div className="space-y-3 ml-6">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-700">Floor Area:</span>
              <span className="font-semibold text-gray-900">
                {formatArea(floorArea)} m²
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-700">Ceiling Area:</span>
              <span className="font-semibold text-gray-900">
                {formatArea(ceilingArea)} m²
              </span>
            </div>
            
            <div className="mt-4">
              <div 
                className="flex items-center space-x-2 cursor-pointer mb-3"
                onClick={() => setIsWallMeasurementsExpanded(!isWallMeasurementsExpanded)}
              >
                <div className="w-4 h-4 border-2 border-gray-600 rounded-sm flex items-center justify-center bg-white">
                  {isWallMeasurementsExpanded ? (
                    <ChevronDown className="w-3 h-3 text-gray-600" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-gray-600" />
                  )}
                </div>
                <span className="text-sm font-semibold text-gray-900">Wall Measurements</span>
              </div>
              
              {isWallMeasurementsExpanded && (
                <div className="space-y-2">
                  <div className="text-sm font-semibold text-gray-900">Wall Areas:</div>
                  <div className="space-y-1 text-xs text-gray-700">
                    <div className="flex justify-between">
                      <span>Wall 1 ({width.toFixed(1)}×{height.toFixed(1)}):</span>
                      <span className="font-semibold text-gray-900">{formatArea(wall1Area)} m²</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Wall 2 ({length.toFixed(1)}×{height.toFixed(1)}):</span>
                      <span className="font-semibold text-gray-900">{formatArea(wall2Area)} m²</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Wall 3 ({width.toFixed(1)}×{height.toFixed(1)}):</span>
                      <span className="font-semibold text-gray-900">{formatArea(wall3Area)} m²</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Wall 4 ({length.toFixed(1)}×{height.toFixed(1)}):</span>
                      <span className="font-semibold text-gray-900">{formatArea(wall4Area)} m²</span>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-300 pt-2 mt-3">
                    <div className="flex justify-between text-sm font-bold text-blue-600">
                      <span>Total Wall Area:</span>
                      <span>{formatArea(totalWallArea)} m²</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-blue-600 mt-1">
                      <span>Total Area:</span>
                      <span>{formatArea(totalArea)} m²</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AreaBreakdownMenu;