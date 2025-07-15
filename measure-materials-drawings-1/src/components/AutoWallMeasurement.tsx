import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Home } from 'lucide-react';
import WallMeasurementDisplay from './WallMeasurementDisplay';

interface AutoWallMeasurementProps {
  measurements?: Array<{
    id: string;
    points: { x: number; y: number }[];
    type: 'area' | 'line';
    value: number;
    unit: string;
    label: string;
    color: string;
  }>;
  customName?: string;
  floorArea?: number;
  ceilingArea?: number;
}

const AutoWallMeasurement: React.FC<AutoWallMeasurementProps> = ({
  measurements = [],
  customName = '',
  floorArea = 16.53,
  ceilingArea = 16.53
}) => {
  const [selectedTask, setSelectedTask] = useState('flooring');
  const [wallHeight, setWallHeight] = useState(2600);
  const [roomDimensions, setRoomDimensions] = useState({ width: 4.07, length: 4.07 });

  const taskOptions = [
    { value: 'flooring', label: 'Flooring', icon: '🏠' },
    { value: 'painting', label: 'Painting', icon: '🎨' },
    { value: 'tiling', label: 'Tiling', icon: '🔲' },
    { value: 'carpeting', label: 'Carpeting', icon: '🪑' },
    { value: 'renovation', label: 'Renovation', icon: '🔨' }
  ];

  useEffect(() => {
    const lineSegments = measurements.filter(m => m.type === 'line');
    
    let width = 4.07;
    let length = 4.07;
    
    if (lineSegments.length >= 2) {
      width = lineSegments[0]?.value || 4.07;
      length = lineSegments[1]?.value || 4.07;
    } else if (floorArea > 0) {
      const side = Math.sqrt(floorArea);
      width = side;
      length = side;
    }
    
    setRoomDimensions({ width, length });
  }, [measurements, floorArea]);

  const totalWallArea = 2 * (roomDimensions.width + roomDimensions.length) * (wallHeight / 1000);
  const totalArea = floorArea + ceilingArea + totalWallArea;

  return (
    <div className="space-y-4">
      {customName && (
        <div className="text-lg font-medium text-gray-700 mb-4">
          {customName}
        </div>
      )}
      
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">Select task type</label>
          <Select value={selectedTask} onValueChange={setSelectedTask}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {taskOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <span>{option.icon}</span>
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="w-5 h-5" />
            Area Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span>Floor Area:</span>
            <Badge variant="outline" className="font-mono">
              <AnimatedCounter value={floorArea} suffix=" m²" decimals={2} />
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span>Ceiling Area:</span>
            <Badge variant="outline" className="font-mono">
              <AnimatedCounter value={ceilingArea} suffix=" m²" decimals={2} />
            </Badge>
          </div>
        </CardContent>
      </Card>

      <WallMeasurementDisplay
        roomWidth={roomDimensions.width}
        roomLength={roomDimensions.length}
        onHeightChange={setWallHeight}
      />
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-center p-3 bg-green-50 rounded font-bold text-green-600">
            <span>Total Area:</span>
            <span className="font-mono">
              <AnimatedCounter value={totalArea} suffix=" m²" decimals={2} />
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AutoWallMeasurement;