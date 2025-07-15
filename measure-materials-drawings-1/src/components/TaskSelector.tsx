import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Info } from 'lucide-react';

const TaskSelector: React.FC = () => {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Drawing Task Selection
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">
                General Measurement
              </Badge>
              <span className="text-sm font-medium text-blue-800">Active</span>
            </div>
            <p className="text-sm text-blue-700">
              Standard measurement mode for all drawing elements
            </p>
          </div>
          
          <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <Info className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-amber-700">
              <p className="font-medium mb-1">Measurement Mode:</p>
              <p>All measurements will be recorded as general measurements.</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskSelector;