import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building, Home, Square } from 'lucide-react';

interface Measurement {
  id: string;
  points: { x: number; y: number }[];
  type: 'area';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
  pixelsPerMm?: number;
}

interface MeasurementsSidebarSimpleProps {
  measurements: Measurement[];
  selectedMeasurement: Measurement | null;
  onMeasurementSelect: (measurement: Measurement | null) => void;
}

const COLOR_MAP = {
  'Floor': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  'Ceiling': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' },
  'Wall 1': { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  'Wall 2': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  'Wall 3': { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300' },
  'Wall 4': { bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-300' }
};

const MeasurementsSidebarSimple: React.FC<MeasurementsSidebarSimpleProps> = ({
  measurements,
  selectedMeasurement,
  onMeasurementSelect
}) => {
  const floorArea = measurements.find(m => m.label === 'Floor');
  const ceilingArea = measurements.find(m => m.label === 'Ceiling');
  const wallAreas = measurements.filter(m => m.label.startsWith('Wall'));
  
  const totalWallArea = wallAreas.reduce((sum, wall) => {
    const wallHeight = wall.height || 2.6;
    return sum + (wall.value * wallHeight);
  }, 0);

  const getColorClasses = (label: string) => {
    return COLOR_MAP[label as keyof typeof COLOR_MAP] || 
           { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' };
  };

  const formatArea = (value: number) => {
    return value.toFixed(2);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Square className="h-5 w-5" />
            Area Measurements
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Floor Area */}
          {floorArea && (
            <div className="p-3 rounded-lg border-2 border-blue-300 bg-blue-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Home className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-blue-800">Floor Area</span>
                </div>
                <Badge className="bg-blue-100 text-blue-800 border-blue-300">
                  {formatArea(floorArea.value)} m²
                </Badge>
              </div>
            </div>
          )}

          {/* Ceiling Area */}
          {ceilingArea && (
            <div className="p-3 rounded-lg border-2 border-green-300 bg-green-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Square className="h-4 w-4 text-green-600" />
                  <span className="font-medium text-green-800">Ceiling Area</span>
                </div>
                <Badge className="bg-green-100 text-green-800 border-green-300">
                  {formatArea(ceilingArea.value)} m²
                </Badge>
              </div>
            </div>
          )}

          {/* Wall Areas */}
          {wallAreas.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Building className="h-4 w-4 text-gray-600" />
                <span className="font-medium text-gray-800">Wall Areas</span>
              </div>
              {wallAreas.map((wall) => {
                const colorClasses = getColorClasses(wall.label);
                const wallHeight = wall.height || 2.6;
                const wallAreaM2 = wall.value * wallHeight;
                
                return (
                  <div 
                    key={wall.id}
                    className={`p-3 rounded-lg border-2 ${colorClasses.border} ${colorClasses.bg} cursor-pointer hover:opacity-80`}
                    onClick={() => onMeasurementSelect(wall)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${colorClasses.bg.replace('100', '500')}`} />
                        <span className={`font-medium ${colorClasses.text}`}>
                          {wall.label}
                        </span>
                      </div>
                      <div className="text-right">
                        <Badge className={`${colorClasses.bg} ${colorClasses.text} ${colorClasses.border}`}>
                          {formatArea(wallAreaM2)} m²
                        </Badge>
                        <div className={`text-xs ${colorClasses.text} opacity-75 mt-1`}>
                          {formatArea(wall.value)} m × {wallHeight}m
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Total Summary */}
          {measurements.length > 0 && (
            <div className="pt-4 border-t">
              <div className="space-y-2">
                {floorArea && (
                  <div className="flex justify-between text-sm">
                    <span>Floor Area:</span>
                    <span className="font-medium">{formatArea(floorArea.value)} m²</span>
                  </div>
                )}
                {ceilingArea && (
                  <div className="flex justify-between text-sm">
                    <span>Ceiling Area:</span>
                    <span className="font-medium">{formatArea(ceilingArea.value)} m²</span>
                  </div>
                )}
                {wallAreas.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span>Total Wall Area:</span>
                    <span className="font-medium">{formatArea(totalWallArea)} m²</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {measurements.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Square className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No areas measured yet</p>
              <p className="text-sm">Draw areas on the canvas to see measurements</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MeasurementsSidebarSimple;