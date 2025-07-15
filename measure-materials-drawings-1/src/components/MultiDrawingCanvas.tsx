import React, { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Layers, Eye, EyeOff, Trash2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface DrawingLayer {
  id: string;
  name: string;
  imageUrl: string;
  measurements: any[];
  visible: boolean;
  opacity: number;
}

interface MultiDrawingCanvasProps {
  drawings: { url: string; name?: string }[];
  pixelsPerMm: number;
  onMeasurementAdded: (measurement: any) => void;
  onMeasurementSelected: (measurement: any) => void;
}

const MultiDrawingCanvas: React.FC<MultiDrawingCanvasProps> = ({
  drawings,
  pixelsPerMm,
  onMeasurementAdded,
  onMeasurementSelected
}) => {
  const [layers, setLayers] = useState<DrawingLayer[]>([]);
  const [activeLayer, setActiveLayer] = useState<string>('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<{x: number, y: number}[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [imageLoaded, setImageLoaded] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    if (drawings.length > 0) {
      const newLayers = drawings.map((drawing, index) => ({
        id: `layer-${index}`,
        name: drawing.name || `Drawing ${index + 1}`,
        imageUrl: drawing.url,
        measurements: [],
        visible: true,
        opacity: index === 0 ? 1 : 0.7
      }));
      setLayers(newLayers);
      setActiveLayer(newLayers[0]?.id || '');
    }
  }, [drawings]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw all visible layers
    layers.forEach((layer) => {
      if (!layer.visible) return;
      
      const img = new Image();
      img.onload = () => {
        ctx.globalAlpha = layer.opacity;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
        
        // Draw measurements for this layer
        layer.measurements.forEach((measurement) => {
          if (measurement.points && measurement.points.length > 0) {
            ctx.strokeStyle = measurement.color || '#3B82F6';
            ctx.fillStyle = (measurement.color || '#3B82F6') + '40';
            ctx.lineWidth = 2;
            
            ctx.beginPath();
            ctx.moveTo(measurement.points[0].x, measurement.points[0].y);
            for (let i = 1; i < measurement.points.length; i++) {
              ctx.lineTo(measurement.points[i].x, measurement.points[i].y);
            }
            if (measurement.type === 'area' && measurement.points.length > 2) {
              ctx.closePath();
              ctx.fill();
            }
            ctx.stroke();
          }
        });
        
        setImageLoaded(prev => ({ ...prev, [layer.id]: true }));
      };
      img.src = layer.imageUrl;
    });

    // Draw current drawing
    if (isDrawing && currentPoints.length > 0) {
      ctx.strokeStyle = '#FF6B6B';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
      for (let i = 1; i < currentPoints.length; i++) {
        ctx.lineTo(currentPoints[i].x, currentPoints[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  useEffect(() => {
    drawCanvas();
  }, [layers, currentPoints, isDrawing]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!activeLayer || !pixelsPerMm || pixelsPerMm <= 0) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const point = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
    
    if (!isDrawing) {
      setIsDrawing(true);
      setCurrentPoints([point]);
    } else {
      setCurrentPoints(prev => [...prev, point]);
    }
  };

  const handleCanvasDoubleClick = () => {
    if (!isDrawing || currentPoints.length < 3 || !activeLayer) return;
    
    const area = calculatePolygonArea(currentPoints, pixelsPerMm);
    const activeLayerData = layers.find(l => l.id === activeLayer);
    
    const measurement = {
      id: `area-${Date.now()}`,
      points: currentPoints,
      type: 'area' as const,
      value: area,
      unit: 'm²',
      label: `Area ${(activeLayerData?.measurements.length || 0) + 1}`,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      layerId: activeLayer,
      visible: true
    };
    
    onMeasurementAdded(measurement);
    setLayers(prev => prev.map(layer => 
      layer.id === activeLayer 
        ? { ...layer, measurements: [...layer.measurements, measurement] }
        : layer
    ));
    
    setIsDrawing(false);
    setCurrentPoints([]);
    
    toast({
      title: 'Area Measured',
      description: `${area.toFixed(2)} m² added to ${activeLayerData?.name}`
    });
  };

  const calculatePolygonArea = (points: {x: number, y: number}[], pxPerMm: number): number => {
    if (points.length < 3 || !pxPerMm || pxPerMm <= 0) return 0;
    
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      area += points[i].x * points[j].y;
      area -= points[j].x * points[i].y;
    }
    area = Math.abs(area) / 2;
    
    const areaInMm2 = area / (pxPerMm * pxPerMm);
    return areaInMm2 / 1000000;
  };

  const toggleLayerVisibility = (layerId: string) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, visible: !layer.visible }
        : layer
    ));
  };

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Layers className="w-5 h-5" />
            Drawing Layers ({layers.length})
          </h3>
          <Button
            size="sm"
            onClick={() => setIsDrawing(!isDrawing)}
            variant={isDrawing ? 'default' : 'outline'}
            disabled={!activeLayer || !pixelsPerMm || pixelsPerMm <= 0}
          >
            <Plus className="w-4 h-4 mr-2" />
            {isDrawing ? 'Drawing...' : 'Draw Area'}
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {layers.map((layer) => (
            <div
              key={layer.id}
              className={`p-3 border rounded-lg cursor-pointer transition-all ${
                activeLayer === layer.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setActiveLayer(layer.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant={activeLayer === layer.id ? 'default' : 'secondary'}>
                    {layer.name}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    {layer.measurements.length} areas
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLayerVisibility(layer.id);
                  }}
                >
                  {layer.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={canvasSize.width}
            height={canvasSize.height}
            className="border border-gray-300 rounded-lg cursor-crosshair w-full"
            onClick={handleCanvasClick}
            onDoubleClick={handleCanvasDoubleClick}
          />
          
          {isDrawing && (
            <div className="absolute top-2 left-2 bg-blue-500 text-white px-3 py-1 rounded-full text-sm">
              Click to add points • {currentPoints.length} points • Double-click to finish
            </div>
          )}
          
          {(!pixelsPerMm || pixelsPerMm <= 0) && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-lg">
              <div className="text-center p-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  Scale Calibration Required
                </h3>
                <p className="text-gray-600">
                  Please calibrate the scale above to enable area measurements
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default MultiDrawingCanvas;