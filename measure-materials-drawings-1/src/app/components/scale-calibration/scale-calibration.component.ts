import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MeasurementService } from '../../services/measurement.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-scale-calibration',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <mat-card class="scale-card">
      <mat-card-header>
        <mat-card-title>
          <mat-icon>tune</mat-icon>
          Scale Calibration
        </mat-card-title>
        <mat-card-subtitle>
          Set the measurement scale and units
        </mat-card-subtitle>
      </mat-card-header>
      
      <mat-card-content>
        <div class="calibration-form">
          <mat-form-field appearance="outline">
            <mat-label>Scale (pixels per unit)</mat-label>
            <input matInput 
                   type="number" 
                   [(ngModel)]="scaleValue" 
                   (ngModelChange)="onScaleChange()"
                   min="0.1" 
                   step="0.1">
            <mat-hint>How many pixels represent 1 {{ unit }}?</mat-hint>
          </mat-form-field>
          
          <mat-form-field appearance="outline">
            <mat-label>Unit</mat-label>
            <mat-select [(ngModel)]="unit" (ngModelChange)="onUnitChange()">
              <mat-option value="ft">Feet (ft)</mat-option>
              <mat-option value="m">Meters (m)</mat-option>
              <mat-option value="in">Inches (in)</mat-option>
              <mat-option value="cm">Centimeters (cm)</mat-option>
              <mat-option value="mm">Millimeters (mm)</mat-option>
            </mat-select>
          </mat-form-field>
          
          <div class="scale-info">
            <div class="info-item">
              <mat-icon>info</mat-icon>
              <div class="info-content">
                <strong>Current Scale:</strong>
                <span>1 pixel = {{ (1/scaleValue).toFixed(4) }} {{ unit }}</span>
              </div>
            </div>
            
            <div class="info-item">
              <mat-icon>straighten</mat-icon>
              <div class="info-content">
                <strong>Example:</strong>
                <span>100 pixels = {{ (100/scaleValue).toFixed(2) }} {{ unit }}</span>
              </div>
            </div>
          </div>
          
          <div class="preset-scales">
            <h4>Common Scales</h4>
            <div class="preset-buttons">
              <button mat-stroked-button 
                      *ngFor="let preset of presetScales" 
                      (click)="applyPreset(preset)">
                {{ preset.label }}
              </button>
            </div>
          </div>
          
          <div class="calibration-help">
            <mat-icon>help_outline</mat-icon>
            <div class="help-content">
              <h4>How to Calibrate:</h4>
              <ol>
                <li>Find a known dimension in your drawing</li>
                <li>Measure it in pixels using the line tool</li>
                <li>Enter the scale: pixels ÷ real dimension</li>
                <li>Select the appropriate unit</li>
              </ol>
            </div>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .scale-card {
      max-width: 500px;
      margin: 0 auto;
    }
    
    .calibration-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    
    .scale-info {
      background-color: #f5f5f5;
      padding: 16px;
      border-radius: 8px;
    }
    
    .info-item {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    
    .info-item:last-child {
      margin-bottom: 0;
    }
    
    .info-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .preset-scales h4 {
      margin: 0 0 12px 0;
      color: #666;
    }
    
    .preset-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .calibration-help {
      display: flex;
      gap: 12px;
      padding: 16px;
      background-color: #e3f2fd;
      border-radius: 8px;
    }
    
    .help-content h4 {
      margin: 0 0 8px 0;
      color: #1976d2;
    }
    
    .help-content ol {
      margin: 0;
      padding-left: 16px;
    }
    
    .help-content li {
      margin-bottom: 4px;
    }
  `]
})
export class ScaleCalibrationComponent implements OnInit, OnDestroy {
  scaleValue: number = 10;
  unit: string = 'ft';
  
  presetScales = [
    { label: '1:100', scale: 10, unit: 'ft' },
    { label: '1:50', scale: 20, unit: 'ft' },
    { label: '1:25', scale: 40, unit: 'ft' },
    { label: '1:10', scale: 100, unit: 'ft' },
    { label: 'Metric 1:100', scale: 10, unit: 'm' },
    { label: 'Metric 1:50', scale: 20, unit: 'm' }
  ];
  
  private subscription = new Subscription();
  
  constructor(private measurementService: MeasurementService) {}
  
  ngOnInit(): void {
    this.subscription.add(
      this.measurementService.state$.subscribe(state => {
        this.scaleValue = state.scale;
        this.unit = state.unit;
      })
    );
  }
  
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
  
  onScaleChange(): void {
    if (this.scaleValue > 0) {
      this.measurementService.setScale(this.scaleValue);
    }
  }
  
  onUnitChange(): void {
    this.measurementService.setUnit(this.unit);
  }
  
  applyPreset(preset: any): void {
    this.scaleValue = preset.scale;
    this.unit = preset.unit;
    this.measurementService.setScale(preset.scale);
    this.measurementService.setUnit(preset.unit);
  }
}