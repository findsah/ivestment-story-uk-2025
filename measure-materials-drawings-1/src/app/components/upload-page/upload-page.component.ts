import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { PdfProcessingService } from '../../services/pdf-processing.service';
import { MeasurementService } from '../../services/measurement.service';

@Component({
  selector: 'app-upload-page',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule
  ],
  template: `
    <div class="upload-container">
      <mat-card class="upload-card">
        <mat-card-header>
          <mat-card-title>Upload Drawing</mat-card-title>
          <mat-card-subtitle>Upload a PDF or image file to start measuring</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <div class="drop-zone" 
               (dragover)="onDragOver($event)"
               (dragleave)="onDragLeave($event)"
               (drop)="onDrop($event)"
               [class.drag-over]="isDragOver"
               (click)="fileInput.click()">
            
            <mat-icon class="upload-icon">cloud_upload</mat-icon>
            <p>Drag and drop your file here, or click to browse</p>
            <p class="file-types">Supported: PDF, JPG, PNG, GIF</p>
            
            <input #fileInput
                   type="file"
                   accept=".pdf,.jpg,.jpeg,.png,.gif"
                   (change)="onFileSelected($event)"
                   style="display: none;">
          </div>
          
          <div *ngIf="isProcessing" class="processing">
            <mat-progress-bar mode="indeterminate"></mat-progress-bar>
            <p>Processing file...</p>
          </div>
          
          <div *ngIf="error" class="error">
            <mat-icon>error</mat-icon>
            <p>{{ error }}</p>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .upload-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      padding: 20px;
    }
    
    .upload-card {
      width: 100%;
      max-width: 600px;
    }
    
    .drop-zone {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 60px 20px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .drop-zone:hover,
    .drop-zone.drag-over {
      border-color: #2196F3;
      background-color: #f5f5f5;
    }
    
    .upload-icon {
      font-size: 48px;
      color: #666;
      margin-bottom: 16px;
    }
    
    .file-types {
      color: #666;
      font-size: 12px;
    }
    
    .processing {
      margin-top: 20px;
      text-align: center;
    }
    
    .error {
      margin-top: 20px;
      color: #f44336;
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `]
})
export class UploadPageComponent {
  isDragOver = false;
  isProcessing = false;
  error: string | null = null;

  constructor(
    private pdfService: PdfProcessingService,
    private measurementService: MeasurementService,
    private router: Router
  ) {}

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
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processFile(input.files[0]);
    }
  }

  async processFile(file: File): Promise<void> {
    this.error = null;
    
    if (!this.pdfService.isValidFileType(file)) {
      this.error = 'Invalid file type. Please upload a PDF or image file.';
      return;
    }

    this.isProcessing = true;
    
    try {
      const fileType = this.pdfService.getFileTypeCategory(file);
      
      if (fileType === 'pdf') {
        const images = await this.pdfService.convertPdfToImages(file);
        if (images.length > 0) {
          this.measurementService.setImageUrl(images[0]);
        }
      } else if (fileType === 'image') {
        const imageUrl = await this.pdfService.convertImageToDataUrl(file);
        this.measurementService.setImageUrl(imageUrl);
      }
      
      this.router.navigate(['/measure']);
    } catch (error) {
      this.error = 'Failed to process file. Please try again.';
      console.error('File processing error:', error);
    } finally {
      this.isProcessing = false;
    }
  }
}