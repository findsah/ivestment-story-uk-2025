import { Component, ElementRef, ViewChild, OnInit, OnDestroy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { Subject, takeUntil } from 'rxjs';
import { MeasurementService, Measurement } from '../../services/measurement.service';
import { MeasurementCalculations, Point } from '../../utils/measurement-calculations';

type DrawingMode = 'select' | 'line' | 'area' | 'calibrate';

@Component({
  selector: 'app-angular-drawing-canvas',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatButtonToggleModule
  ],
  template: `
    <div class="canvas-container">
      <mat-toolbar class="drawing-toolbar">
        <mat-button-toggle-group [(value)]="drawingMode" (change)="onModeChange($event)">
          <mat-button-toggle value="select">
            <mat-icon>pan_tool</mat-icon>
            Select
          </mat-button-toggle>
          <mat-button-toggle value="line">
            <mat-icon>straighten</mat-icon>
            Line
          </mat-button-toggle>
          <mat-button-toggle value="area">
            <mat-icon>crop_free</mat-icon>
            Area
          </mat-button-toggle>
          <mat-button-toggle value="calibrate">
            <mat-icon>tune</mat-icon>
            Calibrate
          </mat-button-toggle>
        </mat-button-toggle-group>
        
        <span class="toolbar-spacer"></span>
        
        <button mat-icon-button (click)="clearCanvas()" title="Clear All">
          <mat-icon>clear</mat-icon>
        </button>
        <button mat-icon-button (click)="undoLast()" title="Undo">
          <mat-icon>undo</mat-icon>
        </button>
      </mat-toolbar>

      <div class="canvas-wrapper">
        <canvas #drawingCanvas
                [width]="canvasWidth"
                [height]="canvasHeight"
                (mousedown)="onMouseDown($event)"
                (mousemove)="onMouseMove($event)"
                (mouseup)="onMouseUp($event)"
                (mouseleave)="onMouseLeave($event)"
                class="drawing-canvas">
        </canvas>
        
        <img *ngIf="imageUrl" 
             [src]="imageUrl" 
             [alt]="imageName"
             class="background-image"
             (load)="onImageLoad($event)">
      </div>
    </div>
  `,
  styles: [`
    .canvas-container {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    
    .drawing-toolbar {
      background-color: #f5f5f5;
      border-bottom: 1px solid #ddd;
      min-height: 64px;
    }
    
    .toolbar-spacer {
      flex: 1 1 auto;
    }
    
    .canvas-wrapper {
      position: relative;
      flex: 1;
      overflow: auto;
    }
    
    .drawing-canvas {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 2;
      cursor: crosshair;
    }
    
    .background-image {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 1;
      max-width: 100%;
      max-height: 100%;
    }
    
    .drawing-canvas.select-mode {
      cursor: pointer;
    }
  `]
})
export class AngularDrawingCanvasComponent implements OnInit, OnDestroy {
  @ViewChild('drawingCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Input() imageUrl?: string;
  @Input() imageName?: string;
  
  private destroy$ = new Subject<void>();
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private isDrawing = false;
  private currentPoints: Point[] = [];
  private measurements: Measurement[] = [];
  private pixelsPerMm = 1;
  
  drawingMode: DrawingMode = 'select';
  canvasWidth = 800;
  canvasHeight = 600;

  constructor(private measurementService: MeasurementService) {}

  ngOnInit(): void {
    this.canvas = this.canvasRef.nativeElement;
    this.ctx = this.canvas.getContext('2d')!;
    
    this.measurementService.pixelsPerMm$
      .pipe(takeUntil(this.destroy$))
      .subscribe(ppm => this.pixelsPerMm = ppm);
      
    this.setupCanvas();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupCanvas(): void {
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.lineWidth = 2;
  }

  onImageLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    this.canvasWidth = img.naturalWidth;
    this.canvasHeight = img.naturalHeight;
    this.canvas.width = this.canvasWidth;
    this.canvas.height = this.canvasHeight;
    this.redrawCanvas();
  }

  onModeChange(event: any): void {
    this.drawingMode = event.value;
    this.canvas.className = `drawing-canvas ${this.drawingMode}-mode`;
  }

  onMouseDown(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    if (this.drawingMode === 'line') {
      this.startLineMeasurement(point);
    } else if (this.drawingMode === 'area') {
      this.addAreaPoint(point);
    } else if (this.drawingMode === 'calibrate') {
      this.startCalibration(point);
    }
  }

  onMouseMove(event: MouseEvent): void {
    if (!this.isDrawing) return;

    const rect = this.canvas.getBoundingClientRect();
    const point: Point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    if (this.drawingMode === 'line' || this.drawingMode === 'calibrate') {
      this.updateLinePreview(point);
    }
  }

  onMouseUp(event: MouseEvent): void {
    if (!this.isDrawing) return;

    const rect = this.canvas.getBoundingClientRect();
    const point: Point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    if (this.drawingMode === 'line') {
      this.finishLineMeasurement(point);
    } else if (this.drawingMode === 'calibrate') {
      this.finishCalibration(point);
    }

    this.isDrawing = false;
  }

  onMouseLeave(): void {
    this.isDrawing = false;
  }

  private startLineMeasurement(point: Point): void {
    this.isDrawing = true;
    this.currentPoints = [point];
  }

  private updateLinePreview(point: Point): void {
    if (this.currentPoints.length === 0) return;
    
    this.redrawCanvas();
    this.ctx.strokeStyle = '#ff0000';
    this.ctx.beginPath();
    this.ctx.moveTo(this.currentPoints[0].x, this.currentPoints[0].y);
    this.ctx.lineTo(point.x, point.y);
    this.ctx.stroke();
  }

  private finishLineMeasurement(point: Point): void {
    if (this.currentPoints.length === 0) return;

    const points = [this.currentPoints[0], point];
    const pixelDistance = MeasurementCalculations.calculatePixelDistance(points[0], points[1]);
    const measurement = MeasurementCalculations.calculateRealDistance(pixelDistance, this.pixelsPerMm, 'mm');

    const newMeasurement: Measurement = {
      id: Date.now().toString(),
      points,
      type: 'length',
      value: measurement.value,
      unit: measurement.unit,
      label: `Length: ${measurement.value} ${measurement.unit}`,
      color: '#ff0000',
      pixelsPerMm: this.pixelsPerMm
    };

    this.measurements.push(newMeasurement);
    this.redrawCanvas();
    this.currentPoints = [];
  }

  private addAreaPoint(point: Point): void {
    this.currentPoints.push(point);
    this.redrawCanvas();
    
    // Draw current polygon
    if (this.currentPoints.length > 1) {
      this.ctx.strokeStyle = '#00ff00';
      this.ctx.beginPath();
      this.ctx.moveTo(this.currentPoints[0].x, this.currentPoints[0].y);
      for (let i = 1; i < this.currentPoints.length; i++) {
        this.ctx.lineTo(this.currentPoints[i].x, this.currentPoints[i].y);
      }
      this.ctx.stroke();
    }
    
    // Draw points
    this.currentPoints.forEach(p => {
      this.ctx.fillStyle = '#00ff00';
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, 3, 0, 2 * Math.PI);
      this.ctx.fill();
    });
  }

  private startCalibration(point: Point): void {
    this.isDrawing = true;
    this.currentPoints = [point];
  }

  private finishCalibration(point: Point): void {
    if (this.currentPoints.length === 0) return;

    const points = [this.currentPoints[0], point];
    const pixelDistance = MeasurementCalculations.calculatePixelDistance(points[0], points[1]);
    
    // This would typically open a dialog to input the real-world distance
    // For now, we'll use a default calibration
    const realDistance = 100; // 100mm example
    const newPixelsPerMm = MeasurementCalculations.calculateScale(pixelDistance, realDistance, 'mm');
    
    this.measurementService.setPixelsPerMm(newPixelsPerMm);
    this.measurementService.setIsCalibrated(true);
    
    this.currentPoints = [];
    this.redrawCanvas();
  }

  private redrawCanvas(): void {
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
    
    // Draw existing measurements
    this.measurements.forEach(measurement => {
      this.ctx.strokeStyle = measurement.color;
      this.ctx.beginPath();
      
      if (measurement.type === 'length' && measurement.points.length === 2) {
        this.ctx.moveTo(measurement.points[0].x, measurement.points[0].y);
        this.ctx.lineTo(measurement.points[1].x, measurement.points[1].y);
      } else if (measurement.type === 'area' && measurement.points.length > 2) {
        this.ctx.moveTo(measurement.points[0].x, measurement.points[0].y);
        for (let i = 1; i < measurement.points.length; i++) {
          this.ctx.lineTo(measurement.points[i].x, measurement.points[i].y);
        }
        this.ctx.closePath();
      }
      
      this.ctx.stroke();
      
      // Draw label
      if (measurement.points.length > 0) {
        const centerX = measurement.points.reduce((sum, p) => sum + p.x, 0) / measurement.points.length;
        const centerY = measurement.points.reduce((sum, p) => sum + p.y, 0) / measurement.points.length;
        
        this.ctx.fillStyle = measurement.color;
        this.ctx.font = '12px Arial';
        this.ctx.fillText(measurement.label, centerX, centerY - 10);
      }
    });
  }

  clearCanvas(): void {
    this.measurements = [];
    this.currentPoints = [];
    this.redrawCanvas();
  }

  undoLast(): void {
    if (this.measurements.length > 0) {
      this.measurements.pop();
      this.redrawCanvas();
    }
  }
}