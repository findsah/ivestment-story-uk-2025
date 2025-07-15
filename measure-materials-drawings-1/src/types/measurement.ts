export interface Point {
  x: number;
  y: number;
}

export interface Measurement {
  id: string;
  points: Point[];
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
  pixelsPerMm?: number;
}

export interface DetectedArea {
  id: string;
  points: Point[];
  boundingBox: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  area: number;
}

export const MEASUREMENT_COLORS = [
  { fill: 'rgba(59, 130, 246, 0.25)', stroke: '#3b82f6', name: 'Blue' },
  { fill: 'rgba(16, 185, 129, 0.25)', stroke: '#10b981', name: 'Green' },
  { fill: 'rgba(245, 158, 11, 0.25)', stroke: '#f59e0b', name: 'Amber' },
  { fill: 'rgba(139, 92, 246, 0.25)', stroke: '#8b5cf6', name: 'Purple' },
  { fill: 'rgba(236, 72, 153, 0.25)', stroke: '#ec4899', name: 'Pink' },
  { fill: 'rgba(20, 184, 166, 0.25)', stroke: '#14b8a6', name: 'Teal' },
  { fill: 'rgba(251, 146, 60, 0.25)', stroke: '#fb923c', name: 'Orange' },
  { fill: 'rgba(168, 85, 247, 0.25)', stroke: '#a855f7', name: 'Violet' }
];