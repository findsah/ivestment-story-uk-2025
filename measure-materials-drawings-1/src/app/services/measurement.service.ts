import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Measurement {
  id: string;
  type: 'line' | 'area';
  points: { x: number; y: number }[];
  length?: number;
  area?: number;
  label: string;
  color: string;
}

export interface MeasurementState {
  measurements: Measurement[];
  scale: number;
  unit: string;
  currentTool: 'line' | 'area' | 'select';
  imageUrl: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class MeasurementService {
  private stateSubject = new BehaviorSubject<MeasurementState>({
    measurements: [],
    scale: 1,
    unit: 'ft',
    currentTool: 'line',
    imageUrl: null
  });

  public state$: Observable<MeasurementState> = this.stateSubject.asObservable();

  get currentState(): MeasurementState {
    return this.stateSubject.value;
  }

  addMeasurement(measurement: Measurement): void {
    const currentState = this.currentState;
    this.stateSubject.next({
      ...currentState,
      measurements: [...currentState.measurements, measurement]
    });
  }

  removeMeasurement(id: string): void {
    const currentState = this.currentState;
    this.stateSubject.next({
      ...currentState,
      measurements: currentState.measurements.filter(m => m.id !== id)
    });
  }

  setScale(scale: number): void {
    const currentState = this.currentState;
    this.stateSubject.next({
      ...currentState,
      scale
    });
  }

  setUnit(unit: string): void {
    const currentState = this.currentState;
    this.stateSubject.next({
      ...currentState,
      unit
    });
  }

  setCurrentTool(tool: 'line' | 'area' | 'select'): void {
    const currentState = this.currentState;
    this.stateSubject.next({
      ...currentState,
      currentTool: tool
    });
  }

  setImageUrl(imageUrl: string | null): void {
    const currentState = this.currentState;
    this.stateSubject.next({
      ...currentState,
      imageUrl
    });
  }

  clearMeasurements(): void {
    const currentState = this.currentState;
    this.stateSubject.next({
      ...currentState,
      measurements: []
    });
  }
}