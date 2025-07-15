import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.js';

export interface ConvertedPage {
  pageNum: number;
  imageUrl: string;
  width: number;
  height: number;
}

@Component({
  selector: 'app-pdf-to-image-converter',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pdf-converter">
      <div *ngIf="converting" class="text-center p-4">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <p class="mt-2">Converting PDF to images... {{ progress }}%</p>
      </div>
      
      <div *ngIf="error" class="text-red-500 p-4 bg-red-50 rounded">
        <p>Error converting PDF: {{ error }}</p>
      </div>
      
      <div *ngIf="!converting && !error && convertedPages.length > 0" class="space-y-4">
        <div class="text-sm text-gray-600 mb-4">
          Converted {{ convertedPages.length }} pages to images
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div *ngFor="let page of convertedPages; trackBy: trackByPageNum" 
               class="border rounded-lg p-3 bg-white shadow-sm hover:shadow-md transition-shadow">
            <div class="text-sm font-medium mb-2">Page {{ page.pageNum }}</div>
            <img [src]="page.imageUrl" 
                 [alt]="'Page ' + page.pageNum"
                 class="w-full border cursor-pointer hover:border-blue-500 rounded"
                 (click)="selectPage(page)">
            <div class="text-xs text-gray-500 mt-1">
              {{ page.width }} × {{ page.height }}
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PdfToImageConverterComponent implements OnInit {
  @Input() file: File | null = null;
  @Output() pagesConverted = new EventEmitter<ConvertedPage[]>();
  @Output() pageSelected = new EventEmitter<ConvertedPage>();
  
  converting = false;
  error: string | null = null;
  progress = 0;
  convertedPages: ConvertedPage[] = [];
  
  async ngOnInit() {
    if (this.file) {
      await this.convertPdfToImages();
    }
  }
  
  async convertPdfToImages() {
    if (!this.file) return;
    
    this.converting = true;
    this.error = null;
    this.progress = 0;
    
    try {
      const arrayBuffer = await this.file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      const totalPages = pdf.numPages;
      const pages: ConvertedPage[] = [];
      
      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 }); // Higher scale for better quality
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        await page.render({
          canvasContext: context,
          viewport: viewport
        }).promise;
        
        // Convert canvas to PNG image
        const imageUrl = canvas.toDataURL('image/png', 0.9);
        
        pages.push({
          pageNum: i,
          imageUrl,
          width: viewport.width,
          height: viewport.height
        });
        
        this.progress = Math.round((i / totalPages) * 100);
      }
      
      this.convertedPages = pages;
      this.pagesConverted.emit(pages);
    } catch (err) {
      this.error = 'Failed to convert PDF to images';
      console.error('PDF conversion error:', err);
    } finally {
      this.converting = false;
    }
  }
  
  selectPage(page: ConvertedPage) {
    this.pageSelected.emit(page);
  }
  
  trackByPageNum(index: number, item: ConvertedPage) {
    return item.pageNum;
  }
}