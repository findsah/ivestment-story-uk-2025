import React, { useState, useRef, useEffect } from 'react';
import { FloatingToolbar } from '@/components/ui/floating-toolbar';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Ruler, Square, ZoomIn, ZoomOut, Eye, EyeOff, Save, Trash2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAppContext } from '@/contexts/AppContext';

interface Point { x: number; y: number; }
interface Measurement { id: string; points: Point[]; type: 'area' | 'line'; value: number; unit: string; label: string; color: string; visible: boolean; }
interface InteractiveDrawingCanvasProps { 
  imageUrl: string | null; 
  pixelsPerMm: number; 
  onMeasurementAdded?: (measurement: Measurement) => void; 
  onMeasurementSelected?: (measurement: Measurement | null) => void; 
  measurementMode?: 'area' | 'line';
  onClearAll?: () => void;
}

const InteractiveDrawingCanvas: React.FC<InteractiveDrawingCanvasProps> = ({ 
  imageUrl, 
  pixelsPerMm = 1, 
  onMeasurementAdded, 
  onMeasurementSelected, 
  measurementMode = 'area',
  onClearAll
}) => {
  const { isCalibrated } = useAppContext();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [currentTool, setCurrentTool] = useState<'area' | 'line' | 'move'>(measurementMode);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [zoom, setZoom] = useState(1);
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });

  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
  
  useEffect(() => { setCurrentTool(measurementMode); }, [measurementMode]);

  const calculateArea = (points: Point[]): number => {
    if (points.length < 3 || !pixelsPerMm || pixelsPerMm <= 0) return 0;
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      area += points[i].x * points[j].y;
      area -= points[j].x * points[i].y;
    }
    area = Math.abs(area) / 2;
    const areaInMm2 = area / (pixelsPerMm * pixelsPerMm);
    return areaInMm2 / 1000000;
  };

  const calculateDistance = (points: Point[]): number => {
    if (points.length < 2 || !pixelsPerMm || pixelsPerMm <= 0) return 0;
    let totalDistance = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const dx = points[i + 1].x - points[i].x;
      const dy = points[i + 1].y - points[i].y;
      totalDistance += Math.sqrt(dx * dx + dy * dy);
    }
    return (totalDistance / pixelsPerMm) / 1000;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!imageLoaded || currentTool === 'move' || !isCalibrated || !pixelsPerMm || pixelsPerMm <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvasSize.width / rect.width;
    const scaleY = canvasSize.height / rect.height;
    const point = { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
    if (!isDrawing) { setIsDrawing(true); setCurrentPoints([point]); } else { setCurrentPoints(prev => [...prev, point]); }
  };

  const saveMeasurement = () => {
    if (!isDrawing || currentPoints.length < 2 || !isCalibrated || !pixelsPerMm || pixelsPerMm <= 0) return;
    const measurementId = `measurement-${Date.now()}`;
    const color = colors[measurements.length % colors.length];
    let value: number; let unit: string; let label: string;
    if (currentTool === 'area') { value = calculateArea(currentPoints); unit = 'm²'; label = `Area ${measurements.filter(m => m.type === 'area').length + 1}`; } else { value = calculateDistance(currentPoints); unit = 'm'; label = `Line ${measurements.filter(m => m.type === 'line').length + 1}`; }
    const newMeasurement: Measurement = { id: measurementId, points: currentPoints, type: currentTool, value, unit, label, color, visible: true };
    setMeasurements(prev => [...prev, newMeasurement]);
    if (onMeasurementAdded) { onMeasurementAdded(newMeasurement); }
    toast({ title: `${currentTool === 'area' ? 'Area' : 'Line'} Measured`, description: `${value.toFixed(2)} ${unit} added` });
    setIsDrawing(false); setCurrentPoints([]);
  };

  const clearCurrentMeasurement = () => {
    setIsDrawing(false); setCurrentPoints([]);
    toast({ title: 'Measurement Cleared', description: 'Current drawing has been cleared' });
  };

  const clearAllMeasurements = () => {
    setMeasurements([]); setIsDrawing(false); setCurrentPoints([]);
    if (onClearAll) { onClearAll(); }
    toast({ title: 'All Measurements Cleared', description: 'All measurements have been removed' });
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      canvas.width = Math.min(img.width, 800); canvas.height = Math.min(img.height, 600);
      setCanvasSize({ width: canvas.width, height: canvas.height });
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setImageLoaded(true);
      if (showMeasurements) {
        measurements.forEach(measurement => {
          if (!measurement.visible) return;
          ctx.strokeStyle = measurement.color; ctx.fillStyle = measurement.color + '40'; ctx.lineWidth = 3;
          if (measurement.points.length > 0) {
            ctx.beginPath(); ctx.moveTo(measurement.points[0].x, measurement.points[0].y);
            for (let i = 1; i < measurement.points.length; i++) { ctx.lineTo(measurement.points[i].x, measurement.points[i].y); }
            if (measurement.type === 'area' && measurement.points.length > 2) { ctx.closePath(); ctx.fill(); }
            ctx.stroke();
          }
        });
      }
      if (isDrawing && currentPoints.length > 0) {
        ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
        for (let i = 1; i < currentPoints.length; i++) { ctx.lineTo(currentPoints[i].x, currentPoints[i].y); }
        if (currentTool === 'area' && currentPoints.length > 2) { ctx.lineTo(currentPoints[0].x, currentPoints[0].y); }
        ctx.stroke(); ctx.setLineDash([]);
      }
    };
    img.src = imageUrl;
  };

  useEffect(() => { drawCanvas(); }, [imageUrl, measurements, currentPoints, isDrawing, showMeasurements]);

  const toolbarItems = [
    { id: 'area', icon: <Square className="w-4 h-4" />, label: 'Draw Area', onClick: () => setCurrentTool('area'), active: currentTool === 'area' },
    { id: 'line', icon: <Ruler className="w-4 h-4" />, label: 'Measure Line', onClick: () => setCurrentTool('line'), active: currentTool === 'line' },
    { id: 'zoom-in', icon: <ZoomIn className="w-4 h-4" />, label: 'Zoom In', onClick: () => setZoom(prev => Math.min(prev * 1.2, 5)) },
    { id: 'zoom-out', icon: <ZoomOut className="w-4 h-4" />, label: 'Zoom Out', onClick: () => setZoom(prev => Math.max(prev / 1.2, 0.2)) },
    { id: 'toggle-measurements', icon: showMeasurements ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />, label: showMeasurements ? 'Hide' : 'Show', onClick: () => setShowMeasurements(!showMeasurements) }
  ];

  const totalArea = measurements.filter(m => m.type === 'area' && m.visible).reduce((sum, m) => sum + m.value, 0);

  return (
    <div className="relative bg-white rounded-lg border overflow-hidden">
      {isDrawing && (
        <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-50">
          <div className="flex gap-2">
            <Button size="sm" onClick={saveMeasurement} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 text-xs">
              <Save className="w-3 h-3 mr-1" />Save
            </Button>
            <Button size="sm" onClick={clearCurrentMeasurement} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 text-xs">
              <Trash2 className="w-3 h-3 mr-1" />Clear
            </Button>
          </div>
        </div>
      )}
      
      <FloatingToolbar items={toolbarItems} position="top" />
      <div className="absolute top-4 right-4 z-40 space-y-2">
        <Card className="p-3 bg-white/90 backdrop-blur-sm">
          <div className="text-sm font-medium text-gray-700 mb-1">Total Area</div>
          <div className="text-lg font-bold text-blue-600"><AnimatedCounter value={totalArea} suffix=" m²" decimals={2} /></div>
        </Card>
      </div>
      <canvas ref={canvasRef} width={800} height={600} className="w-full h-96 cursor-crosshair" onClick={handleCanvasClick} style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }} />
      <div className="absolute bottom-4 left-4 z-40 flex gap-2">
        <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm">Zoom: {(zoom * 100).toFixed(0)}%</Badge>
        <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm">Tool: {currentTool.charAt(0).toUpperCase() + currentTool.slice(1)}</Badge>
        {isCalibrated && (<Badge variant="default" className="bg-green-500/90 backdrop-blur-sm">✓ Calibrated</Badge>)}
      </div>
      <div className="absolute bottom-4 right-4 z-40">
        <Button size="sm" variant="destructive" onClick={clearAllMeasurements} className="bg-red-500 hover:bg-red-600"><Trash2 className="w-4 h-4 mr-1" />Clear All</Button>
      </div>
    </div>
  );
};

export default InteractiveDrawingCanvas;