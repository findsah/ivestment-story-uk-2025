import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Home } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import AreaMeasurementBreakdown from './AreaMeasurementBreakdown';

interface Measurement {
  id: string;
  points: { x: number; y: number }[];
  type: 'area' | 'line';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
}

interface EnhancedAreaBreakdownProps {
  floorArea: number;
  ceilingArea: number;
  wallMeasurements: {
    width: number;
    length: number;
    height: number;
  };
  selectedAreaColor?: string;
  onTaskChange?: (task: string) => void;
  onNameChange?: (name: string) => void;
  measurements?: Measurement[];
}

const EnhancedAreaBreakdown: React.FC<EnhancedAreaBreakdownProps> = ({
  floorArea,
  ceilingArea,
  wallMeasurements,
  selectedAreaColor,
  onTaskChange,
  onNameChange,
  measurements = []
}) => {
  const [customName, setCustomName] = useState('');
  const [selectedTask, setSelectedTask] = useState('flooring');

  const taskOptions = [
    { value: 'flooring', label: 'Flooring', icon: '🏠' },
    { value: 'painting', label: 'Painting', icon: '🎨' },
    { value: 'tiling', label: 'Tiling', icon: '🔲' },
    { value: 'carpeting', label: 'Carpeting', icon: '🪑' },
    { value: 'renovation', label: 'Renovation', icon: '🔨' }
  ];

  // Use ACTUAL measured areas from canvas
  const measuredAreas = measurements
    .filter(m => m && m.type === 'area')
    .map((area, index) => ({
      id: area.id,
      label: area.label || `Measured Area ${index + 1}`,
      floorArea: area.value || 0,
      ceilingArea: area.value || 0,
      wallHeight: area.height || 2600,
      wallDimensions: {
        width: Math.sqrt(area.value || 0),
        length: Math.sqrt(area.value || 0)
      }
    }));

  const handleTaskChange = (value: string) => {
    setSelectedTask(value);
    onTaskChange?.(value);
    toast({
      title: 'Task Updated',
      description: `Selected task: ${taskOptions.find(t => t.value === value)?.label}`
    });
  };

  const handleNameChange = (value: string) => {
    setCustomName(value);
    onNameChange?.(value);
  };

  const totalMeasuredArea = measuredAreas.reduce((sum, area) => {
    const wallArea = 2 * (area.wallDimensions.width + area.wallDimensions.length) * (area.wallHeight / 1000);
    return sum + area.floorArea + area.ceilingArea + wallArea;
  }, 0);

  const completionPercentage = Math.min((totalMeasuredArea / 50) * 100, 100);

  return (
    <div className="space-y-4">
      <Card className="h-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Home className="w-5 h-5" />
            Area Breakdown
            {selectedAreaColor && (
              <div 
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: selectedAreaColor }}
              />
            )}
          </CardTitle>
          <div className="text-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">Total Measured Area</div>
            <div className="text-2xl font-bold text-blue-600">
              <AnimatedCounter 
                value={totalMeasuredArea} 
                suffix=" m²" 
                decimals={2}
                duration={800}
              />
            </div>
            <ProgressBar 
              value={completionPercentage} 
              color="blue" 
              className="mt-2"
            />
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div>
              <Label htmlFor="custom-name" className="text-sm font-medium">Custom Name (Optional)</Label>
              <Input
                id="custom-name"
                placeholder="Enter area name..."
                value={customName}
                onChange={(e) => handleNameChange(e.target.value)}
                className="mt-1 transition-all duration-200 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <Label className="text-sm font-medium">Select Task Type</Label>
              <Select value={selectedTask} onValueChange={handleTaskChange}>
                <SelectTrigger className="mt-1 transition-all duration-200 focus:ring-2 focus:ring-blue-500">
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
        </CardContent>
      </Card>

      {measuredAreas.length > 0 ? (
        <AreaMeasurementBreakdown areas={measuredAreas} />
      ) : (
        <Card className="p-6 text-center text-gray-500">
          <div className="text-lg font-medium mb-2">No Areas Measured Yet</div>
          <div className="text-sm">Draw areas on the canvas to see detailed breakdowns here</div>
        </Card>
      )}
    </div>
  );
};

export default EnhancedAreaBreakdown;