import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Ruler, Square, Loader2 } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import AreaMeasurementBox from './AreaMeasurementBox';

interface Measurement {
  id: string;
  points: { x: number; y: number; }[];
  type: 'length' | 'area';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
  walls?: number;
  width?: number;
  length?: number;
  taskType?: string;
  customName?: string;
}

interface MeasurementsPanelProps {
  measurements: Measurement[];
  selectedMeasurement: Measurement | null;
  onMeasurementSelect: (measurement: Measurement | null) => void;
  onMeasurementUpdate: (id: string, updates: Partial<Measurement>) => void;
}

interface ApiTask {
  id: string;
  name: string;
  description?: string;
}

const AREA_COLORS = [
  { name: 'Blue', value: '#3B82F6', bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
  { name: 'Green', value: '#10B981', bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
  { name: 'Amber', value: '#F59E0B', bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-200' },
  { name: 'Purple', value: '#8B5CF6', bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' },
  { name: 'Red', value: '#EF4444', bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
  { name: 'Pink', value: '#EC4899', bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-200' }
];

const MeasurementsPanel: React.FC<MeasurementsPanelProps> = ({ 
  measurements, 
  selectedMeasurement, 
  onMeasurementSelect,
  onMeasurementUpdate
}) => {
  const { pixelsPerMm, areaMeasurements, updateAreaMeasurement } = useAppContext();
  const [apiTasks, setApiTasks] = useState<ApiTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const defaultTasks: ApiTask[] = [
    { id: 'wall', name: 'Wall Tasks' },
    { id: 'floor', name: 'Floor Tasks' },
    { id: 'ceiling', name: 'Ceiling Tasks' },
    { id: 'electrical', name: 'Electrical Tasks' },
    { id: 'plumbing', name: 'Plumbing Tasks' }
  ];

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch('https://api.suddeco.com/syed/tasks/', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error('API response not ok');
        }
        
        const data = await response.json();
        
        let tasks: ApiTask[] = [];
        if (Array.isArray(data)) {
          tasks = data.map((item: any) => {
            try {
              return {
                id: String(item?.id || item?.name?.toLowerCase().replace(/\s+/g, '_') || Math.random()),
                name: String(item?.name || item?.title || 'Unnamed Task'),
                description: String(item?.description || item?.desc || '')
              };
            } catch {
              return {
                id: String(Math.random()),
                name: 'Unnamed Task',
                description: ''
              };
            }
          });
        } else if (data?.tasks && Array.isArray(data.tasks)) {
          tasks = data.tasks;
        } else if (data?.data && Array.isArray(data.data)) {
          tasks = data.data;
        }
        
        if (tasks.length > 0) {
          setApiTasks(tasks);
        } else {
          setError('Using default tasks - API returned no data');
          setApiTasks(defaultTasks);
        }
        
      } catch (err) {
        console.warn('API fetch failed:', err);
        setError('Using default tasks - API unavailable');
        setApiTasks(defaultTasks);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const formatValue = (value: number | undefined, unit: string | undefined): string => {
    try {
      const safeValue = (typeof value === 'number' && !isNaN(value)) ? value : 0;
      const safeUnit = (typeof unit === 'string' && unit.length > 0) ? unit : 'm';
      return safeValue.toFixed(2) + ' ' + safeUnit;
    } catch {
      return '0.00 m';
    }
  };

  const getColorStyle = (colorName: string | undefined) => {
    try {
      const safeName = (typeof colorName === 'string' && colorName.length > 0) ? colorName : 'Blue';
      const color = AREA_COLORS.find(c => c.name === safeName);
      return color ? `${color.bg} ${color.text} ${color.border}` : 'bg-gray-100 text-gray-800 border-gray-200';
    } catch {
      return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getColorIndicator = (colorName: string | undefined) => {
    try {
      const safeName = (typeof colorName === 'string' && colorName.length > 0) ? colorName : 'Blue';
      const color = AREA_COLORS.find(c => c.name === safeName);
      return color ? color.value : '#6B7280';
    } catch {
      return '#6B7280';
    }
  };

  const safeMeasurements = Array.isArray(measurements) ? 
    measurements.filter(m => m && typeof m === 'object' && m.id && typeof m.id === 'string') : [];

  if (safeMeasurements.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ruler className="h-5 w-5" />
            Measurements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-4">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Square className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500">
              Draw measurements on the canvas to view details
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ruler className="h-5 w-5" />
          Measurements ({safeMeasurements.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-700">
            {String(error)}
          </div>
        )}
        
        {safeMeasurements.map((measurement) => {
          const displayName = measurement.customName || measurement.label || 'Unnamed';
          const isSelected = selectedMeasurement?.id === measurement.id;
          
          return (
            <div
              key={measurement.id}
              className={`p-4 border-2 rounded-lg transition-all cursor-pointer ${
                isSelected
                  ? 'border-red-500 bg-red-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
              onClick={() => {
                try {
                  if (typeof onMeasurementSelect === 'function') {
                    onMeasurementSelect(isSelected ? null : measurement);
                  }
                } catch (error) {
                  console.error('Error selecting measurement:', error);
                }
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {measurement.type === 'length' ? (
                    <Ruler className="h-4 w-4 text-blue-600" />
                  ) : (
                    <Square className="h-4 w-4 text-green-600" />
                  )}
                  <span className="font-semibold text-sm">{String(displayName)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div 
                    className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: getColorIndicator(measurement.color) }}
                  />
                  <Badge className={getColorStyle(measurement.color)}>
                    {measurement.color || 'Blue'}
                  </Badge>
                </div>
              </div>
              
              <div className="text-xl font-bold text-gray-900 mb-3">
                {formatValue(measurement.value, measurement.unit)}
              </div>

              <div className="space-y-2 mb-3">
                <Input
                  placeholder="Custom name (optional)"
                  value={measurement.customName || ''}
                  onChange={(e) => {
                    try {
                      e.stopPropagation();
                      if (typeof onMeasurementUpdate === 'function') {
                        onMeasurementUpdate(measurement.id, { customName: String(e.target.value || '') });
                      }
                    } catch (error) {
                      console.error('Error updating custom name:', error);
                    }
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm"
                />
              </div>

              <div className="space-y-2 mb-3">
                {loading ? (
                  <div className="flex items-center gap-2 p-2 border rounded">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-gray-600">Loading tasks...</span>
                  </div>
                ) : (
                  <Select
                    value={measurement.taskType || ''}
                    onValueChange={(value) => {
                      try {
                        if (typeof onMeasurementUpdate === 'function') {
                          onMeasurementUpdate(measurement.id, { taskType: String(value || '') });
                        }
                      } catch (error) {
                        console.error('Error updating task type:', error);
                      }
                    }}
                  >
                    <SelectTrigger 
                      className="text-sm"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <SelectValue placeholder="Select task type" />
                    </SelectTrigger>
                    <SelectContent>
                      {apiTasks.map((task) => (
                        <SelectItem key={task.id} value={task.id}>
                          {task.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {measurement.type === 'area' && (
                <div onClick={(e) => e.stopPropagation()}>
                  <AreaMeasurementBox
                    floorArea={measurement.value || 0}
                    width={measurement.width}
                    length={measurement.length}
                    height={measurement.height || 2.6}
                    onWidthChange={() => {}}
                    onLengthChange={() => {}}
                    onHeightChange={() => {}}
                  />
                </div>
              )}

              {measurement.taskType && (
                <div className="mt-3 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                  Task: {apiTasks.find(t => t.id === measurement.taskType)?.name || measurement.taskType}
                </div>
              )}
              
              {isSelected && (
                <div className="mt-3 text-xs text-red-600 font-medium">
                  ✓ Selected - Click to deselect
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default MeasurementsPanel;