import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Ruler } from 'lucide-react';

interface AreaHeightWallsProps {
  height?: number;
  walls?: number;
  onHeightChange: (height: number) => void;
  onWallsChange: (walls: number) => void;
}

const AreaHeightWalls: React.FC<AreaHeightWallsProps> = ({
  height = 0,
  walls = 0,
  onHeightChange,
  onWallsChange
}) => {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Ruler className="h-4 w-4" />
          Area Specifications
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="height" className="text-sm font-medium">
              Height (m)
            </Label>
            <Input
              id="height"
              type="number"
              min="0"
              step="0.1"
              value={height || ''}
              onChange={(e) => onHeightChange(parseFloat(e.target.value) || 0)}
              placeholder="0.0"
              className="text-sm"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="walls" className="text-sm font-medium">
              Walls Count
            </Label>
            <Input
              id="walls"
              type="number"
              min="0"
              step="1"
              value={walls || ''}
              onChange={(e) => onWallsChange(parseInt(e.target.value) || 0)}
              placeholder="0"
              className="text-sm"
            />
          </div>
        </div>
        
        {(height > 0 || walls > 0) && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-sm text-blue-800">
              <div className="font-medium mb-1">Specifications:</div>
              {height > 0 && <div>• Height: {height}m</div>}
              {walls > 0 && <div>• Walls: {walls}</div>}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AreaHeightWalls;