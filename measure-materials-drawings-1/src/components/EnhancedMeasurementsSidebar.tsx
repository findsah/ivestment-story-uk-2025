import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { ProgressBar } from '@/components/ui/progress-bar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Eye, EyeOff, ChevronDown, ChevronRight, Trash2, Edit3, Calculator } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Measurement {
  id: string;
  points: { x: number; y: number }[];
  type: 'area' | 'line';
  value: number;
  unit: string;
  label: string;
  color: string;
  visible?: boolean;
  height?: number;
}

interface EnhancedMeasurementsSidebarProps {
  measurements: Measurement[];
  selectedMeasurement: Measurement | null;
  onMeasurementSelect: (measurement: Measurement | null) => void;
  onMeasurementUpdate?: (id: string, updates: Partial<Measurement>) => void;
  onMeasurementDelete?: (id: string) => void;
}

const EnhancedMeasurementsSidebar: React.FC<EnhancedMeasurementsSidebarProps> = ({
  measurements,
  selectedMeasurement,
  onMeasurementSelect,
  onMeasurementUpdate,
  onMeasurementDelete
}) => {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['areas', 'lines']));
  const [editingId, setEditingId] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const areas = measurements.filter(m => m.type === 'area');
  const lines = measurements.filter(m => m.type === 'line');
  const totalArea = areas.reduce((sum, area) => sum + (area.visible !== false ? area.value : 0), 0);
  const totalLength = lines.reduce((sum, line) => sum + (line.visible !== false ? line.value : 0), 0);

  const toggleVisibility = (id: string) => {
    const measurement = measurements.find(m => m.id === id);
    if (measurement && onMeasurementUpdate) {
      onMeasurementUpdate(id, { visible: measurement.visible !== false ? false : true });
      toast({
        title: measurement.visible !== false ? 'Measurement Hidden' : 'Measurement Shown',
        description: `${measurement.label} is now ${measurement.visible !== false ? 'hidden' : 'visible'}`
      });
    }
  };

  const deleteMeasurement = (id: string) => {
    const measurement = measurements.find(m => m.id === id);
    if (measurement && onMeasurementDelete) {
      onMeasurementDelete(id);
      toast({
        title: 'Measurement Deleted',
        description: `${measurement.label} has been removed`,
        variant: 'destructive'
      });
    }
  };

  const MeasurementItem: React.FC<{ measurement: Measurement }> = ({ measurement }) => {
    const isSelected = selectedMeasurement?.id === measurement.id;
    const isVisible = measurement.visible !== false;

    return (
      <div
        className={`p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md ${
          isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
        } ${!isVisible ? 'opacity-50' : ''}`}
        onClick={() => onMeasurementSelect(isSelected ? null : measurement)}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full border-2"
              style={{ backgroundColor: measurement.color, borderColor: measurement.color }}
            />
            <span className="font-medium text-sm">{measurement.label}</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                toggleVisibility(measurement.id);
              }}
            >
              {isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
              onClick={(e) => {
                e.stopPropagation();
                deleteMeasurement(measurement.id);
              }}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
        <div className="text-lg font-bold text-blue-600">
          <AnimatedCounter 
            value={measurement.value} 
            suffix={` ${measurement.unit}`} 
            decimals={2}
          />
        </div>
        {measurement.height && (
          <div className="text-xs text-gray-500 mt-1">
            Height: {measurement.height}mm
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          Measurements
        </CardTitle>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="text-center p-2 bg-blue-50 rounded">
            <div className="text-xs text-gray-600">Total Area</div>
            <div className="font-bold text-blue-600">
              <AnimatedCounter value={totalArea} suffix=" m²" decimals={2} />
            </div>
          </div>
          <div className="text-center p-2 bg-green-50 rounded">
            <div className="text-xs text-gray-600">Total Length</div>
            <div className="font-bold text-green-600">
              <AnimatedCounter value={totalLength} suffix=" m" decimals={2} />
            </div>
          </div>
        </div>
        <ProgressBar 
          value={measurements.length} 
          max={10} 
          color="blue" 
          showLabel 
          className="mt-2"
        />
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-96">
          <div className="p-4 space-y-4">
            {areas.length > 0 && (
              <Collapsible open={expandedSections.has('areas')}>
                <CollapsibleTrigger
                  className="flex items-center justify-between w-full p-2 hover:bg-gray-50 rounded"
                  onClick={() => toggleSection('areas')}
                >
                  <div className="flex items-center gap-2">
                    {expandedSections.has('areas') ? 
                      <ChevronDown className="w-4 h-4" /> : 
                      <ChevronRight className="w-4 h-4" />
                    }
                    <span className="font-medium">Areas</span>
                    <Badge variant="secondary">{areas.length}</Badge>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-2 mt-2">
                  {areas.map(measurement => (
                    <MeasurementItem key={measurement.id} measurement={measurement} />
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )}

            {lines.length > 0 && (
              <Collapsible open={expandedSections.has('lines')}>
                <CollapsibleTrigger
                  className="flex items-center justify-between w-full p-2 hover:bg-gray-50 rounded"
                  onClick={() => toggleSection('lines')}
                >
                  <div className="flex items-center gap-2">
                    {expandedSections.has('lines') ? 
                      <ChevronDown className="w-4 h-4" /> : 
                      <ChevronRight className="w-4 h-4" />
                    }
                    <span className="font-medium">Lines</span>
                    <Badge variant="secondary">{lines.length}</Badge>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-2 mt-2">
                  {lines.map(measurement => (
                    <MeasurementItem key={measurement.id} measurement={measurement} />
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )}

            {measurements.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Calculator className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No measurements yet</p>
                <p className="text-sm">Start drawing on the canvas</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default EnhancedMeasurementsSidebar;