import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator } from 'lucide-react';

interface WallMeasurementDisplayProps {
  roomWidth: number;
  roomLength: number;
  onHeightChange?: (height: number) => void;
}

const WallMeasurementDisplay: React.FC<WallMeasurementDisplayProps> = ({
  roomWidth,
  roomLength,
  onHeightChange
}) => {
  const [wallHeight, setWallHeight] = useState(2600); // in mm

  const handleHeightChange = (value: number) => {
    setWallHeight(value);
    onHeightChange?.(value);
  };

  const walls = [
    { id: 1, width: roomWidth, area: (roomWidth * (wallHeight / 1000)) },
    { id: 2, width: roomLength, area: (roomLength * (wallHeight / 1000)) },
    { id: 3, width: roomWidth, area: (roomWidth * (wallHeight / 1000)) },
    { id: 4, width: roomLength, area: (roomLength * (wallHeight / 1000)) }
  ];

  const totalWallArea = walls.reduce((sum, wall) => sum + wall.area, 0);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calculator className="w-5 h-5" />
          Wall Measurements
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div>
            <Label className="text-xs font-medium text-gray-500">Width (m)</Label>
            <div className="text-lg font-mono mt-1">
              {roomWidth.toFixed(2)}
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium text-gray-500">Length (m)</Label>
            <div className="text-lg font-mono mt-1">
              {roomLength.toFixed(2)}
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium text-gray-500">Height (mm)</Label>
            <Input
              type="number"
              step="100"
              value={wallHeight}
              onChange={(e) => handleHeightChange(parseInt(e.target.value) || 2600)}
              className="text-center font-mono h-8 text-sm w-20 mx-auto"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Individual Walls:</Label>
          {walls.map((wall) => (
            <div key={wall.id} className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
              <span>
                Wall {wall.id} ({wall.width.toFixed(1)}×{wallHeight}):
              </span>
              <span className="font-mono font-bold">
                {wall.area > 0 ? wall.area.toFixed(2) : 'NaN'} m²
              </span>
            </div>
          ))}
          
          <div className="flex justify-between items-center p-3 bg-blue-50 rounded font-bold text-blue-600">
            <span>Total Wall Area:</span>
            <span className="font-mono">
              {totalWallArea > 0 ? totalWallArea.toFixed(2) : 'NaN'} m²
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default WallMeasurementDisplay;