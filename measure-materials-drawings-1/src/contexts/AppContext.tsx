import React, { createContext, useContext, useState, ReactNode } from 'react';

interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  url?: string;
}

interface AreaMeasurement {
  id: string;
  area: number;
  width?: number;
  length?: number;
  height?: number;
  pixelsPerMm?: number;
}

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

interface AppContextType {
  uploadedFiles: UploadedFile[];
  setUploadedFiles: (files: UploadedFile[]) => void;
  addUploadedFile: (file: File) => void;
  removeUploadedFile: (id: string) => void;
  clearUploadedFiles: () => void;
  scaleOption: string;
  setScaleOption: (option: string) => void;
  calibrationScale: number;
  setCalibrationScale: (scale: number) => void;
  pixelsPerMm: number;
  setPixelsPerMm: (value: number) => void;
  areaMeasurements: AreaMeasurement[];
  setAreaMeasurements: (measurements: AreaMeasurement[]) => void;
  updateAreaMeasurement: (id: string, updates: Partial<AreaMeasurement>) => void;
  isCalibrated: boolean;
  setIsCalibrated: (calibrated: boolean) => void;
  selectedArea: Measurement | null;
  setSelectedArea: (area: Measurement | null) => void;
  currentScale: string | null;
  setCurrentScale: (scale: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [scaleOption, setScaleOption] = useState('manual');
  const [calibrationScale, setCalibrationScale] = useState(1);
  const [pixelsPerMm, setPixelsPerMm] = useState(1);
  const [areaMeasurements, setAreaMeasurements] = useState<AreaMeasurement[]>([]);
  const [isCalibrated, setIsCalibrated] = useState(false);
  const [selectedArea, setSelectedArea] = useState<Measurement | null>(null);
  const [currentScale, setCurrentScale] = useState<string | null>(null);

  const addUploadedFile = (file: File) => {
    if (!file) return;
    
    try {
      const uploadedFile: UploadedFile = {
        id: (Date.now() + Math.random()).toString(),
        file,
        name: file.name || 'Unknown file',
        size: file.size || 0,
        url: URL.createObjectURL(file)
      };
      setUploadedFiles(prev => [...prev, uploadedFile]);
    } catch (error) {
      console.error('Error adding uploaded file:', error);
    }
  };

  const removeUploadedFile = (id: string) => {
    if (!id || typeof id !== 'string') return;
    
    try {
      setUploadedFiles(prev => {
        const fileToRemove = prev.find(f => f && f.id === id);
        if (fileToRemove?.url) {
          URL.revokeObjectURL(fileToRemove.url);
        }
        return prev.filter(f => f && f.id !== id);
      });
    } catch (error) {
      console.error('Error removing uploaded file:', error);
    }
  };

  const clearUploadedFiles = () => {
    try {
      uploadedFiles.forEach(file => {
        if (file?.url) {
          URL.revokeObjectURL(file.url);
        }
      });
      setUploadedFiles([]);
    } catch (error) {
      console.error('Error clearing uploaded files:', error);
    }
  };

  const updateAreaMeasurement = (id: string, updates: Partial<AreaMeasurement>) => {
    if (!id || typeof id !== 'string' || !updates) return;
    
    try {
      setAreaMeasurements(prev => 
        prev.map(measurement => {
          if (!measurement || measurement.id !== id) return measurement;
          return { ...measurement, ...updates };
        })
      );
    } catch (error) {
      console.error('Error updating area measurement:', error);
    }
  };

  return (
    <AppContext.Provider value={{
      uploadedFiles,
      setUploadedFiles,
      addUploadedFile,
      removeUploadedFile,
      clearUploadedFiles,
      scaleOption,
      setScaleOption,
      calibrationScale,
      setCalibrationScale,
      pixelsPerMm,
      setPixelsPerMm,
      areaMeasurements,
      setAreaMeasurements,
      updateAreaMeasurement,
      isCalibrated,
      setIsCalibrated,
      selectedArea,
      setSelectedArea,
      currentScale,
      setCurrentScale
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};