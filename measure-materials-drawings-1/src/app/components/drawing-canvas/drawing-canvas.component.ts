import { Component, ElementRef, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MeasurementService, Measurement } from '../../services/measurement.service';
import { MeasurementCalculations, Point } from '../../utils/measurement-calculations';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-drawing-canvas',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatButtonToggleModule
  ],
  template: `
    <div class="canvas-container">
      <div class="toolbar">
        <mat-button-toggle-group [(value)]="currentTool" (change)="onToolChange($event)">
          <mat-button-toggle value="line">
            <mat-icon>straighten</mat-icon>
            Line
          </mat-button-toggle>
          <mat-button-toggle value="area">
            <mat-icon>crop_free</mat-icon>
            Area
          </mat-button-toggle>
          <mat-button-toggle value="select">
            <mat-icon>pan_tool</mat-icon>
            Select
          </mat-button-toggle>
        </mat-button-toggle-group>
        
        <button mat-raised-button color="warn" (click)="clearCanvas()">
          <mat-icon>clear</mat-icon>
          Clear All
        </button>
      </div>
      
      <div class="canvas-wrapper">
        <canvas #canvas
                (mousedown)="onMouseDown($event)"
                (mousemove)="onMouseMove($event)"
                (mouseup)="onMouseUp($event)"
                (dblclick)="onDoubleClick($event)">
        </canvas>
        
        <img *ngIf="imageUrl" 
             [src]="imageUrl" 
             (load)="onImageLoad($event)"
             style="display: none;">
      </div>
    </div>
  `,
  styles: [`
    .canvas-container {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-bottom: 1px solid #e0e0e0;
    }
    
    .canvas-wrapper {
      flex: 1;
      position: relative;
      overflow: auto;
    }
    
    canvas {
      border: 1px solid #ccc;
      cursor: crosshair;
      display: block;
    }
  `]
})
export class DrawingCanvasComponent implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private ctx!: CanvasRenderingContext2D;
  private subscription = new Subscription();
  
  currentTool: 'line' | 'area' | 'select' = 'line';
  imageUrl: string | null = null;
  
  private isDrawing = false;
  private currentPoints: Point[] = [];
  private measurements: Measurement[] = [];
  
  constructor(private measurementService: MeasurementService) {}
  
  ngOnInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.setupCanvas();
    
    this.subscription.add(
      this.measurementService.state$.subscribe(state => {
        this.measurements = state.measurements;
        this.currentTool = state.currentTool;
        this.imageUrl = state.imageUrl;
        this.redraw();
      })
    );
  }
  
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
  
  private setupCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = 800;
    canvas.height = 600;
  }
  
  onImageLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    const canvas = this.canvasRef.nativeElement;
    
    // Resize canvas to fit image
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    
    this.redraw();
  }
  
  onToolChange(tool: string): void {
    this.measurementService.setCurrentTool(tool as 'line' | 'area' | 'select');
    this.currentPoints = [];
  }
  
  onMouseDown(event: MouseEvent): void {
    if (this.currentTool === 'select') return;
    
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const point: Point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
    
    if (this.currentTool === 'line') {
      this.currentPoints.push(point);
      this.isDrawing = true;
    } else if (this.currentTool === 'area') {
      this.currentPoints.push(point);
    }
    
    this.redraw();
  }
  
  onMouseMove(event: MouseEvent): void {
    if (!this.isDrawing || this.currentTool !== 'line') return;
    
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const point: Point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
    
    // Update last point for live preview
    if (this.currentPoints.length > 0) {
      this.currentPoints[this.currentPoints.length - 1] = point;
      this.redraw();
    }
  }
  
  onMouseUp(event: MouseEvent): void {
    if (this.currentTool === 'line' && this.isDrawing) {
      this.finishLineMeasurement();
    }
  }
  
  onDoubleClick(event: MouseEvent): void {
    if (this.currentTool === 'area' && this.currentPoints.length >= 3) {
      this.finishAreaMeasurement();
    }
  }
  
  private finishLineMeasurement(): void {
    if (this.currentPoints.length >= 2) {
      const measurement: Measurement = {
        id: MeasurementCalculations.generateMeasurementId(),
        type: 'line',
        points: [...this.currentPoints],
        length: MeasurementCalculations.calculateLineLength(this.currentPoints),
        label: `Line ${this.measurements.length + 1}`,
        color: MeasurementCalculations.getRandomColor()
      };
      
      this.measurementService.addMeasurement(measurement);
    }
    
    this.currentPoints = [];
    this.isDrawing = false;
  }
  
  private finishAreaMeasurement(): void {
    if (this.currentPoints.length >= 3) {
      const measurement: Measurement = {
        id: MeasurementCalculations.generateMeasurementId(),
        type: 'area',
        points: [...this.currentPoints],
        area: MeasurementCalculations.calculatePolygonArea(this.currentPoints),
        label: `Area ${this.measurements.length + 1}`,
        color: MeasurementCalculations.getRandomColor()
      };
      
      this.measurementService.addMeasurement(measurement);
    }
    
    this.currentPoints = [];
  }
  
  private redraw(): void {
    this.ctx.clearRect(0, 0, this.canvasRef.nativeElement.width, this.canvasRef.nativeElement.height);
    
    // Draw background image
    if (this.imageUrl) {
      const img = new Image();
      img.onload = () => {
        this.ctx.drawImage(img, 0, 0);
        this.drawMeasurements();
        this.drawCurrentPath();
      };
      img.src = this.imageUrl;
    } else {
      this.drawMeasurements();
      this.drawCurrentPath();
    }
  }
  
  private drawMeasurements(): void {
    this.measurements.forEach(measurement => {
      this.ctx.strokeStyle = measurement.color;
      this.ctx.lineWidth = 2;
      
      if (measurement.type === 'line') {
        this.drawLine(measurement.points);
      } else if (measurement.type === 'area') {
        this.drawPolygon(measurement.points);
      }
    });
  }
  
  private drawCurrentPath(): void {
    if (this.currentPoints.length === 0) return;
    
    this.ctx.strokeStyle = '#2196F3';
    this.ctx.lineWidth = 2;
    
    if (this.currentTool === 'line') {
      this.drawLine(this.currentPoints);
    } else if (this.currentTool === 'area') {
      this.drawPolygon(this.currentPoints, false);
    }
  }
  
  private drawLine(points: Point[]): void {
    if (points.length < 2) return;
    
    this.ctx.beginPath();
    this.ctx.moveTo(points[0].x, points[0].y);
    
    for (let i = 1; i < points.length; i++) {
      this.ctx.lineTo(points[i].x, points[i].y);
    }
    
    this.ctx.stroke();
  }
  
  private drawPolygon(points: Point[], closed: boolean = true): void {
    if (points.length < 2) return;
    
    this.ctx.beginPath();
    this.ctx.moveTo(points[0].x, points[0].y);
    
    for (let i = 1; i < points.length; i++) {
      this.ctx.lineTo(points[i].x, points[i].y);
    }
    
    if (closed && points.length > 2) {
      this.ctx.closePath();
      this.ctx.fillStyle = this.ctx.strokeStyle + '20';
      this.ctx.fill();
    }
    
    this.ctx.stroke();
  }
  
  clearCanvas(): void {
    this.measurementService.clearMeasurements();
    this.currentPoints = [];
  }
}