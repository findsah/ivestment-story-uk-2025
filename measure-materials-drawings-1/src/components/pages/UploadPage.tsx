import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import DrawingUpload from '@/components/DrawingUpload';
import ScaleCalibration from '@/components/ScaleCalibration';
import ScaleOptions from '@/components/ScaleOptions';
import ScaleDisplay from '@/components/ScaleDisplay';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { ProgressBar } from '@/components/ui/progress-bar';
import { ArrowRight, Upload, Zap, Ruler, Layers, Grid, FileText, Settings } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const { uploadedFiles, pixelsPerMm, setPixelsPerMm, isCalibrated, currentScale } = useAppContext();
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const imageUrl = uploadedFiles.length > 0 ? uploadedFiles[0].url || URL.createObjectURL(uploadedFiles[0].file) : null;
  const canProceed = imageUrl && pixelsPerMm > 0;
  const completionPercentage = (imageUrl ? 50 : 0) + (pixelsPerMm > 0 ? 50 : 0);
  const hasMultipleDrawings = uploadedFiles.length > 1;
  const hasPdfConvertedImages = uploadedFiles.some(file => file.name.includes('_page_'));

  const handleNext = () => {
    if (canProceed) {
      toast({
        title: 'Ready to Measure!',
        description: 'Starting interactive measurement mode',
        duration: 2000
      });
      navigate('/measure');
    }
  };

  const handleMultiMeasure = () => {
    if (canProceed) {
      toast({
        title: 'Multi-Drawing Mode!',
        description: `Starting measurements across ${uploadedFiles.length} drawings`,
        duration: 2000
      });
      navigate('/multi-measure');
    }
  };

  const handleIntegrationGuide = () => {
    navigate('/integration');
  };

  React.useEffect(() => {
    if (imageUrl && uploadProgress < 100) {
      const timer = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            return 100;
          }
          return prev + 10;
        });
      }, 100);
      return () => clearInterval(timer);
    }
  }, [imageUrl, uploadProgress]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Interactive Measure</h1>
          </div>
          <p className="text-gray-600 text-lg">Upload your drawing(s), PDF files, and calibrate scale for precise measurements</p>
          
          {/* Integration Button */}
          <div className="mt-4">
            <Button 
              onClick={handleIntegrationGuide}
              variant="outline"
              className="flex items-center gap-2 bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
            >
              <Settings className="w-4 h-4" />
              Angular Integration Guide
            </Button>
          </div>
          
          {/* Progress Stats */}
          <div className="flex items-center justify-center gap-6 mt-6">
            <Card className="p-4 bg-white/80 backdrop-blur-sm">
              <div className="text-sm text-gray-600 mb-1">Setup Progress</div>
              <div className="text-2xl font-bold text-blue-600">
                <AnimatedCounter value={completionPercentage} suffix="%" decimals={0} />
              </div>
              <ProgressBar value={completionPercentage} color="blue" className="mt-2" />
            </Card>
            
            <Card className="p-4 bg-white/80 backdrop-blur-sm">
              <div className="text-sm text-gray-600 mb-1">Files Uploaded</div>
              <div className="text-2xl font-bold text-green-600">
                <AnimatedCounter value={uploadedFiles.length} decimals={0} />
              </div>
              {hasPdfConvertedImages && (
                <div className="text-xs text-purple-600 mt-1 flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  PDF Converted
                </div>
              )}
            </Card>
            
            <Card className="p-4 bg-white/80 backdrop-blur-sm">
              <div className="text-sm text-gray-600 mb-1">Scale Factor</div>
              <div className="text-2xl font-bold text-purple-600">
                <AnimatedCounter value={pixelsPerMm || 0} decimals={2} />
              </div>
            </Card>
          </div>
        </div>
        
        {/* Steps */}
        <div className="space-y-6">
          {/* Step 1: Upload */}
          <Card className={`p-6 transition-all duration-300 ${
            !imageUrl ? 'ring-2 ring-blue-500 bg-blue-50' : 'bg-white'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                imageUrl ? 'bg-green-500 text-white' : 'bg-blue-500 text-white'
              }`}>
                {imageUrl ? '✓' : '1'}
              </div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Drawing{uploadedFiles.length > 1 ? 's' : ''} or PDF
              </h2>
              {imageUrl && <Badge className="bg-green-100 text-green-700">Complete</Badge>}
              {hasMultipleDrawings && (
                <Badge className="bg-blue-100 text-blue-700">
                  <Layers className="w-3 h-3 mr-1" />
                  Multi-Drawing Mode Available
                </Badge>
              )}
              {hasPdfConvertedImages && (
                <Badge className="bg-purple-100 text-purple-700">
                  <FileText className="w-3 h-3 mr-1" />
                  PDF Pages Converted
                </Badge>
              )}
            </div>
            
            <DrawingUpload />
            
            {imageUrl && uploadProgress < 100 && (
              <div className="mt-4">
                <div className="text-sm text-gray-600 mb-2">Processing image...</div>
                <ProgressBar value={uploadProgress} color="green" showLabel />
              </div>
            )}
          </Card>
          
          {/* Step 2: Scale Calibration */}
          {imageUrl && (
            <Card className={`p-6 transition-all duration-300 animate-in slide-in-from-top-4 ${
              pixelsPerMm <= 0 ? 'ring-2 ring-blue-500 bg-blue-50' : 'bg-white'
            }`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  pixelsPerMm > 0 ? 'bg-green-500 text-white' : 'bg-blue-500 text-white'
                }`}>
                  {pixelsPerMm > 0 ? '✓' : '2'}
                </div>
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Ruler className="w-5 h-5" />
                  Scale Calibration
                </h2>
                {pixelsPerMm > 0 && <Badge className="bg-green-100 text-green-700">Complete</Badge>}
              </div>
              
              <ScaleCalibration
                imageUrl={imageUrl}
                onCalibrationChange={setPixelsPerMm}
              />
              
              {/* Scale Display below calibration */}
              {isCalibrated && currentScale && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="text-sm text-gray-600 mb-2">Calibrated Scale:</div>
                  <ScaleDisplay className="text-lg font-semibold" />
                </div>
              )}
              
              <div className="mt-4">
                <ScaleOptions />
              </div>
            </Card>
          )}
          
          {/* Action Buttons */}
          <div className="flex justify-center gap-4 pt-6">
            <Button 
              onClick={handleNext}
              disabled={!canProceed}
              size="lg"
              className={`px-8 py-4 text-lg transition-all duration-300 ${
                canProceed 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transform hover:scale-105' 
                  : ''
              }`}
            >
              {canProceed ? (
                <>
                  <Grid className="w-5 h-5 mr-2" />
                  Single Drawing Mode
                  {currentScale && (
                    <Badge className="ml-2 bg-white/20 text-white border-white/30">
                      {currentScale}
                    </Badge>
                  )}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                'Complete Setup to Continue'
              )}
            </Button>
            
            {hasMultipleDrawings && (
              <Button 
                onClick={handleMultiMeasure}
                disabled={!canProceed}
                size="lg"
                variant="outline"
                className={`px-8 py-4 text-lg transition-all duration-300 border-2 ${
                  canProceed 
                    ? 'border-purple-500 text-purple-600 hover:bg-purple-50 shadow-lg hover:shadow-xl transform hover:scale-105' 
                    : ''
                }`}
              >
                {canProceed ? (
                  <>
                    <Layers className="w-5 h-5 mr-2" />
                    Multi-Drawing Mode ({uploadedFiles.length})
                    {currentScale && (
                      <Badge className="ml-2 bg-purple-100 text-purple-700">
                        {currentScale}
                      </Badge>
                    )}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                ) : (
                  'Multi-Drawing Mode Disabled'
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;