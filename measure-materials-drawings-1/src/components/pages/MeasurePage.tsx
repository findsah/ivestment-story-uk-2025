import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import DrawingCanvasCore from '@/components/DrawingCanvasCore';
import TaskSelector from '@/components/TaskSelector';
import MeasurementsPanel from '@/components/MeasurementsPanel';
import TaskSpecifications from '@/components/TaskSpecifications';
import HeightSelector from '@/components/HeightSelector';
import ScaleCalibration from '@/components/ScaleCalibration';
import AutoTaskDetector from '@/components/AutoTaskDetector';
import AreaAnalyzer from '@/components/AreaAnalyzer';
import SmartAreaLabeler from '@/components/SmartAreaLabeler';
import MultiDrawingViewer from '@/components/MultiDrawingViewer';
import AreaBreakdownMenu from '@/components/AreaBreakdownMenu';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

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

const MeasurePage: React.FC = () => {
  const navigate = useNavigate();
  const { 
    uploadedFiles, 
    scaleOption, 
    calibrationScale, 
    pixelsPerMm, 
    setCalibrationScale,
    areaMeasurements,
    setAreaMeasurements,
    updateAreaMeasurement,
    selectedArea
  } = useAppContext();
  
  const [selectedMeasurement, setSelectedMeasurement] = useState<Measurement | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [selectedDrawingIndex, setSelectedDrawingIndex] = useState(0);

  useEffect(() => {
    const validMeasurements = Array.isArray(measurements) ? 
      measurements.filter(m => m && typeof m === 'object' && m.id && m.type === 'area') : [];
    
    const updatedAreaMeasurements = validMeasurements.map(m => {
      const safeValue = typeof m.value === 'number' && !isNaN(m.value) ? m.value : 0;
      const safeWidth = typeof m.width === 'number' && !isNaN(m.width) ? m.width : undefined;
      const safeLength = typeof m.length === 'number' && !isNaN(m.length) ? m.length : undefined;
      const safeHeight = typeof m.height === 'number' && !isNaN(m.height) ? m.height : 2.6;
      const safePixelsPerMm = typeof m.pixelsPerMm === 'number' && !isNaN(m.pixelsPerMm) ? m.pixelsPerMm : 
                              (typeof pixelsPerMm === 'number' && !isNaN(pixelsPerMm) ? pixelsPerMm : 1);
      
      return {
        id: m.id,
        area: safeValue,
        width: safeWidth,
        length: safeLength,
        height: safeHeight,
        pixelsPerMm: safePixelsPerMm
      };
    });
    
    if (typeof setAreaMeasurements === 'function') {
      setAreaMeasurements(updatedAreaMeasurements);
    }
  }, [measurements, pixelsPerMm, setAreaMeasurements]);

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

  const safeSelectedIndex = typeof selectedDrawingIndex === 'number' && 
                           selectedDrawingIndex >= 0 && 
                           selectedDrawingIndex < uploadedFiles.length ? 
                           selectedDrawingIndex : 0;
  
  const currentDrawing = uploadedFiles[safeSelectedIndex] || uploadedFiles[0];
  const imageUrl = currentDrawing?.url || null;
  const currentDrawingMeasurements = Array.isArray(measurements) ? 
    measurements.filter(m => 
      m && typeof m === 'object' && m.id && 
      (m.drawingIndex === safeSelectedIndex || typeof m.drawingIndex === 'undefined')
    ) : [];

  const handleDrawingSelect = (index: number | string) => {
    const validIndex = typeof index === 'number' ? index : parseInt(String(index), 10);
    if (!isNaN(validIndex) && validIndex >= 0 && validIndex < uploadedFiles.length) {
      setSelectedDrawingIndex(validIndex);
      setSelectedMeasurement(null);
    }
  };

  const handleMeasurementAdded = (measurement: Measurement) => {
    if (!measurement || !measurement.id || typeof measurement.id !== 'string') {
      console.warn('Invalid measurement provided');
      return;
    }
    
    const safePixelsPerMm = typeof pixelsPerMm === 'number' && !isNaN(pixelsPerMm) ? pixelsPerMm : 1;
    
    const measurementWithDrawing = {
      ...measurement,
      drawingIndex: safeSelectedIndex,
      pixelsPerMm: safePixelsPerMm
    };
    setMeasurements(prev => [...prev, measurementWithDrawing]);
  };

  const handleMeasurementSelected = (measurement: Measurement | null) => {
    setSelectedMeasurement(measurement);
  };

  const handleMeasurementUpdate = (id: string, updates: Partial<Measurement>) => {
    if (!id || typeof id !== 'string' || !updates || typeof updates !== 'object') {
      console.warn('Invalid measurement update parameters');
      return;
    }
    
    if (updates.points && Array.isArray(updates.points) && updates.points.length === 0) {
      setMeasurements(prev => prev.filter(m => m && m.id !== id));
      if (selectedMeasurement && selectedMeasurement.id === id) {
        setSelectedMeasurement(null);
      }
      return;
    }
    
    const safePixelsPerMm = typeof pixelsPerMm === 'number' && !isNaN(pixelsPerMm) ? pixelsPerMm : 1;
    
    setMeasurements(prev => 
      prev.map(m => m && m.id === id ? { ...m, ...updates, pixelsPerMm: safePixelsPerMm } : m)
    );
    
    if (selectedMeasurement && selectedMeasurement.id === id) {
      setSelectedMeasurement({ ...selectedMeasurement, ...updates });
    }

    const measurement = measurements.find(m => m && m.id === id);
    if (measurement && measurement.type === 'area' && typeof updateAreaMeasurement === 'function') {
      const safeValue = typeof measurement.value === 'number' && !isNaN(measurement.value) ? measurement.value : 0;
      updateAreaMeasurement(id, {
        id,
        area: safeValue,
        pixelsPerMm: safePixelsPerMm,
        ...updates
      });
    }
  };

  const handleCalibrationChange = (newPixelsPerMm: number | string) => {
    const validValue = typeof newPixelsPerMm === 'number' ? newPixelsPerMm : parseFloat(String(newPixelsPerMm));
    if (!isNaN(validValue) && validValue > 0 && typeof setCalibrationScale === 'function') {
      setCalibrationScale(validValue);
    }
  };

  const handleHeightUpdate = (measurementId: string, height: number | string) => {
    const validHeight = typeof height === 'number' ? height : parseFloat(String(height));
    if (measurementId && typeof measurementId === 'string' && !isNaN(validHeight)) {
      handleMeasurementUpdate(measurementId, { height: validHeight });
    }
  };

  const selectedAreas = currentDrawingMeasurements.filter(m => m && m.type === 'area');
  const safeScaleOption = typeof scaleOption === 'string' ? scaleOption : '';
  const safeCalibrationScale = typeof calibrationScale === 'number' && !isNaN(calibrationScale) ? calibrationScale : 0;
  const safePixelsPerMm = typeof pixelsPerMm === 'number' && !isNaN(pixelsPerMm) ? pixelsPerMm : 1;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button onClick={() => navigate('/')} variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">Smart Measurements</h1>
          </div>
          {uploadedFiles.length > 1 && (
            <div className="text-sm text-gray-600">
              Drawing: {currentDrawing?.name || 'Unknown'}
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <MultiDrawingViewer 
              onDrawingSelect={handleDrawingSelect}
              selectedIndex={safeSelectedIndex}
            />
            
            <ScaleCalibration 
              imageUrl={imageUrl}
              onCalibrationChange={handleCalibrationChange}
            />
            
            <DrawingCanvasCore
              imageUrl={imageUrl}
              pixelsPerMm={safePixelsPerMm}
              onMeasurementAdded={handleMeasurementAdded}
              onMeasurementSelected={handleMeasurementSelected}
              scaleOption={safeScaleOption}
              calibrationScale={safeCalibrationScale}
            />
            
            <SmartAreaLabeler 
              measurements={currentDrawingMeasurements}
              onLabelsUpdated={(labelUpdates) => {
                if (labelUpdates && typeof labelUpdates === 'object') {
                  setMeasurements(prev => 
                    prev.map(m => {
                      if (m && labelUpdates[m.id] && typeof labelUpdates[m.id] === 'string') {
                        return { ...m, label: labelUpdates[m.id] };
                      }
                      return m;
                    })
                  );
                }
              }}
            />
            
            <AreaAnalyzer 
              measurements={currentDrawingMeasurements}
              onAreaAnalyzed={() => {}}
            />
          </div>
          
          <div className="space-y-6">
            <AutoTaskDetector selectedAreas={selectedAreas} />
            <TaskSelector />
            <MeasurementsPanel
              measurements={currentDrawingMeasurements}
              selectedMeasurement={selectedMeasurement}
              onMeasurementSelect={handleMeasurementSelected}
              onMeasurementUpdate={handleMeasurementUpdate}
            />
            <AreaBreakdownMenu selectedArea={selectedArea} />
            <HeightSelector
              selectedMeasurement={selectedMeasurement}
              onHeightUpdate={handleHeightUpdate}
            />
            <TaskSpecifications measurements={currentDrawingMeasurements} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeasurePage;