import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { Subject, takeUntil } from 'rxjs';
import { MeasurementService, Measurement, AreaMeasurement } from '../../services/measurement.service';
import { MeasurementCalculations } from '../../utils/measurement-calculations';

@Component({
  selector: 'app-angular-measurements-panel',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatDividerModule,
    MatExpansionModule
  ],
  template: `
    <mat-card class="measurements-panel">
      <mat-card-header>
        <mat-card-title>
          <mat-icon>straighten</mat-icon>
          Measurements
        </mat-card-title>
        <mat-card-subtitle>
          {{ getTotalMeasurements() }} measurements
        </mat-card-subtitle>
      </mat-card-header>

      <mat-card-content>
        <!-- Scale Information -->
        <mat-expansion-panel class="scale-panel">
          <mat-expansion-panel-header>
            <mat-panel-title>
              <mat-icon>tune</mat-icon>
              Scale & Calibration
            </mat-panel-title>
          </mat-expansion-panel-header>
          
          <div class="scale-info">
            <div class="scale-item">
              <span class="label">Status:</span>
              <mat-chip [color]="isCalibrated ? 'primary' : 'warn'" selected>
                {{ isCalibrated ? 'Calibrated' : 'Not Calibrated' }}
              </mat-chip>
            </div>
            
            <div class="scale-item" *ngIf="isCalibrated">
              <span class="label">Scale:</span>
              <span class="value">{{ pixelsPerMm.toFixed(2) }} px/mm</span>
            </div>
            
            <div class="scale-item" *ngIf="currentScale">
              <span class="label">Current Scale:</span>
              <span class="value">{{ currentScale }}</span>
            </div>
          </div>
        </mat-expansion-panel>

        <mat-divider></mat-divider>

        <!-- Length Measurements -->
        <mat-expansion-panel class="measurements-section" [expanded]="true">
          <mat-expansion-panel-header>
            <mat-panel-title>
              <mat-icon>straighten</mat-icon>
              Length Measurements ({{ lengthMeasurements.length }})
            </mat-panel-title>
          </mat-expansion-panel-header>
          
          <mat-list *ngIf="lengthMeasurements.length > 0; else noLengthMeasurements">
            <mat-list-item *ngFor="let measurement of lengthMeasurements; let i = index">
              <mat-icon matListItemIcon [style.color]="measurement.color">straighten</mat-icon>
              <div matListItemTitle>{{ measurement.customName || 'Length ' + (i + 1) }}</div>
              <div matListItemLine>
                {{ formatMeasurement(measurement.value, measurement.unit) }}
              </div>
              <button mat-icon-button (click)="selectMeasurement(measurement)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteMeasurement(measurement.id)">
                <mat-icon>delete</mat-icon>
              </button>
            </mat-list-item>
          </mat-list>
          
          <ng-template #noLengthMeasurements>
            <div class="no-measurements">
              <mat-icon>straighten</mat-icon>
              <p>No length measurements yet</p>
            </div>
          </ng-template>
        </mat-expansion-panel>

        <!-- Area Measurements -->
        <mat-expansion-panel class="measurements-section">
          <mat-expansion-panel-header>
            <mat-panel-title>
              <mat-icon>crop_free</mat-icon>
              Area Measurements ({{ areaMeasurements.length }})
            </mat-panel-title>
          </mat-expansion-panel-header>
          
          <mat-list *ngIf="areaMeasurements.length > 0; else noAreaMeasurements">
            <mat-list-item *ngFor="let measurement of areaMeasurements; let i = index">
              <mat-icon matListItemIcon color="primary">crop_free</mat-icon>
              <div matListItemTitle>Area {{ i + 1 }}</div>
              <div matListItemLine>
                {{ formatMeasurement(measurement.area, 'mm²') }}
              </div>
              <div matListItemLine *ngIf="measurement.width && measurement.length">
                {{ measurement.width.toFixed(2) }} × {{ measurement.length.toFixed(2) }} mm
              </div>
              <button mat-icon-button (click)="editAreaMeasurement(measurement)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteAreaMeasurement(measurement.id)">
                <mat-icon>delete</mat-icon>
              </button>
            </mat-list-item>
          </mat-list>
          
          <ng-template #noAreaMeasurements>
            <div class="no-measurements">
              <mat-icon>crop_free</mat-icon>
              <p>No area measurements yet</p>
            </div>
          </ng-template>
        </mat-expansion-panel>

        <!-- Summary -->
        <mat-expansion-panel class="summary-section" *ngIf="getTotalMeasurements() > 0">
          <mat-expansion-panel-header>
            <mat-panel-title>
              <mat-icon>assessment</mat-icon>
              Summary
            </mat-panel-title>
          </mat-expansion-panel-header>
          
          <div class="summary-content">
            <div class="summary-item">
              <span class="label">Total Length:</span>
              <span class="value">{{ getTotalLength() }}</span>
            </div>
            
            <div class="summary-item">
              <span class="label">Total Area:</span>
              <span class="value">{{ getTotalArea() }}</span>
            </div>
            
            <div class="summary-item">
              <span class="label">Measurements:</span>
              <span class="value">{{ getTotalMeasurements() }}</span>
            </div>
          </div>
        </mat-expansion-panel>
      </mat-card-content>

      <mat-card-actions *ngIf="getTotalMeasurements() > 0">
        <button mat-button (click)="exportMeasurements()">
          <mat-icon>download</mat-icon>
          Export
        </button>
        <button mat-button color="warn" (click)="clearAllMeasurements()">
          <mat-icon>clear_all</mat-icon>
          Clear All
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .measurements-panel {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
    .scale-panel, .measurements-section, .summary-section {
      margin-bottom: 8px;
    }
    
    .scale-info {
      padding: 16px 0;
    }
    
    .scale-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    
    .scale-item .label {
      font-weight: 500;
      color: #666;
    }
    
    .scale-item .value {
      font-family: monospace;
      font-weight: bold;
    }
    
    .no-measurements {
      text-align: center;
      padding: 32px 16px;
      color: #666;
    }
    
    .no-measurements mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
      opacity: 0.5;
    }
    
    .summary-content {
      padding: 16px 0;
    }
    
    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #eee;
    }
    
    .summary-item:last-child {
      border-bottom: none;
    }
    
    .summary-item .label {
      font-weight: 500;
      color: #666;
    }
    
    .summary-item .value {
      font-weight: bold;
      color: #333;
    }
    
    mat-list-item {
      border-bottom: 1px solid #f0f0f0;
    }
    
    mat-list-item:last-child {
      border-bottom: none;
    }
  `]
})
export class AngularMeasurementsPanelComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  lengthMeasurements: Measurement[] = [];
  areaMeasurements: AreaMeasurement[] = [];
  isCalibrated = false;
  pixelsPerMm = 1;
  currentScale: string | null = null;
  selectedArea: Measurement | null = null;

  constructor(private measurementService: MeasurementService) {}

  ngOnInit(): void {
    this.measurementService.areaMeasurements$
      .pipe(takeUntil(this.destroy$))
      .subscribe(measurements => this.areaMeasurements = measurements);

    this.measurementService.isCalibrated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(calibrated => this.isCalibrated = calibrated);

    this.measurementService.pixelsPerMm$
      .pipe(takeUntil(this.destroy$))
      .subscribe(ppm => this.pixelsPerMm = ppm);

    this.measurementService.currentScale$
      .pipe(takeUntil(this.destroy$))
      .subscribe(scale => this.currentScale = scale);

    this.measurementService.selectedArea$
      .pipe(takeUntil(this.destroy$))
      .subscribe(area => this.selectedArea = area);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getTotalMeasurements(): number {
    return this.lengthMeasurements.length + this.areaMeasurements.length;
  }

  getTotalLength(): string {
    const total = this.lengthMeasurements.reduce((sum, m) => sum + m.value, 0);
    return this.formatMeasurement(total, 'mm');
  }

  getTotalArea(): string {
    const total = this.areaMeasurements.reduce((sum, m) => sum + m.area, 0);
    return this.formatMeasurement(total, 'mm²');
  }

  formatMeasurement(value: number, unit: string): string {
    return MeasurementCalculations.formatMeasurement(value, unit);
  }

  selectMeasurement(measurement: Measurement): void {
    this.measurementService.setSelectedArea(measurement);
  }

  deleteMeasurement(id: string): void {
    // This would typically remove from a measurements array
    console.log('Delete measurement:', id);
  }

  editAreaMeasurement(measurement: AreaMeasurement): void {
    // This would open an edit dialog
    console.log('Edit area measurement:', measurement);
  }

  deleteAreaMeasurement(id: string): void {
    const updatedMeasurements = this.areaMeasurements.filter(m => m.id !== id);
    this.measurementService.setAreaMeasurements(updatedMeasurements);
  }

  exportMeasurements(): void {
    const data = {
      lengthMeasurements: this.lengthMeasurements,
      areaMeasurements: this.areaMeasurements,
      calibration: {
        isCalibrated: this.isCalibrated,
        pixelsPerMm: this.pixelsPerMm,
        currentScale: this.currentScale
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `measurements-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  clearAllMeasurements(): void {
    this.measurementService.setAreaMeasurements([]);
    this.measurementService.setSelectedArea(null);
  }
}