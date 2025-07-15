import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UploadPageComponent } from './components/upload-page/upload-page.component';
import { MeasurePageComponent } from './pages/measure-page/measure-page.component';
import { MeasurementService } from './services/measurement.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    UploadPageComponent,
    MeasurePageComponent
  ],
  template: `
    <div class="app-container">
      <mat-toolbar color="primary" class="app-toolbar">
        <span>Suddeco Measurement App</span>
        <span class="spacer"></span>
        <button mat-button (click)="goToUpload()" *ngIf="currentView === 'measure'">
          <mat-icon>upload</mat-icon>
          New Drawing
        </button>
      </mat-toolbar>
      
      <div class="app-content">
        <app-upload-page *ngIf="currentView === 'upload'"></app-upload-page>
        <app-measure-page *ngIf="currentView === 'measure'"></app-measure-page>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .app-toolbar {
      flex-shrink: 0;
    }
    
    .spacer {
      flex: 1;
    }
    
    .app-content {
      flex: 1;
      overflow: hidden;
    }
  `]
})
export class AppComponent {
  currentView: 'upload' | 'measure' = 'upload';
  
  constructor(
    private measurementService: MeasurementService,
    private router: Router
  ) {
    // Listen for image uploads to switch to measure view
    this.measurementService.state$.subscribe(state => {
      if (state.imageUrl && this.currentView === 'upload') {
        this.currentView = 'measure';
      }
    });
  }
  
  goToUpload(): void {
    this.currentView = 'upload';
    this.measurementService.setImageUrl(null);
    this.measurementService.clearMeasurements();
  }
}