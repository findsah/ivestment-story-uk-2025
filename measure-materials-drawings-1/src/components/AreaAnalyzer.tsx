import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, Layers, Calculator } from 'lucide-react';

interface AreaFeature {
  type: string;
  confidence: number;
  description: string;
}

interface AnalyzedArea {
  id: string;
  label: string;
  features: AreaFeature[];
  category: string;
  suggestedTasks: string[];
}

interface AreaAnalyzerProps {
  measurements: any[];
  onAreaAnalyzed: (areas: AnalyzedArea[]) => void;
}

const AreaAnalyzer: React.FC<AreaAnalyzerProps> = ({ measurements, onAreaAnalyzed }) => {
  const [analyzedAreas, setAnalyzedAreas] = useState<AnalyzedArea[]>([]);

  const analyzeAreaFeatures = (measurement: any): AreaFeature[] => {
    const features: AreaFeature[] = [];
    const label = measurement.label?.toLowerCase() || '';
    
    // Analyze based on area size and label
    if (measurement.type === 'area') {
      const area = measurement.value;
      
      if (label.includes('kitchen')) {
        features.push(
          { type: 'Cabinetry', confidence: 0.9, description: 'Kitchen cabinets and countertops' },
          { type: 'Appliances', confidence: 0.8, description: 'Kitchen appliances installation' },
          { type: 'Plumbing', confidence: 0.7, description: 'Kitchen plumbing fixtures' }
        );
      } else if (label.includes('bathroom')) {
        features.push(
          { type: 'Plumbing', confidence: 0.95, description: 'Bathroom fixtures and plumbing' },
          { type: 'Tiling', confidence: 0.9, description: 'Bathroom wall and floor tiles' },
          { type: 'Ventilation', confidence: 0.7, description: 'Bathroom ventilation system' }
        );
      } else if (label.includes('wall')) {
        features.push(
          { type: 'Framing', confidence: 0.8, description: 'Wall framing and studs' },
          { type: 'Insulation', confidence: 0.75, description: 'Wall insulation material' },
          { type: 'Drywall', confidence: 0.85, description: 'Drywall installation and finishing' }
        );
      } else {
        // General area analysis
        if (area > 20) {
          features.push({ type: 'Flooring', confidence: 0.8, description: 'Floor covering material' });
        }
        if (area > 10) {
          features.push({ type: 'Paint', confidence: 0.7, description: 'Wall and ceiling paint' });
        }
      }
    }
    
    return features;
  };

  const categorizeArea = (measurement: any): string => {
    const label = measurement.label?.toLowerCase() || '';
    
    if (label.includes('kitchen')) return 'Kitchen';
    if (label.includes('bathroom') || label.includes('bath')) return 'Bathroom';
    if (label.includes('bedroom')) return 'Bedroom';
    if (label.includes('living') || label.includes('room')) return 'Living Space';
    if (label.includes('wall')) return 'Structural';
    if (label.includes('window')) return 'Opening';
    if (label.includes('door')) return 'Opening';
    
    return 'General';
  };

  const getSuggestedTasks = (features: AreaFeature[], category: string): string[] => {
    const taskMap: { [key: string]: string[] } = {
      'Kitchen': ['Cabinet Installation', 'Countertop Installation', 'Appliance Installation', 'Kitchen Plumbing'],
      'Bathroom': ['Bathroom Plumbing', 'Tile Installation', 'Fixture Installation', 'Ventilation'],
      'Structural': ['Framing', 'Insulation', 'Drywall', 'Steel Beams'],
      'Opening': ['Window Installation', 'Door Installation', 'Trim Work'],
      'General': ['Flooring', 'Painting', 'Electrical']
    };
    
    return taskMap[category] || taskMap['General'];
  };

  React.useEffect(() => {
    if (measurements.length > 0) {
      const analyzed = measurements
        .filter(m => m.type === 'area')
        .map(measurement => {
          const features = analyzeAreaFeatures(measurement);
          const category = categorizeArea(measurement);
          const suggestedTasks = getSuggestedTasks(features, category);
          
          return {
            id: measurement.id,
            label: measurement.label,
            features,
            category,
            suggestedTasks
          };
        });
      
      setAnalyzedAreas(analyzed);
      onAreaAnalyzed(analyzed);
    }
  }, [measurements, onAreaAnalyzed]);

  if (analyzedAreas.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-gray-500">
          <Layers className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>Draw areas on the canvas to analyze construction elements</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="h-5 w-5" />
          Area Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {analyzedAreas.map((area) => (
          <div key={area.id} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium">{area.label}</h4>
              <Badge variant="outline">{area.category}</Badge>
            </div>
            
            <div className="space-y-2">
              <h5 className="text-sm font-medium text-gray-700">Detected Features:</h5>
              <div className="flex flex-wrap gap-2">
                {area.features.map((feature, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {feature.type} ({Math.round(feature.confidence * 100)}%)
                  </Badge>
                ))}
              </div>
            </div>
            
            <div className="mt-3">
              <h5 className="text-sm font-medium text-gray-700 mb-2">Suggested Tasks:</h5>
              <div className="flex flex-wrap gap-1">
                {area.suggestedTasks.map((task, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {task}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default AreaAnalyzer;