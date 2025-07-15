import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatGridListModule } from '@angular/material/grid-list';
import { Subject, takeUntil } from 'rxjs';
import { MeasurementService, UploadedFile } from '../../services/measurement.service';
import { PdfProcessingService, PdfPage } from '../../services/pdf-processing.service';

@Component({
  selector: 'app-angular-upload-page',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatGridListModule
  ],
  template: `
    <div class="upload-container">
      <mat-card class="upload-card">
        <mat-card-header>
          <mat-card-title>Upload Drawing or PDF</mat-card-title>
          <mat-card-subtitle>Upload your architectural drawings or PDF files for measurement</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <div class="upload-zone" 
               (dragover)="onDragOver($event)"
               (dragleave)="onDragLeave($event)"
               (drop)="onDrop($event)"
               [class.drag-over]="isDragOver">
            <input #fileInput type="file" 
                   accept=".pdf,.png,.jpg,.jpeg,.gif,.bmp,.webp"
                   (change)="onFileSelected($event)"
                   style="display: none;">
            
            <div class="upload-content">
              <mat-icon class="upload-icon">cloud_upload</mat-icon>
              <h3>Drag & Drop Files Here</h3>
              <p>or</p>
              <button mat-raised-button color="primary" (click)="fileInput.click()">
                <mat-icon>folder_open</mat-icon>
                Browse Files
              </button>
              <p class="file-types">Supported: PDF, PNG, JPG, JPEG, GIF, BMP, WEBP</p>
            </div>
          </div>

          <!-- PDF Processing Progress -->
          <div *ngIf="isProcessing" class="processing-section">
            <h4>Converting PDF to Images...</h4>
            <mat-progress-bar mode="determinate" [value]="conversionProgress.percentage"></mat-progress-bar>
            <p>Page {{ conversionProgress.current }} of {{ conversionProgress.total }}</p>
          </div>

          <!-- Uploaded Files -->
          <div *ngIf="uploadedFiles.length > 0" class="uploaded-files">
            <h4>Uploaded Files</h4>
            <div class="files-grid">
              <mat-card *ngFor="let file of uploadedFiles" class="file-card">
                <img *ngIf="file.url" [src]="file.url" [alt]="file.name" class="file-preview">
                <mat-card-content>
                  <h5>{{ file.name }}</h5>
                  <p>{{ formatFileSize(file.size) }}</p>
                  <button mat-icon-button color="warn" (click)="removeFile(file.id)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </mat-card-content>
              </mat-card>
            </div>
          </div>

          <!-- PDF Pages -->
          <div *ngIf="pdfPages.length > 0" class="pdf-pages">
            <h4>PDF Pages ({{ pdfPages.length }})</h4>
            <mat-grid-list cols="3" rowHeight="200px">
              <mat-grid-tile *ngFor="let page of pdfPages">
                <mat-card class="page-card">
                  <img [src]="page.imageUrl" [alt]="'Page ' + page.pageNumber" class="page-image">
                  <mat-card-content>
                    <p>Page {{ page.pageNumber }}</p>
                    <p>{{ page.width }}x{{ page.height }}</p>
                  </mat-card-content>
                </mat-card>
              </mat-grid-tile>
            </mat-grid-list>
          </div>
        </mat-card-content>

        <mat-card-actions *ngIf="uploadedFiles.length > 0 || pdfPages.length > 0">
          <button mat-raised-button color="primary" (click)="proceedToMeasurement()">
            <mat-icon>straighten</mat-icon>
            Start Measuring
          </button>
          <button mat-button (click)="clearFiles()">
            <mat-icon>clear</mat-icon>
            Clear All
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .upload-container {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    
    .upload-card {
      margin-bottom: 20px;
    }
    
    .upload-zone {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 40px;
      text-align: center;
      transition: all 0.3s ease;
      cursor: pointer;
    }
    
    .upload-zone.drag-over {
      border-color: #2196f3;
      background-color: #f5f5f5;
    }
    
    .upload-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #666;
      margin-bottom: 16px;
    }
    
    .file-types {
      color: #666;
      font-size: 12px;
      margin-top: 16px;
    }
    
    .processing-section {
      margin: 20px 0;
      padding: 16px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }
    
    .uploaded-files, .pdf-pages {
      margin-top: 20px;
    }
    
    .files-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      margin-top: 16px;
    }
    
    .file-card, .page-card {
      max-width: 200px;
    }
    
    .file-preview, .page-image {
      width: 100%;
      height: 120px;
      object-fit: cover;
      border-radius: 4px;
    }
  `]
})
export class AngularUploadPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  uploadedFiles: UploadedFile[] = [];
  pdfPages: PdfPage[] = [];
  isDragOver = false;
  isProcessing = false;
  conversionProgress = { current: 0, total: 0, percentage: 0 };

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
      .subscribe(pages => this.pdfPages = pages);

    this.pdfProcessingService.isProcessing$
      .pipe(takeUntil(this.destroy$))
      .subscribe(processing => this.isProcessing = processing);

    this.pdfProcessingService.conversionProgress$
      .pipe(takeUntil(this.destroy$))
      .subscribe(progress => this.conversionProgress = progress);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
    
    const files = event.dataTransfer?.files;
    if (files) {
      this.handleFiles(files);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.handleFiles(input.files);
    }
  }

  private async handleFiles(files: FileList): Promise<void> {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      if (file.type === 'application/pdf') {
        try {
          await this.pdfProcessingService.convertPdfToImages(file);
        } catch (error) {
          console.error('Error processing PDF:', error);
        }
      } else {
        this.measurementService.addUploadedFile(file);
      }
    }
  }

  removeFile(id: string): void {
    this.measurementService.removeUploadedFile(id);
  }

  clearFiles(): void {
    this.measurementService.clearUploadedFiles();
    this.pdfProcessingService.clearPdfPages();
  }

  proceedToMeasurement(): void {
    // Navigate to measurement page - implement routing
    console.log('Proceeding to measurement page');
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}