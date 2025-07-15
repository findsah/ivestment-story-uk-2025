import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Square, Home, Layers, Building } from 'lucide-react';
import AreaTabs from './AreaTabs';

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

interface MeasurementsSidebarProps {
  measurements: Measurement[];
  selectedMeasurement: Measurement | null;
  onMeasurementSelect: (measurement: Measurement | null) => void;
}

const MeasurementsSidebar: React.FC<MeasurementsSidebarProps> = ({
  measurements,
  selectedMeasurement,
  onMeasurementSelect
}) => {
  const areaMeasurements = measurements.filter(m => m.type === 'area');
  
  const calculateTotalFloorArea = () => {
    return areaMeasurements.reduce((total, m) => total + (m.value || 0), 0);
  };
  
  const calculateWallArea = (measurement: Measurement) => {
    const height = measurement.height || 2.6;
    const width = measurement.width || Math.sqrt(measurement.value || 0);
    const length = measurement.length || Math.sqrt(measurement.value || 0);
    return 2 * (width + length) * height;
  };
  
  const calculateTotalWallArea = () => {
    return areaMeasurements.reduce((total, m) => total + calculateWallArea(m), 0);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Square className="h-5 w-5" />
          Area Measurements
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-3">
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-1">
              <Home className="h-4 w-4 text-blue-600" />
              <span className="font-semibold text-blue-800">Total Floor Area</span>
            </div>
            <div className="text-xl font-bold text-blue-900">
              {calculateTotalFloorArea().toFixed(2)} m²
            </div>
          </div>
          
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-1">
              <Layers className="h-4 w-4 text-green-600" />
              <span className="font-semibold text-green-800">Total Ceiling Area</span>
            </div>
            <div className="text-xl font-bold text-green-900">
              {calculateTotalFloorArea().toFixed(2)} m²
            </div>
          </div>
          
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-center gap-2 mb-1">
              <Building className="h-4 w-4 text-amber-600" />
              <span className="font-semibold text-amber-800">Total Wall Area</span>
            </div>
            <div className="text-xl font-bold text-amber-900">
              {calculateTotalWallArea().toFixed(2)} m²
            </div>
          </div>
        </div>
        
        {/* Area Tabs */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Individual Areas</h3>
          <AreaTabs measurements={measurements} />
        </div>
        
        {areaMeasurements.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Square className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Draw areas on the canvas to see measurements</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MeasurementsSidebar;