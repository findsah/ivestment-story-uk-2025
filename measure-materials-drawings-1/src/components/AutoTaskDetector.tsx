import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Info } from 'lucide-react';

interface AutoTaskDetectorProps {
  selectedAreas: any[];
  onTasksDetected?: (tasks: any[]) => void;
}

const AutoTaskDetector: React.FC<AutoTaskDetectorProps> = ({ selectedAreas }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Area Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {selectedAreas.length} area(s) selected
          </p>
          <Badge variant="secondary">
            Analysis Mode
          </Badge>
        </div>
        
        {selectedAreas.length > 0 ? (
          <div className="space-y-2">
            <h4 className="font-medium flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-600" />
              Selected Areas ({selectedAreas.length})
            </h4>
            {selectedAreas.slice(0, 3).map((area, index) => (
              <div key={index} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <h5 className="font-medium">{area.label || `Area ${index + 1}`}</h5>
                  <Badge variant="outline">
                    {area.value ? `${area.value.toFixed(2)} ${area.unit || 'sq units'}` : 'No measurement'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">
                  {area.type === 'area' ? 'Area measurement' : 'General measurement'}
                </p>
              </div>
            ))}
            {selectedAreas.length > 3 && (
              <p className="text-sm text-gray-500 text-center">
                ... and {selectedAreas.length - 3} more areas
              </p>
            )}
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500">
            <p className="text-sm">No areas selected</p>
            <p className="text-xs mt-1">Select areas on the drawing to see analysis</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AutoTaskDetector;