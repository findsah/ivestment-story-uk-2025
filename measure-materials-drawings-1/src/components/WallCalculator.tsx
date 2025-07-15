import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Calculator, Ruler } from 'lucide-react';

interface WallSegment {
  id: string;
  length: number;
  height: number;
  area: number;
  color: string;
  label: string;
}

interface WallCalculatorProps {
  measurements: Array<{
    id: string;
    points: { x: number; y: number }[];
    type: 'area' | 'line';
    value: number;
    unit: string;
    label: string;
    color: string;
    height?: number;
  }>;
  defaultHeight?: number;
}

const WallCalculator: React.FC<WallCalculatorProps> = ({ 
  measurements, 
  defaultHeight = 2.6 
}) => {
  const [wallHeight, setWallHeight] = useState(defaultHeight);
  const [measurementMode, setMeasurementMode] = useState<'area' | 'length'>('area');
  const [wallSegments, setWallSegments] = useState<WallSegment[]>([]);

  useEffect(() => {
    const lineSegments = measurements.filter(m => m.type === 'line');
    const newWallSegments = lineSegments.map((segment, index) => {
      const length = segment.value; // in meters
      const height = wallHeight; // in meters
      const area = length * height;
      
      return {
        id: segment.id,
        length,
        height,
        area,
        color: segment.color || getWallColor(index),
        label: segment.label || `Wall ${index + 1}`
      };
    });
    
    setWallSegments(newWallSegments);
  }, [measurements, wallHeight]);

  const getWallColor = (index: number) => {
    const colors = ['#fee2e2', '#dcfce7', '#dbeafe', '#fef3c7'];
    return colors[index % colors.length];
  };

  const getWallTextColor = (index: number) => {
    const colors = ['#dc2626', '#16a34a', '#2563eb', '#d97706'];
    return colors[index % colors.length];
  };

  const totalWallArea = wallSegments.reduce((sum, wall) => sum + wall.area, 0);
  const totalLength = wallSegments.reduce((sum, wall) => sum + wall.length, 0);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          Wall Measurements
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">Measurement Mode</Label>
            <Select value={measurementMode} onValueChange={(value: 'area' | 'length') => setMeasurementMode(value)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="area">Area (m²)</SelectItem>
                <SelectItem value="length">Length (m)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {measurementMode === 'area' && (
            <div>
              <Label className="text-sm font-medium">Wall Height (m)</Label>
              <Input
                type="number"
                step="0.1"
                value={wallHeight}
                onChange={(e) => setWallHeight(parseFloat(e.target.value) || 2.6)}
                className="mt-1"
              />
            </div>
          )}
        </div>

        {measurementMode === 'area' && wallSegments.length > 0 && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Width</span>
              <span className="text-sm font-medium">Length</span>
              <span className="text-sm font-medium">Height</span>
            </div>
            <div className="flex justify-between items-center text-xs text-gray-600">
              <span>(mm)</span>
              <span>(mm)</span>
              <span>(mm)</span>
            </div>
            <div className="flex justify-between items-center font-mono text-sm">
              <span>{Math.round(wallSegments[0]?.length * 1000) || 4000}</span>
              <span>{Math.round(wallSegments[1]?.length * 1000) || 4000}</span>
              <span>{Math.round(wallHeight * 1000)}</span>
            </div>

            <div className="space-y-2 mt-4">
              {wallSegments.map((wall, index) => (
                <div 
                  key={wall.id}
                  className="p-3 rounded-lg transition-all duration-200"
                  style={{ 
                    backgroundColor: wall.color,
                    color: getWallTextColor(index)
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{wall.label}</span>
                    <span className="font-mono font-bold">
                      <AnimatedCounter 
                        value={wall.area} 
                        suffix=" m²" 
                        decimals={2}
                      />
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-gray-200">
              <div className="flex justify-between items-center font-bold text-lg">
                <span className="text-blue-600">Total Wall Area:</span>
                <span className="text-blue-600 font-mono">
                  <AnimatedCounter 
                    value={totalWallArea} 
                    suffix=" m²" 
                    decimals={2}
                  />
                </span>
              </div>
            </div>
          </div>
        )}

        {measurementMode === 'length' && (
          <div className="space-y-3">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Ruler className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-600">Total Length</span>
              </div>
              <div className="text-2xl font-bold text-blue-600">
                <AnimatedCounter 
                  value={totalLength} 
                  suffix=" m" 
                  decimals={2}
                />
              </div>
            </div>
            
            {wallSegments.length > 0 && (
              <div className="space-y-2">
                {wallSegments.map((wall, index) => (
                  <div 
                    key={wall.id}
                    className="p-3 rounded-lg transition-all duration-200"
                    style={{ 
                      backgroundColor: wall.color,
                      color: getWallTextColor(index)
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{wall.label}</span>
                      <span className="font-mono font-bold">
                        <AnimatedCounter 
                          value={wall.length} 
                          suffix=" m" 
                          decimals={2}
                        />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {wallSegments.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Ruler className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">Draw line segments on the canvas to calculate wall measurements</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WallCalculator;