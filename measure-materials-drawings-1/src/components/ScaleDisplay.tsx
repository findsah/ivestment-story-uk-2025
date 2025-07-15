import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Ruler, Check } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';

interface ScaleDisplayProps {
  className?: string;
  showCard?: boolean;
}

const ScaleDisplay: React.FC<ScaleDisplayProps> = ({ className = '', showCard = false }) => {
  const { currentScale, pixelsPerMm, isCalibrated } = useAppContext();

  if (!isCalibrated || !currentScale) {
    return (
      <div className={`text-sm text-gray-500 ${className}`}>
        Select Scale
      </div>
    );
  }

  const content = (
    <div className={`flex items-center gap-2 ${className}`}>
      <Ruler className="w-4 h-4 text-green-600" />
      <span className="font-medium text-green-700">Scale: {currentScale}</span>
      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
        <Check className="w-3 h-3 mr-1" />
        Calibrated
      </Badge>
      <span className="text-xs text-gray-500">
        ({pixelsPerMm.toFixed(4)} px/mm)
      </span>
    </div>
  );

  if (showCard) {
    return (
      <Card className="p-3 bg-green-50 border-green-200">
        {content}
      </Card>
    );
  }

  return content;
};

export default ScaleDisplay;