import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface WallMeasurementMenuProps {
  areaName: string;
  floorArea: number;
  onClose: () => void;
}

const WallMeasurementMenu: React.FC<WallMeasurementMenuProps> = ({
  areaName,
  floorArea,
  onClose
}) => {
  const [width, setWidth] = useState(Math.sqrt(floorArea).toFixed(2));
  const [length, setLength] = useState(Math.sqrt(floorArea).toFixed(2));
  const [height, setHeight] = useState('2.6');
  
  const widthNum = parseFloat(width) || 0;
  const lengthNum = parseFloat(length) || 0;
  const heightNum = parseFloat(height) || 0;
  
  const wall1Area = widthNum * heightNum;
  const wall2Area = lengthNum * heightNum;
  const wall3Area = widthNum * heightNum;
  const wall4Area = lengthNum * heightNum;
  
  const totalWallArea = wall1Area + wall2Area + wall3Area + wall4Area;
  
  const formatArea = (value: number) => value.toFixed(2);

  return (
    <Card className="w-full max-w-sm bg-white border shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold text-gray-900">
            {areaName} - Wall Measurements
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="text-right text-lg font-bold text-blue-600">
          Floor: {formatArea(floorArea)} m²
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label className="text-xs font-medium text-gray-700">Width (m)</Label>
            <Input
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="mt-1 text-center bg-white border-gray-300 text-sm"
              type="number"
              step="0.01"
            />
          </div>
          <div>
            <Label className="text-xs font-medium text-gray-700">Length (m)</Label>
            <Input
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="mt-1 text-center bg-white border-gray-300 text-sm"
              type="number"
              step="0.01"
            />
          </div>
          <div>
            <Label className="text-xs font-medium text-gray-700">Height (m)</Label>
            <Input
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="mt-1 text-center bg-white border-gray-300 text-sm"
              type="number"
              step="0.01"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="text-sm font-semibold text-gray-900">Wall Areas:</div>
          <div className="space-y-1 text-xs text-gray-700">
            <div className="flex justify-between">
              <span>Wall 1 ({widthNum.toFixed(1)}×{heightNum.toFixed(1)}):</span>
              <span className="font-semibold text-gray-900">{formatArea(wall1Area)} m²</span>
            </div>
            <div className="flex justify-between">
              <span>Wall 2 ({lengthNum.toFixed(1)}×{heightNum.toFixed(1)}):</span>
              <span className="font-semibold text-gray-900">{formatArea(wall2Area)} m²</span>
            </div>
            <div className="flex justify-between">
              <span>Wall 3 ({widthNum.toFixed(1)}×{heightNum.toFixed(1)}):</span>
              <span className="font-semibold text-gray-900">{formatArea(wall3Area)} m²</span>
            </div>
            <div className="flex justify-between">
              <span>Wall 4 ({lengthNum.toFixed(1)}×{heightNum.toFixed(1)}):</span>
              <span className="font-semibold text-gray-900">{formatArea(wall4Area)} m²</span>
            </div>
          </div>
          
          <div className="border-t border-gray-300 pt-2 mt-3">
            <div className="flex justify-between text-sm font-bold text-blue-600">
              <span>Total Wall Area:</span>
              <span>{formatArea(totalWallArea)} m²</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-blue-600 mt-1">
              <span>Ceiling Area:</span>
              <span>{formatArea(floorArea)} m²</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-blue-600 mt-1">
              <span>Total Area:</span>
              <span>{formatArea(totalWallArea + floorArea + floorArea)} m²</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default WallMeasurementMenu;