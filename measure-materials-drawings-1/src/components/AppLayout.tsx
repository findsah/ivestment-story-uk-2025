import React, { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import DrawingUpload from '@/components/DrawingUpload';
import DrawingCanvas from '@/components/DrawingCanvas';
import DrawingCanvasEnhanced from '@/components/DrawingCanvasEnhanced';
import ScaleCalibration from '@/components/ScaleCalibration';
import ScaleOptions from '@/components/ScaleOptions';
import TaskSelector from '@/components/TaskSelector';
import MeasurementsPanel from '@/components/MeasurementsPanel';
import MaterialsList from '@/components/MaterialsList';
import { Button } from '@/components/ui/button';
import { Palette, ArrowLeft } from 'lucide-react';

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
}

const AppLayout: React.FC = () => {
  const { uploadedFiles, scaleOption, calibrationScale } = useAppContext();
  const [selectedMeasurement, setSelectedMeasurement] = useState<Measurement | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [pixelsPerMm, setPixelsPerMm] = useState(1);
  const [showEnhanced, setShowEnhanced] = useState(false);

  const handleMeasurementAdded = (measurement: Measurement) => {
    setMeasurements(prev => [...prev, measurement]);
  };

  const handleMeasurementSelected = (measurement: Measurement | null) => {
    setSelectedMeasurement(measurement);
  };

  const imageUrl = uploadedFiles.length > 0 ? URL.createObjectURL(uploadedFiles[0].file) : null;

  if (showEnhanced && imageUrl) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-4">
          <Button onClick={() => setShowEnhanced(false)} className="mb-4 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Main View
          </Button>
        </div>
        <DrawingCanvasEnhanced imageUrl={imageUrl} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Construction Measurement Tool</h1>
          {imageUrl && (
            <Button onClick={() => setShowEnhanced(true)} className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Enhanced Drawing
            </Button>
          )}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <DrawingUpload />
            
            {imageUrl && (
              <DrawingCanvas
                imageUrl={imageUrl}
                pixelsPerMm={pixelsPerMm}
                onMeasurementAdded={handleMeasurementAdded}
                onMeasurementSelected={handleMeasurementSelected}
                scaleOption={scaleOption}
                calibrationScale={calibrationScale}
              />
            )}
          </div>
          
          <div className="space-y-6">
            <TaskSelector />
            
            <ScaleCalibration
              imageUrl={imageUrl}
              onCalibrationChange={setPixelsPerMm}
            />
            
            <ScaleOptions />
            
            <MeasurementsPanel
              measurements={measurements}
              selectedMeasurement={selectedMeasurement}
              onMeasurementSelect={handleMeasurementSelected}
            />
            
            <MaterialsList measurements={measurements} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppLayout;