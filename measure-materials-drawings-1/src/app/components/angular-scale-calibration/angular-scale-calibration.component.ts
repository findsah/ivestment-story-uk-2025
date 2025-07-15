import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Subject, takeUntil } from 'rxjs';
import { MeasurementService } from '../../services/measurement.service';
import { MeasurementCalculations } from '../../utils/measurement-calculations';

@Component({
  selector: 'app-angular-scale-calibration',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  template: `
    <mat-card class="calibration-card">
      <mat-card-header>
        <mat-card-title>
          <mat-icon>tune</mat-icon>
          Scale Calibration
        </mat-card-title>
      </mat-card-header>

      <mat-card-content>
        <div class="status-section">
          <mat-chip [color]="isCalibrated ? 'primary' : 'warn'" selected>
            {{ isCalibrated ? 'Calibrated' : 'Not Calibrated' }}
          </mat-chip>
          <span *ngIf="isCalibrated">Scale: {{ pixelsPerMm.toFixed(2) }} px/mm</span>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Scale Option</mat-label>
          <mat-select [(value)]="selectedScaleOption">
            <mat-option value="manual">Manual Scale Input</mat-option>
            <mat-option value="known-distance">Known Distance</mat-option>
            <mat-option value="preset">Preset Scales</mat-option>
          </mat-select>
        </mat-form-field>

        <div *ngIf="selectedScaleOption === 'manual'" class="manual-section">
          <mat-form-field appearance="outline">
            <mat-label>Pixels per mm</mat-label>
            <input matInput type="number" [(ngModel)]="manualPixelsPerMm" step="0.1" min="0.1">
          </mat-form-field>
        </div>

        <div *ngIf="selectedScaleOption === 'known-distance'" class="known-distance-section">
          <mat-form-field appearance="outline">
            <mat-label>Real Distance</mat-label>
            <input matInput type="number" [(ngModel)]="knownDistance" step="0.1">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Unit</mat-label>
            <mat-select [(value)]="knownDistanceUnit">
              <mat-option value="mm">mm</mat-option>
              <mat-option value="cm">cm</mat-option>
              <mat-option value="m">m</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div *ngIf="selectedScaleOption === 'preset'" class="preset-section">
          <div class="preset-buttons">
            <button *ngFor="let preset of presetScales" 
                    mat-stroked-button 
                    (click)="selectPreset(preset)">
              {{ preset.label }}
            </button>
          </div>
        </div>
      </mat-card-content>

      <mat-card-actions>
        <button mat-raised-button color="primary" (click)="applyCalibration()">
          Apply Calibration
        </button>
        <button mat-button (click)="resetCalibration()" *ngIf="isCalibrated">
          Reset
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .calibration-card { max-width: 600px; margin: 0 auto; }
    .status-section { margin-bottom: 16px; display: flex; gap: 16px; align-items: center; }
    .full-width { width: 100%; }
    .manual-section, .known-distance-section, .preset-section { margin-top: 16px; }
    .preset-buttons { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  `]
})
export class AngularScaleCalibrationComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  isCalibrated = false;
  pixelsPerMm = 1;
  selectedScaleOption = 'manual';
  manualPixelsPerMm = 1;
  knownDistance = 100;
  knownDistanceUnit = 'mm';
  selectedPreset = '';

  presetScales = [
    { label: '1:50', value: '1:50', pixelsPerMm: 2.0 },
    { label: '1:100', value: '1:100', pixelsPerMm: 1.0 },
    { label: '1:200', value: '1:200', pixelsPerMm: 0.5 },
    { label: '1:500', value: '1:500', pixelsPerMm: 0.2 }
  ];

  constructor(private measurementService: MeasurementService) {}

  ngOnInit(): void {
    this.measurementService.isCalibrated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(calibrated => this.isCalibrated = calibrated);

    this.measurementService.pixelsPerMm$
      .pipe(takeUntil(this.destroy$))
      .subscribe(ppm => this.pixelsPerMm = ppm);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectPreset(preset: any): void {
    this.selectedPreset = preset.value;
    this.manualPixelsPerMm = preset.pixelsPerMm;
  }

  applyCalibration(): void {
    let newPixelsPerMm = 1;

    switch (this.selectedScaleOption) {
      case 'manual':
        newPixelsPerMm = this.manualPixelsPerMm;
        break;
      case 'known-distance':
        newPixelsPerMm = MeasurementCalculations.calculateScale(100, this.knownDistance, this.knownDistanceUnit);
        break;
      case 'preset':
        const preset = this.presetScales.find(p => p.value === this.selectedPreset);
        newPixelsPerMm = preset ? preset.pixelsPerMm : 1;
        break;
    }

    this.measurementService.setPixelsPerMm(newPixelsPerMm);
    this.measurementService.setIsCalibrated(true);
  }

  resetCalibration(): void {
    this.measurementService.setPixelsPerMm(1);
    this.measurementService.setIsCalibrated(false);
  }
}