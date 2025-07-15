export interface Area {
  id: string;
  name: string;
  type: 'room' | 'wall' | 'door' | 'window';
  dimensions: {
    width: number;
    height: number;
    length?: number;
  };
  coordinates: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  color: string;
  selected: boolean;
  measurements?: {
    area: number;
    perimeter: number;
    volume?: number;
  };
}

export interface DrawingState {
  areas: Area[];
  selectedAreaId: string | null;
  scale: number;
  task: 'measure' | 'materials' | null;
}