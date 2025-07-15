import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Wand2, Edit3, Check, X } from 'lucide-react';

interface SmartLabel {
  id: string;
  originalLabel: string;
  suggestedLabel: string;
  confidence: number;
  category: string;
  detectedElements: string[];
}

interface SmartAreaLabelerProps {
  measurements: any[];
  onLabelsUpdated: (labels: { [key: string]: string }) => void;
}

const SmartAreaLabeler: React.FC<SmartAreaLabelerProps> = ({ measurements, onLabelsUpdated }) => {
  const [smartLabels, setSmartLabels] = useState<SmartLabel[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const detectAreaType = (measurement: any): SmartLabel => {
    const originalLabel = measurement.label || '';
    const area = measurement.value || 0;
    const aspectRatio = calculateAspectRatio(measurement.points);
    
    let suggestedLabel = originalLabel;
    let confidence = 0.5;
    let category = 'General';
    let detectedElements: string[] = [];
    
    // Analyze area size and shape
    if (area > 15 && area < 50) {
      if (aspectRatio > 0.8 && aspectRatio < 1.2) {
        suggestedLabel = 'Bathroom';
        confidence = 0.8;
        category = 'Room';
        detectedElements = ['Plumbing', 'Tiles', 'Fixtures'];
      } else if (aspectRatio > 1.5) {
        suggestedLabel = 'Kitchen';
        confidence = 0.7;
        category = 'Room';
        detectedElements = ['Cabinetry', 'Appliances', 'Countertops'];
      }
    } else if (area > 50) {
      suggestedLabel = 'Living Room';
      confidence = 0.6;
      category = 'Room';
      detectedElements = ['Flooring', 'Walls', 'Ceiling'];
    } else if (area < 5) {
      if (aspectRatio > 2) {
        suggestedLabel = 'Wall Section';
        confidence = 0.9;
        category = 'Structural';
        detectedElements = ['Framing', 'Insulation', 'Drywall'];
      } else {
        suggestedLabel = 'Window/Door Opening';
        confidence = 0.8;
        category = 'Opening';
        detectedElements = ['Frame', 'Hardware', 'Trim'];
      }
    }
    
    // Check for keywords in original label
    const lowerLabel = originalLabel.toLowerCase();
    if (lowerLabel.includes('kitchen')) {
      suggestedLabel = 'Kitchen';
      confidence = 0.95;
      category = 'Room';
      detectedElements = ['Cabinetry', 'Appliances', 'Plumbing'];
    } else if (lowerLabel.includes('bath')) {
      suggestedLabel = 'Bathroom';
      confidence = 0.95;
      category = 'Room';
      detectedElements = ['Plumbing', 'Tiles', 'Ventilation'];
    } else if (lowerLabel.includes('wall')) {
      suggestedLabel = 'Wall';
      confidence = 0.9;
      category = 'Structural';
      detectedElements = ['Framing', 'Insulation', 'Drywall'];
    }
    
    return {
      id: measurement.id,
      originalLabel,
      suggestedLabel,
      confidence,
      category,
      detectedElements
    };
  };
  
  const calculateAspectRatio = (points: any[]): number => {
    if (!points || points.length < 3) return 1;
    
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const width = Math.max(...xs) - Math.min(...xs);
    const height = Math.max(...ys) - Math.min(...ys);
    
    return width / height;
  };
  
  const processLabels = async () => {
    setIsProcessing(true);
    
    try {
      const areaMeasurements = measurements.filter(m => m.type === 'area');
      const processed = areaMeasurements.map(detectAreaType);
      setSmartLabels(processed);
      
      // Auto-update labels with high confidence
      const autoUpdates: { [key: string]: string } = {};
      processed.forEach(label => {
        if (label.confidence > 0.8) {
          autoUpdates[label.id] = label.suggestedLabel;
        }
      });
      
      if (Object.keys(autoUpdates).length > 0) {
        onLabelsUpdated(autoUpdates);
      }
    } catch (error) {
      console.error('Label processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleEdit = (id: string, currentLabel: string) => {
    setEditingId(id);
    setEditValue(currentLabel);
  };
  
  const handleSave = (id: string) => {
    onLabelsUpdated({ [id]: editValue });
    setEditingId(null);
    setEditValue('');
  };
  
  const handleCancel = () => {
    setEditingId(null);
    setEditValue('');
  };
  
  const handleAcceptSuggestion = (id: string, suggestedLabel: string) => {
    onLabelsUpdated({ [id]: suggestedLabel });
  };
  
  useEffect(() => {
    if (measurements.length > 0) {
      processLabels();
    }
  }, [measurements]);
  
  const areaCount = measurements.filter(m => m.type === 'area').length;
  
  if (areaCount === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-gray-500">
          <Wand2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>Draw areas to get smart labeling suggestions</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="h-5 w-5" />
          Smart Area Labels
        </CardTitle>
        <Button 
          onClick={processLabels} 
          disabled={isProcessing}
          size="sm"
          className="w-fit"
        >
          {isProcessing ? 'Processing...' : 'Refresh Labels'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {smartLabels.map((label) => {
          const isEditing = editingId === label.id;
          
          return (
            <div key={label.id} className="border rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                {isEditing ? (
                  <div className="flex items-center gap-2 flex-1">
                    <Input 
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="flex-1"
                      size="sm"
                    />
                    <Button size="sm" onClick={() => handleSave(label.id)}>
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{label.originalLabel || 'Unlabeled'}</span>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleEdit(label.id, label.originalLabel)}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Badge variant="outline">{label.category}</Badge>
                  </>
                )}
              </div>
              
              {!isEditing && label.suggestedLabel !== label.originalLabel && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-blue-600">Suggested: {label.suggestedLabel}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {Math.round(label.confidence * 100)}%
                      </Badge>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleAcceptSuggestion(label.id, label.suggestedLabel)}
                      >
                        Accept
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1">
                    {label.detectedElements.map((element, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {element}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default SmartAreaLabeler;