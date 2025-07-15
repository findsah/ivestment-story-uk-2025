import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, CheckCircle } from 'lucide-react';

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
}

interface TaskSpecificationsProps {
  measurements: Measurement[];
}

const TaskSpecifications: React.FC<TaskSpecificationsProps> = ({ measurements }) => {
  const safeMeasurements = Array.isArray(measurements) ? measurements : [];
  
  const getColorBadgeStyle = (color: string) => {
    const colorMap: { [key: string]: string } = {
      'Blue': 'bg-blue-100 text-blue-800 border-blue-200',
      'Green': 'bg-green-100 text-green-800 border-green-200',
      'Amber': 'bg-amber-100 text-amber-800 border-amber-200',
      'Purple': 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return colorMap[color] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  return (
    <div className="space-y-6">
      {/* Measurement Summary */}
      {safeMeasurements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Measurement Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{safeMeasurements.length}</div>
                <div className="text-sm text-blue-700">Total Measurements</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {safeMeasurements.filter(m => m.type === 'area').length}
                </div>
                <div className="text-sm text-green-700">Area Measurements</div>
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              <h4 className="font-medium text-sm">All Measurements:</h4>
              <div className="flex flex-wrap gap-2">
                {safeMeasurements.map(measurement => {
                  if (!measurement?.id) return null;
                  return (
                    <Badge key={measurement.id} className={getColorBadgeStyle(measurement.color || 'Blue')} variant="outline">
                      {measurement.label || 'Unnamed'} ({(measurement.value || 0).toFixed(1)}{measurement.unit || 'm'})
                    </Badge>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* General Specifications */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            General Specifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {safeMeasurements.length === 0 ? (
            <div className="text-center py-8 space-y-4">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                <FileText className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-500">
                No measurements yet
              </p>
              <p className="text-sm text-gray-400">
                Draw measurements on the canvas to see specifications
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">General Measurements</h3>
                  <Badge variant="outline">
                    {safeMeasurements.length} items
                  </Badge>
                </div>
                
                <p className="text-gray-600">
                  Standard measurement specifications for construction and design projects
                </p>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      Requirements
                    </h4>
                    <ul className="text-sm space-y-1">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                        Follow architectural drawings and specifications
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                        Comply with local building codes and regulations
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                        Maintain accurate measurements and documentation
                      </li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      Notes
                    </h4>
                    <ul className="text-sm space-y-1">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
                        Verify measurements before proceeding with work
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
                        Consider material waste and cutting allowances
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
                        Document any deviations from original plans
                      </li>
                    </ul>
                  </div>
                </div>
                
                <div className="pt-2 border-t">
                  <h4 className="font-medium text-sm mb-2">Current Measurements:</h4>
                  <div className="flex flex-wrap gap-2">
                    {safeMeasurements.map(measurement => (
                      <Badge key={measurement.id} className={getColorBadgeStyle(measurement.color || 'Blue')} variant="outline">
                        {measurement.customName || measurement.label || 'Unnamed'} 
                        ({(measurement.value || 0).toFixed(1)}{measurement.unit || 'm'})
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TaskSpecifications;