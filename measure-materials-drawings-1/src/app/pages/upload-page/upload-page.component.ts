import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DrawingService } from '../../services/drawing.service';
import { PdfToImageConverterComponent, ConvertedPage } from '../../components/pdf-to-image-converter/pdf-to-image-converter.component';

@Component({
  selector: 'app-upload-page',
  standalone: true,
  imports: [CommonModule, PdfToImageConverterComponent],
  template: `
    <div class="container mx-auto p-8">
      <h1 class="text-3xl font-bold mb-8">Upload Drawing</h1>
      
      <div class="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
        <input 
          type="file" 
          (change)="onFileSelect($event)"
          accept="image/*,.pdf"
          class="hidden"
          #fileInput
        >
        
        <div class="space-y-4">
          <div class="text-gray-500">
            <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          
          <div>
            <h2 class="text-2xl font-semibold mb-2">Upload your drawing</h2>
            <p class="text-gray-500 mb-4">or click to browse</p>
            <p class="text-sm text-gray-400">JPEG, PNG, GIF, WebP, PDF (Max 10MB)</p>
          </div>
          
          <button 
            (click)="fileInput.click()"
            class="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium"
          >
            Choose File
          </button>
        </div>
      </div>
      
      <div *ngIf="selectedFile && !isPdf" class="mt-6 p-4 bg-green-50 rounded-lg">
        <p class="text-green-800">Selected: {{ selectedFile.name }}</p>
        <img *ngIf="imagePreview" [src]="imagePreview" class="mt-4 max-w-md rounded border">
        <button 
          (click)="uploadFile()"
          class="mt-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
        >
          Continue to Measurement
        </button>
      </div>
      
      <div *ngIf="selectedFile && isPdf" class="mt-6">
        <div class="bg-blue-50 p-4 rounded-lg mb-4">
          <p class="text-blue-800 font-medium">PDF Selected: {{ selectedFile.name }}</p>
          <p class="text-sm text-blue-600">Converting PDF pages to images for measurement...</p>
        </div>
        
        <app-pdf-to-image-converter 
          [file]="selectedFile"
          (pagesConverted)="onPagesConverted($event)"
          (pageSelected)="onPageSelected($event)">
        </app-pdf-to-image-converter>
        
        <div *ngIf="convertedPages.length > 0" class="mt-4 text-center">
          <button 
            (click)="proceedWithImages()"
            class="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-medium"
          >
            Continue with All Pages ({{ convertedPages.length }})
          </button>
        </div>
      </div>
    </div>
  `
})
export class UploadPageComponent {
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  isPdf = false;
  convertedPages: ConvertedPage[] = [];

  constructor(
    private router: Router,
    private drawingService: DrawingService
  ) {}

  onFileSelect(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.isPdf = file.type === 'application/pdf';
      this.convertedPages = [];
      
      if (!this.isPdf && file.type.startsWith('image/')) {
        // Create image preview for non-PDF files
        const reader = new FileReader();
        reader.onload = (e) => {
          this.imagePreview = e.target?.result as string;
        };
        reader.readAsDataURL(file);
      } else {
        this.imagePreview = null;
      }
    }
  }

  onPagesConverted(pages: ConvertedPage[]) {
    this.convertedPages = pages;
    // Store converted images in the drawing service
    this.drawingService.setConvertedImages(pages);
  }

  onPageSelected(page: ConvertedPage) {
    // Set the selected page and navigate to measure
    this.drawingService.setCurrentImagePage(page);
    this.router.navigate(['/measure']);
  }

  uploadFile() {
    if (this.selectedFile) {
      this.drawingService.setCurrentDrawing(this.selectedFile);
      this.router.navigate(['/measure']);
    }
  }

  proceedWithImages() {
    if (this.convertedPages.length > 0) {
      // Set the first page as current and navigate
      this.drawingService.setCurrentImagePage(this.convertedPages[0]);
      this.router.navigate(['/measure']);
    }
  }
}