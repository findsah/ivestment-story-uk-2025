import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Calculator, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AreaData {
  id: string;
  label: string;
  floorArea: number;
  ceilingArea: number;
  wallHeight: number;
  wallDimensions: {
    width: number;
    length: number;
  };
}

interface AreaMeasurementBreakdownProps {
  areas: AreaData[];
}

const AreaMeasurementBreakdown: React.FC<AreaMeasurementBreakdownProps> = ({ areas }) => {
  const [expandedAreas, setExpandedAreas] = useState<Set<string>>(new Set(['area1']));
  const [wallHeights, setWallHeights] = useState<Record<string, number>>(
    areas.reduce((acc, area) => ({ ...acc, [area.id]: area.wallHeight }), {})
  );
  const [wallDimensions, setWallDimensions] = useState<Record<string, { width: number; length: number }>>(
    areas.reduce((acc, area) => ({ ...acc, [area.id]: area.wallDimensions }), {})
  );

  const toggleArea = (areaId: string) => {
    const newExpanded = new Set(expandedAreas);
    if (newExpanded.has(areaId)) {
      newExpanded.delete(areaId);
    } else {
      newExpanded.add(areaId);
    }
    setExpandedAreas(newExpanded);
  };

  const updateWallHeight = (areaId: string, height: number) => {
    setWallHeights(prev => ({ ...prev, [areaId]: height }));
  };

  const updateWallDimension = (areaId: string, dimension: 'width' | 'length', value: number) => {
    setWallDimensions(prev => ({
      ...prev,
      [areaId]: {
        ...prev[areaId],
        [dimension]: value
      }
    }));
  };

  const calculateWallArea = (dimensions: { width: number; length: number }, height: number) => {
    if (!dimensions || typeof dimensions.width !== 'number' || typeof dimensions.length !== 'number') {
      return 0;
    }
    const perimeter = 2 * (dimensions.width + dimensions.length);
    return perimeter * (height / 1000);
  };

  const getIndividualWalls = (dimensions: { width: number; length: number }, height: number) => {
    if (!dimensions || typeof dimensions.width !== 'number' || typeof dimensions.length !== 'number') {
      return [];
    }
    return [
      { id: 1, width: dimensions.width, area: dimensions.width * (height / 1000) },
      { id: 2, width: dimensions.length, area: dimensions.length * (height / 1000) },
      { id: 3, width: dimensions.width, area: dimensions.width * (height / 1000) },
      { id: 4, width: dimensions.length, area: dimensions.length * (height / 1000) }
    ];
  };

  if (!areas || areas.length === 0) {
    return <div className="text-center text-gray-500 p-4">No areas to display</div>;
  }

  return (
    <div className="space-y-4">
      {areas.map((area) => {
        if (!area) return null;
        
        const isExpanded = expandedAreas.has(area.id);
        const currentHeight = wallHeights[area.id] || area.wallHeight || 2600;
        const currentDimensions = wallDimensions[area.id] || area.wallDimensions || { width: 0, length: 0 };
        const wallArea = calculateWallArea(currentDimensions, currentHeight);
        const totalAreaForThisRoom = (area.floorArea || 0) + (area.ceilingArea || 0) + wallArea;
        const individualWalls = getIndividualWalls(currentDimensions, currentHeight);

        return (
          <Card key={area.id} className="overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calculator className="w-5 h-5" />
                  {area.label || 'Unnamed Area'}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleArea(area.id)}
                  className="p-1"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
            
            {isExpanded && (
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-blue-50 rounded text-sm">
                    <span>Floor Area:</span>
                    <span className="font-mono font-bold">
                      <AnimatedCounter value={area.floorArea || 0} suffix=" m²" decimals={2} />
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-blue-50 rounded text-sm">
                    <span>Ceiling Area:</span>
                    <span className="font-mono font-bold">
                      <AnimatedCounter value={area.ceilingArea || 0} suffix=" m²" decimals={2} />
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-6 text-center text-sm">
                    <div>
                      <Label className="text-xs font-medium text-gray-500">Width (m)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={(currentDimensions.width || 0).toFixed(2)}
                        onChange={(e) => updateWallDimension(area.id, 'width', parseFloat(e.target.value) || 0)}
                        className="text-center font-mono h-12 text-lg font-bold mt-1 w-full min-w-[120px]"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500">Length (m)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={(currentDimensions.length || 0).toFixed(2)}
                        onChange={(e) => updateWallDimension(area.id, 'length', parseFloat(e.target.value) || 0)}
                        className="text-center font-mono h-12 text-lg font-bold mt-1 w-full min-w-[120px]"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500">Height (mm)</Label>
                      <Input
                        type="number"
                        step="100"
                        value={currentHeight}
                        onChange={(e) => updateWallHeight(area.id, parseInt(e.target.value) || 2600)}
                        className="text-center font-mono h-12 text-lg font-bold mt-1 w-full min-w-[120px]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Individual Walls:</Label>
                    {individualWalls.map((wall) => (
                      <div key={wall.id} className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
                        <span>
                          Wall {wall.id} ({(wall.width || 0).toFixed(1)}×{currentHeight}):
                        </span>
                        <span className="font-mono font-bold">
                          <AnimatedCounter value={wall.area || 0} suffix=" m²" decimals={2} />
                        </span>
                      </div>
                    ))}
                    
                    <div className="flex justify-between items-center p-3 bg-orange-50 rounded font-bold text-orange-600">
                      <span>Total Wall Area:</span>
                      <span className="font-mono">
                        <AnimatedCounter value={wallArea} suffix=" m²" decimals={2} />
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded font-bold text-green-600">
                      <span>Total {area.label || 'Area'}:</span>
                      <span className="font-mono">
                        <AnimatedCounter value={totalAreaForThisRoom} suffix=" m²" decimals={2} />
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
};

export default AreaMeasurementBreakdown;