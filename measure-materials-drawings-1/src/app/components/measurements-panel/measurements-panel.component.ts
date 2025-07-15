import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MeasurementService, Measurement } from '../../services/measurement.service';
import { MeasurementCalculations } from '../../utils/measurement-calculations';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-measurements-panel',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatDividerModule
  ],
  template: `
    <mat-card class="measurements-panel">
      <mat-card-header>
        <mat-card-title>
          <mat-icon>straighten</mat-icon>
          Measurements
        </mat-card-title>
        <mat-card-subtitle>
          {{ measurements.length }} measurement(s)
        </mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <div class="scale-info" *ngIf="scale !== 1">
          <mat-chip-set>
            <mat-chip>Scale: 1:{{ scale }}</mat-chip>
            <mat-chip>Unit: {{ unit }}</mat-chip>
          </mat-chip-set>
        </div>
        
        <mat-divider *ngIf="scale !== 1"></mat-divider>
        
        <div *ngIf="measurements.length === 0" class="no-measurements">
          <mat-icon>info</mat-icon>
          <p>No measurements yet. Start drawing on the canvas.</p>
        </div>
        
        <mat-list *ngIf="measurements.length > 0">
          <mat-list-item *ngFor="let measurement of measurements; trackBy: trackByMeasurement">
            <div class="measurement-item">
              <div class="measurement-header">
                <div class="color-indicator" [style.background-color]="measurement.color"></div>
                <span class="measurement-label">{{ measurement.label }}</span>
                <button mat-icon-button 
                        color="warn" 
                        (click)="removeMeasurement(measurement.id)"
                        class="delete-btn">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
              
              <div class="measurement-details">
                <div *ngIf="measurement.type === 'line'" class="measurement-value">
                  <mat-icon>straighten</mat-icon>
                  <span>Length: {{ formatMeasurement(measurement.length || 0) }}</span>
                </div>
                
                <div *ngIf="measurement.type === 'area'" class="measurement-value">
                  <mat-icon>crop_free</mat-icon>
                  <span>Area: {{ formatAreaMeasurement(measurement.area || 0) }}</span>
                </div>
                
                <div class="measurement-meta">
                  <small>{{ measurement.points.length }} point(s)</small>
                </div>
              </div>
            </div>
            <mat-divider></mat-divider>
          </mat-list-item>
        </mat-list>
        
        <div *ngIf="measurements.length > 0" class="summary">
          <mat-divider></mat-divider>
          <div class="summary-content">
            <h4>Summary</h4>
            <div class="summary-stats">
              <div class="stat">
                <span class="stat-label">Total Lines:</span>
                <span class="stat-value">{{ getLineCount() }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Total Areas:</span>
                <span class="stat-value">{{ getAreaCount() }}</span>
              </div>
              <div class="stat" *ngIf="getTotalLength() > 0">
                <span class="stat-label">Total Length:</span>
                <span class="stat-value">{{ formatMeasurement(getTotalLength()) }}</span>
              </div>
              <div class="stat" *ngIf="getTotalArea() > 0">
                <span class="stat-label">Total Area:</span>
                <span class="stat-value">{{ formatAreaMeasurement(getTotalArea()) }}</span>
              </div>
            </div>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .measurements-panel {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
    .scale-info {
      margin-bottom: 16px;
    }
    
    .no-measurements {
      text-align: center;
      padding: 40px 20px;
      color: #666;
    }
    
    .no-measurements mat-icon {
      font-size: 48px;
      margin-bottom: 16px;
      color: #ccc;
    }
    
    .measurement-item {
      width: 100%;
      padding: 8px 0;
    }
    
    .measurement-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    
    .color-indicator {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    
    .measurement-label {
      font-weight: 500;
      flex: 1;
    }
    
    .delete-btn {
      width: 32px;
      height: 32px;
    }
    
    .measurement-details {
      margin-left: 24px;
    }
    
    .measurement-value {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }
    
    .measurement-value mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    
    .measurement-meta {
      color: #666;
    }
    
    .summary {
      margin-top: 16px;
    }
    
    .summary-content {
      padding: 16px 0;
    }
    
    .summary-stats {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .stat-label {
      color: #666;
    }
    
    .stat-value {
      font-weight: 500;
    }
  `]
})
export class MeasurementsPanelComponent implements OnInit, OnDestroy {
  measurements: Measurement[] = [];
  scale: number = 1;
  unit: string = 'ft';
  
  private subscription = new Subscription();
  
  constructor(private measurementService: MeasurementService) {}
  
  ngOnInit(): void {
    this.subscription.add(
      this.measurementService.state$.subscribe(state => {
        this.measurements = state.measurements;
        this.scale = state.scale;
        this.unit = state.unit;
      })
    );
  }
  
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
  
  trackByMeasurement(index: number, measurement: Measurement): string {
    return measurement.id;
  }
  
  removeMeasurement(id: string): void {
    this.measurementService.removeMeasurement(id);
  }
  
  formatMeasurement(pixelValue: number): string {
    const realValue = MeasurementCalculations.convertPixelsToRealUnits(pixelValue, this.scale);
    return MeasurementCalculations.formatMeasurement(realValue, this.unit);
  }
  
  formatAreaMeasurement(pixelArea: number): string {
    const realArea = MeasurementCalculations.convertPixelsToRealUnits(pixelArea, this.scale * this.scale);
    return MeasurementCalculations.formatMeasurement(realArea, this.unit + '²');
  }
  
  getLineCount(): number {
    return this.measurements.filter(m => m.type === 'line').length;
  }
  
  getAreaCount(): number {
    return this.measurements.filter(m => m.type === 'area').length;
  }
  
  getTotalLength(): number {
    return this.measurements
      .filter(m => m.type === 'line')
      .reduce((total, m) => total + (m.length || 0), 0);
  }
  
  getTotalArea(): number {
    return this.measurements
      .filter(m => m.type === 'area')
      .reduce((total, m) => total + (m.area || 0), 0);
  }
}