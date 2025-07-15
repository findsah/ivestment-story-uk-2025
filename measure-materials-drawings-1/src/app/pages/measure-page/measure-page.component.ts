import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DrawingCanvasComponent } from '../../components/drawing-canvas/drawing-canvas.component';
import { MeasurementsPanelComponent } from '../../components/measurements-panel/measurements-panel.component';
import { ScaleCalibrationComponent } from '../../components/scale-calibration/scale-calibration.component';

@Component({
  selector: 'app-measure-page',
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    DrawingCanvasComponent,
    MeasurementsPanelComponent,
    ScaleCalibrationComponent
  ],
  template: `
    <div class="measure-layout">
      <mat-toolbar color="primary">
        <span>Measurement Tool</span>
        <span class="spacer"></span>
        <button mat-icon-button (click)="toggleSidebar()">
          <mat-icon>menu</mat-icon>
        </button>
      </mat-toolbar>
      
      <mat-sidenav-container class="sidenav-container">
        <mat-sidenav #sidenav 
                     mode="side" 
                     [opened]="sidebarOpen" 
                     position="end"
                     class="sidebar">
          <div class="sidebar-content">
            <app-scale-calibration></app-scale-calibration>
            <app-measurements-panel></app-measurements-panel>
          </div>
        </mat-sidenav>
        
        <mat-sidenav-content class="main-content">
          <app-drawing-canvas></app-drawing-canvas>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .measure-layout {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .spacer {
      flex: 1;
    }
    
    .sidenav-container {
      flex: 1;
    }
    
    .sidebar {
      width: 400px;
      border-left: 1px solid #e0e0e0;
    }
    
    .sidebar-content {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      height: 100%;
      overflow-y: auto;
    }
    
    .main-content {
      display: flex;
      flex-direction: column;
    }
  `]
})
export class MeasurePageComponent {
  sidebarOpen = true;
  
  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }
}