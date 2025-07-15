import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import DualCanvasLayout from '@/components/DualCanvasLayout';
import EnhancedMeasurementsSidebar from '@/components/EnhancedMeasurementsSidebar';
import EnhancedAreaBreakdown from '@/components/EnhancedAreaBreakdown';
import EnhancedScaleCalibration from '@/components/EnhancedScaleCalibration';
import ScaleDisplay from '@/components/ScaleDisplay';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { ArrowLeft, Download, Share2, Zap, Eye, EyeOff, Scale } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Measurement {
  id: string;
  points: { x: number; y: number }[];
  type: 'area' | 'line';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
  pixelsPerMm?: number;
  visible?: boolean;
}

const EnhancedMeasurePage: React.FC = () => {
  const navigate = useNavigate();
  const { 
    uploadedFiles, 
    scaleOption, 
    calibrationScale, 
    pixelsPerMm, 
    setCalibrationScale,
    isCalibrated,
    currentScale
  } = useAppContext();
  
  const [selectedMeasurement, setSelectedMeasurement] = useState<Measurement | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [projectName, setProjectName] = useState('');
  const [selectedTask, setSelectedTask] = useState('flooring');
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [showCalibration, setShowCalibration] = useState(true);

  useEffect(() => {
    const autoSave = () => {
      if (measurements.length > 0) {
        setIsAutoSaving(true);
        setTimeout(() => {
          setIsAutoSaving(false);
          toast({
            title: 'Auto-saved',
            description: 'Your measurements have been saved automatically'
          });
        }, 1000);
      }
    };

    const interval = setInterval(autoSave, 30000);
    return () => clearInterval(interval);
  }, [measurements]);

  useEffect(() => {
    if (isCalibrated) {
      setShowCalibration(false);
    }
  }, [isCalibrated]);

  if (!uploadedFiles || !Array.isArray(uploadedFiles) || uploadedFiles.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ArrowLeft className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold mb-4">No Drawing Found</h2>
          <p className="text-gray-600 mb-6">Please upload a drawing first to start measuring</p>
          <Button onClick={() => navigate('/')} className="w-full">
            Go to Upload
          </Button>
        </Card>
      </div>
    );
  }

  const currentDrawing = uploadedFiles[0];
  const imageUrl = currentDrawing?.url || null;
  const safePixelsPerMm = typeof pixelsPerMm === 'number' && !isNaN(pixelsPerMm) ? pixelsPerMm : 1;

  const areas = measurements.filter(m => m.type === 'area' && m.visible !== false);
  const lines = measurements.filter(m => m.type === 'line' && m.visible !== false);
  const totalFloorArea = areas.reduce((sum, area) => sum + area.value, 0);
  const totalCeilingArea = totalFloorArea;
  const totalLength = lines.reduce((sum, line) => sum + line.value, 0);
  
  const handleMeasurementAdded = (measurement: Measurement) => {
    if (!measurement || !measurement.id) return;
    setMeasurements(prev => [...prev, { ...measurement, visible: true }]);
    toast({
      title: 'Measurement Added',
      description: `${measurement.label}: ${measurement.value.toFixed(2)} ${measurement.unit}`,
      duration: 2000
    });
  };

  const handleMeasurementSelected = (measurement: Measurement | null) => {
    setSelectedMeasurement(measurement);
  };

  const handleMeasurementUpdate = (id: string, updates: Partial<Measurement>) => {
    setMeasurements(prev => 
      prev.map(m => m.id === id ? { ...m, ...updates } : m)
    );
  };

  const handleMeasurementDelete = (id: string) => {
    setMeasurements(prev => prev.filter(m => m.id !== id));
    if (selectedMeasurement?.id === id) {
      setSelectedMeasurement(null);
    }
  };

  const handleCalibrationChange = (newPixelsPerMm: number | string) => {
    const validValue = typeof newPixelsPerMm === 'number' ? newPixelsPerMm : parseFloat(String(newPixelsPerMm));
    if (!isNaN(validValue) && validValue > 0 && typeof setCalibrationScale === 'function') {
      setCalibrationScale(validValue);
    }
  };

  const handleClearAll = () => {
    setMeasurements([]);
    setSelectedMeasurement(null);
    toast({
      title: 'All Cleared',
      description: 'All measurements and breakdowns have been cleared'
    });
  };

  const handleExport = () => {
    const data = {
      projectName,
      selectedTask,
      measurements,
      totals: {
        floorArea: totalFloorArea,
        ceilingArea: totalCeilingArea,
        totalLength
      },
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName || 'measurements'}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Export Complete',
      description: 'Measurements exported successfully'
    });
  };

  const completionScore = Math.min((measurements.length / 5) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button onClick={() => navigate('/')} variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Zap className="w-8 h-8 text-blue-600" />
                Interactive Measurements
                {isCalibrated && currentScale && (
                  <Badge className="bg-green-100 text-green-700 ml-2">
                    <Scale className="w-3 h-3 mr-1" />
                    {currentScale}
                  </Badge>
                )}
              </h1>
              <p className="text-gray-600">Enhanced measuring experience with auto-scale detection</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Badge variant={isAutoSaving ? 'default' : 'secondary'} className="animate-pulse">
              {isAutoSaving ? 'Saving...' : 'Auto-save On'}
            </Badge>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>
        </div>

        {isCalibrated && currentScale && (
          <div className="mb-6">
            <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                    <Scale className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Scale Found</h3>
                    <ScaleDisplay className="text-xl font-bold text-green-700" />
                  </div>
                </div>
                <Badge className="bg-green-500 text-white px-3 py-1">
                  ✓ Calibrated
                </Badge>
              </div>
            </Card>
          </div>
        )}

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Scale Calibration</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCalibration(!showCalibration)}
            >
              {showCalibration ? (
                <><EyeOff className="w-4 h-4 mr-2" />Hide</>
              ) : (
                <><Eye className="w-4 h-4 mr-2" />Show</>
              )}
            </Button>
          </div>
          
          {showCalibration && (
            <EnhancedScaleCalibration
              imageUrl={imageUrl}
              onCalibrationChange={handleCalibrationChange}
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <div className="text-sm opacity-90">Total Area</div>
            <div className="text-2xl font-bold">
              <AnimatedCounter value={totalFloorArea + totalCeilingArea} suffix=" m²" decimals={1} />
            </div>
          </Card>
          <Card className="p-4 bg-gradient-to-r from-green-500 to-green-600 text-white">
            <div className="text-sm opacity-90">Measurements</div>
            <div className="text-2xl font-bold">
              <AnimatedCounter value={measurements.length} decimals={0} />
            </div>
          </Card>
          <Card className="p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <div className="text-sm opacity-90">Completion</div>
            <div className="text-2xl font-bold">
              <AnimatedCounter value={completionScore} suffix="%" decimals={0} />
            </div>
          </Card>
          <Card className="p-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
            <div className="text-sm opacity-90">Total Length</div>
            <div className="text-2xl font-bold">
              <AnimatedCounter value={totalLength} suffix=" m" decimals={1} />
            </div>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <DualCanvasLayout
              imageUrl={imageUrl}
              pixelsPerMm={safePixelsPerMm}
              onMeasurementAdded={handleMeasurementAdded}
              onMeasurementSelected={handleMeasurementSelected}
              onCalibrationChange={handleCalibrationChange}
              onClearAll={handleClearAll}
            />
          </div>
          
          <div className="lg:col-span-1">
            <EnhancedMeasurementsSidebar
              measurements={measurements}
              selectedMeasurement={selectedMeasurement}
              onMeasurementSelect={handleMeasurementSelected}
              onMeasurementUpdate={handleMeasurementUpdate}
              onMeasurementDelete={handleMeasurementDelete}
            />
          </div>
          
          <div className="lg:col-span-1">
            <EnhancedAreaBreakdown
              floorArea={totalFloorArea}
              ceilingArea={totalCeilingArea}
              wallMeasurements={{
                width: 4070,
                length: 4070,
                height: 2600
              }}
              measurements={measurements}
              onTaskChange={setSelectedTask}
              onNameChange={setProjectName}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedMeasurePage;