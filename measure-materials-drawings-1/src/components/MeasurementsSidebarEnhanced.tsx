import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, Calculator } from 'lucide-react';
import WallMeasurementMenu from '@/components/WallMeasurementMenu';

interface Measurement {
  id: string;
  points: { x: number; y: number }[];
  type: 'area';
  value: number;
  unit: string;
  label: string;
  color: string;
  pixelsPerMm?: number;
}

interface MeasurementsSidebarEnhancedProps {
  measurements: Measurement[];
  selectedMeasurement: Measurement | null;
  onMeasurementSelect: (measurement: Measurement | null) => void;
}

const MeasurementsSidebarEnhanced: React.FC<MeasurementsSidebarEnhancedProps> = ({
  measurements,
  selectedMeasurement,
  onMeasurementSelect
}) => {
  const [wallMenuOpen, setWallMenuOpen] = useState<string | null>(null);

  const handleWallMeasurementClick = (measurement: Measurement) => {
    setWallMenuOpen(measurement.id);
  };

  const closeWallMenu = () => {
    setWallMenuOpen(null);
  };

  const formatArea = (value: number) => value.toFixed(2);

  const totalArea = measurements.reduce((sum, m) => sum + m.value, 0);

  return (
    <div className="space-y-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-lg">Measurements</CardTitle>
          <div className="text-sm text-gray-600">
            Total: {formatArea(totalArea)} m²
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {measurements.length === 0 ? (
            <p className="text-gray-500 text-sm">No measurements yet</p>
          ) : (
            measurements.map((measurement) => (
              <div
                key={measurement.id}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedMeasurement?.id === measurement.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => onMeasurementSelect(measurement)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded border"
                      style={{ backgroundColor: measurement.color }}
                    />
                    <span className="font-medium text-sm">{measurement.label}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {formatArea(measurement.value)} {measurement.unit}
                  </Badge>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWallMeasurementClick(measurement);
                    }}
                  >
                    <Calculator className="w-3 h-3 mr-1" />
                    Wall Calc
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle delete - would need to be passed from parent
                    }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {wallMenuOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="max-w-sm w-full mx-4">
            {(() => {
              const measurement = measurements.find(m => m.id === wallMenuOpen);
              return measurement ? (
                <WallMeasurementMenu
                  areaName={measurement.label}
                  floorArea={measurement.value}
                  onClose={closeWallMenu}
                />
              ) : null;
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default MeasurementsSidebarEnhanced;