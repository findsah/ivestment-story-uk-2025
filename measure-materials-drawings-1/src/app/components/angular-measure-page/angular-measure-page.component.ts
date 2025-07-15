import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { Subject, takeUntil } from 'rxjs';
import { MeasurementService, UploadedFile } from '../../services/measurement.service';
import { PdfProcessingService, PdfPage } from '../../services/pdf-processing.service';
import { AngularDrawingCanvasComponent } from '../angular-drawing-canvas/angular-drawing-canvas.component';
import { AngularMeasurementsPanelComponent } from '../angular-measurements-panel/angular-measurements-panel.component';
import { AngularScaleCalibrationComponent } from '../angular-scale-calibration/angular-scale-calibration.component';

@Component({
  selector: 'app-angular-measure-page',
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    AngularDrawingCanvasComponent,
    AngularMeasurementsPanelComponent,
    AngularScaleCalibrationComponent
  ],
  template: `
    <div class="measure-page">
      <mat-toolbar class="main-toolbar">
        <button mat-icon-button (click)="toggleSidebar()">
          <mat-icon>menu</mat-icon>
        </button>
        <span>Measurement Tool</span>
        <span class="toolbar-spacer"></span>
        <button mat-icon-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
        </button>
      </mat-toolbar>

      <mat-sidenav-container class="sidenav-container">
        <mat-sidenav #sidenav mode="side" opened class="sidebar">
          <mat-tab-group>
            <mat-tab label="Calibration">
              <div class="tab-content">
                <app-angular-scale-calibration></app-angular-scale-calibration>
              </div>
            </mat-tab>
            
            <mat-tab label="Measurements">
              <div class="tab-content">
                <app-angular-measurements-panel></app-angular-measurements-panel>
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-sidenav>

        <mat-sidenav-content class="main-content">
          <!-- Page Selector for PDF -->
          <div *ngIf="pdfPages.length > 0" class="page-selector">
            <mat-toolbar class="page-toolbar">
              <span>Page {{ currentPageIndex + 1 }} of {{ pdfPages.length }}</span>
              <span class="toolbar-spacer"></span>
              <button mat-icon-button 
                      (click)="previousPage()" 
                      [disabled]="currentPageIndex === 0">
                <mat-icon>chevron_left</mat-icon>
              </button>
              <button mat-icon-button 
                      (click)="nextPage()" 
                      [disabled]="currentPageIndex === pdfPages.length - 1">
                <mat-icon>chevron_right</mat-icon>
              </button>
            </mat-toolbar>
          </div>

          <!-- Drawing Canvas -->
          <div class="canvas-container">
            <app-angular-drawing-canvas
              [imageUrl]="getCurrentImageUrl()"
              [imageName]="getCurrentImageName()">
            </app-angular-drawing-canvas>
          </div>

          <!-- No Content Message -->
          <div *ngIf="!hasContent()" class="no-content">
            <mat-icon>image</mat-icon>
            <h3>No Image or PDF Loaded</h3>
            <p>Please upload a file to start measuring</p>
            <button mat-raised-button color="primary" (click)="goBack()">
              <mat-icon>upload</mat-icon>
              Upload Files
            </button>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .measure-page {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .main-toolbar {
      background-color: #1976d2;
      color: white;
      z-index: 2;
    }
    
    .toolbar-spacer {
      flex: 1 1 auto;
    }
    
    .sidenav-container {
      flex: 1;
    }
    
    .sidebar {
      width: 400px;
      border-right: 1px solid #ddd;
    }
    
    .tab-content {
      padding: 16px;
      height: calc(100vh - 140px);
      overflow-y: auto;
    }
    
    .main-content {
      display: flex;
      flex-direction: column;
    }
    
    .page-selector {
      border-bottom: 1px solid #ddd;
    }
    
    .page-toolbar {
      background-color: #f5f5f5;
      color: #333;
      min-height: 48px;
    }
    
    .canvas-container {
      flex: 1;
      overflow: hidden;
    }
    
    .no-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #666;
      text-align: center;
      padding: 40px;
    }
    
    .no-content mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
      opacity: 0.5;
    }
    
    .no-content h3 {
      margin: 16px 0;
      color: #333;
    }
    
    .no-content p {
      margin-bottom: 24px;
      font-size: 14px;
    }
  `]
})
export class AngularMeasurePageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  uploadedFiles: UploadedFile[] = [];
  pdfPages: PdfPage[] = [];
  currentPageIndex = 0;
  sidebarOpen = true;

  constructor(
    private measurementService: MeasurementService,
    private pdfProcessingService: PdfProcessingService
  ) {}

  ngOnInit(): void {
    this.measurementService.uploadedFiles$
      .pipe(takeUntil(this.destroy$))
      .subscribe(files => this.uploadedFiles = files);

    this.pdfProcessingService.pdfPages$
      .pipe(takeUntil(this.destroy$))
      .subscribe(pages => {
        this.pdfPages = pages;
        if (pages.length > 0) {
          this.currentPageIndex = 0;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  goBack(): void {
    // Navigate back to upload page - implement routing
    console.log('Navigating back to upload page');
  }

  hasContent(): boolean {
    return this.uploadedFiles.length > 0 || this.pdfPages.length > 0;
  }

  getCurrentImageUrl(): string | undefined {
    if (this.pdfPages.length > 0) {
      return this.pdfPages[this.currentPageIndex]?.imageUrl;
    }
    
    if (this.uploadedFiles.length > 0) {
      return this.uploadedFiles[0]?.url;
    }
    
    return undefined;
  }

  getCurrentImageName(): string {
    if (this.pdfPages.length > 0) {
      return `Page ${this.currentPageIndex + 1}`;
    }
    
    if (this.uploadedFiles.length > 0) {
      return this.uploadedFiles[0]?.name || 'Image';
    }
    
    return 'No Image';
  }

  previousPage(): void {
    if (this.currentPageIndex > 0) {
      this.currentPageIndex--;
    }
  }

  nextPage(): void {
    if (this.currentPageIndex < this.pdfPages.length - 1) {
      this.currentPageIndex++;
    }
  }
}