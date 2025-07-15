import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AreaDetailBox from './AreaDetailBox';
import { useAppContext } from '@/contexts/AppContext';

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

interface AreaTabsProps {
  measurements: Measurement[];
}

const AreaTabs: React.FC<AreaTabsProps> = ({ measurements }) => {
  const { setSelectedArea, selectedArea } = useAppContext();
  const areaMeasurements = measurements.filter(m => m.type === 'area');

  if (areaMeasurements.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500">
        No areas measured yet
      </div>
    );
  }

  const handleTabChange = (value: string) => {
    const selectedMeasurement = areaMeasurements.find(m => m.id === value);
    setSelectedArea(selectedMeasurement || null);
  };

  // Set initial selected area if none is selected
  React.useEffect(() => {
    if (!selectedArea && areaMeasurements.length > 0) {
      setSelectedArea(areaMeasurements[0]);
    }
  }, [areaMeasurements, selectedArea, setSelectedArea]);

  const currentValue = selectedArea?.id || areaMeasurements[0]?.id;

  return (
    <Tabs 
      value={currentValue}
      className="w-full"
      onValueChange={handleTabChange}
    >
      <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${areaMeasurements.length}, 1fr)` }}>
        {areaMeasurements.map((measurement, index) => (
          <TabsTrigger 
            key={measurement.id} 
            value={measurement.id}
            className="text-xs px-2"
          >
            Area {index + 1}
          </TabsTrigger>
        ))}
      </TabsList>
      
      {areaMeasurements.map((measurement) => {
        const floorArea = measurement.value || 0;
        const ceilingArea = floorArea;
        const height = measurement.height || 2.6;
        const width = measurement.width || Math.sqrt(floorArea);
        const length = measurement.length || Math.sqrt(floorArea);
        
        const wall1Area = width * height;
        const wall2Area = length * height;
        const wall3Area = width * height;
        const wall4Area = length * height;
        
        return (
          <TabsContent key={measurement.id} value={measurement.id} className="mt-4">
            <div className="grid grid-cols-2 gap-3">
              <AreaDetailBox
                title="Floor"
                area={floorArea}
                dimensions={`${width.toFixed(1)} × ${length.toFixed(1)}`}
                color="bg-blue-100 border-blue-300 text-blue-800"
              />
              <AreaDetailBox
                title="Ceiling"
                area={ceilingArea}
                dimensions={`${width.toFixed(1)} × ${length.toFixed(1)}`}
                color="bg-green-100 border-green-300 text-green-800"
              />
              <AreaDetailBox
                title="Wall 1"
                area={wall1Area}
                dimensions={`${width.toFixed(1)} × ${height.toFixed(1)}`}
                color="bg-amber-100 border-amber-300 text-amber-800"
              />
              <AreaDetailBox
                title="Wall 2"
                area={wall2Area}
                dimensions={`${length.toFixed(1)} × ${height.toFixed(1)}`}
                color="bg-amber-100 border-amber-300 text-amber-800"
              />
              <AreaDetailBox
                title="Wall 3"
                area={wall3Area}
                dimensions={`${width.toFixed(1)} × ${height.toFixed(1)}`}
                color="bg-amber-100 border-amber-300 text-amber-800"
              />
              <AreaDetailBox
                title="Wall 4"
                area={wall4Area}
                dimensions={`${length.toFixed(1)} × ${height.toFixed(1)}`}
                color="bg-amber-100 border-amber-300 text-amber-800"
              />
            </div>
          </TabsContent>
        );
      })}
    </Tabs>
  );
};

export default AreaTabs;