import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import DrawingCanvasSimple from '@/components/DrawingCanvasSimple';
import MeasurementsSidebarSimple from '@/components/MeasurementsSidebarSimple';
import ScaleCalibration from '@/components/ScaleCalibration';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface Measurement {
  id: string;
  points: { x: number; y: number }[];
  type: 'area';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
  pixelsPerMm?: number;
}

const MeasurePageSimple: React.FC = () => {
  const navigate = useNavigate();
  const { 
    uploadedFiles, 
    scaleOption, 
    calibrationScale, 
    pixelsPerMm, 
    setCalibrationScale
  } = useAppContext();
  
  const [selectedMeasurement, setSelectedMeasurement] = useState<Measurement | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);

  if (!uploadedFiles || !Array.isArray(uploadedFiles) || uploadedFiles.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Drawing Found</h2>
          <p className="text-gray-600 mb-6">Please upload a drawing first</p>
          <Button onClick={() => navigate('/')}>Go to Upload</Button>
        </div>
      </div>
    );
  }

  const currentDrawing = uploadedFiles[0];
  const imageUrl = currentDrawing?.url || null;
  const safePixelsPerMm = typeof pixelsPerMm === 'number' && !isNaN(pixelsPerMm) ? pixelsPerMm : 1;
  const safeCalibrationScale = typeof calibrationScale === 'number' && !isNaN(calibrationScale) ? calibrationScale : 0;
  const safeScaleOption = typeof scaleOption === 'string' ? scaleOption : '';

  const handleMeasurementAdded = (measurement: Measurement) => {
    if (!measurement || !measurement.id) return;
    setMeasurements(prev => [...prev, measurement]);
  };

  const handleMeasurementSelected = (measurement: Measurement | null) => {
    setSelectedMeasurement(measurement);
  };

  const handleCalibrationChange = (newPixelsPerMm: number | string) => {
    const validValue = typeof newPixelsPerMm === 'number' ? newPixelsPerMm : parseFloat(String(newPixelsPerMm));
    if (!isNaN(validValue) && validValue > 0 && typeof setCalibrationScale === 'function') {
      setCalibrationScale(validValue);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button onClick={() => navigate('/')} variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">Area Measurements</h1>
          </div>
          <div className="text-sm text-gray-600">
            Drawing: {currentDrawing?.name || 'Unknown'}
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <ScaleCalibration 
              imageUrl={imageUrl}
              onCalibrationChange={handleCalibrationChange}
            />
            
            <DrawingCanvasSimple
              imageUrl={imageUrl}
              pixelsPerMm={safePixelsPerMm}
              onMeasurementAdded={handleMeasurementAdded}
              onMeasurementSelected={handleMeasurementSelected}
              scaleOption={safeScaleOption}
              calibrationScale={safeCalibrationScale}
            />
          </div>
          
          <div className="lg:col-span-1">
            <MeasurementsSidebarSimple
              measurements={measurements}
              selectedMeasurement={selectedMeasurement}
              onMeasurementSelect={handleMeasurementSelected}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeasurePageSimple;