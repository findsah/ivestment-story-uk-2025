import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AreaDetailBoxProps {
  title: string;
  value: number;
  unit: string;
  color: string;
  dimensions?: string;
}

const AreaDetailBox: React.FC<AreaDetailBoxProps> = ({
  title,
  value,
  unit,
  color,
  dimensions
}) => {
  return (
    <Card className={`border-2 ${color}`}>
      <CardContent className="p-3">
        <div className="text-sm font-medium text-gray-700 mb-1">
          {title}
        </div>
        <div className="text-xl font-bold text-gray-900">
          {value.toFixed(2)} {unit}
        </div>
        {dimensions && (
          <div className="text-xs text-gray-500 mt-1">
            {dimensions}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AreaDetailBox;