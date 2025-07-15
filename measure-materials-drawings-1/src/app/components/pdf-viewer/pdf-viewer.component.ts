import { Component, Input, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingService, PdfPage } from '../../services/drawing.service';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.js';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pdf-viewer">
      <div *ngIf="loading" class="text-center p-4">
        <p>Loading PDF...</p>
      </div>
      
      <div *ngIf="error" class="text-red-500 p-4">
        <p>Error loading PDF: {{ error }}</p>
      </div>
      
      <div *ngIf="!loading && !error" class="space-y-4">
        <div class="text-sm text-gray-600 mb-4">
          Total pages: {{ totalPages }}
        </div>
        
        <div *ngFor="let page of renderedPages; trackBy: trackByPageNum" 
             class="border rounded-lg p-4 bg-white shadow-sm">
          <div class="text-sm font-medium mb-2">Page {{ page.pageNum }}</div>
          <canvas [id]="'pdf-canvas-' + page.pageNum"
                  class="max-w-full border cursor-pointer hover:border-blue-500"
                  (click)="selectPage(page.pageNum)">
          </canvas>
        </div>
      </div>
    </div>
  `
})
export class PdfViewerComponent implements OnInit, OnDestroy {
  @Input() file: File | null = null;
  @Output() pageSelected = new EventEmitter<number>();
  
  loading = false;
  error: string | null = null;
  totalPages = 0;
  renderedPages: Array<{pageNum: number, canvas: HTMLCanvasElement}> = [];
  
  constructor(private drawingService: DrawingService) {}
  
  async ngOnInit() {
    if (this.file) {
      await this.loadPdf();
    }
  }
  
  ngOnDestroy() {
    this.renderedPages = [];
  }
  
  async loadPdf() {
    if (!this.file) return;
    
    this.loading = true;
    this.error = null;
    
    try {
      const arrayBuffer = await this.file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      this.totalPages = pdf.numPages;
      
      const pages: PdfPage[] = [];
      
      for (let i = 1; i <= this.totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.2 });
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        await page.render({
          canvasContext: context,
          viewport: viewport
        }).promise;
        
        this.renderedPages.push({ pageNum: i, canvas });
        pages.push({ pageNum: i, canvas, measurements: [] });
        
        setTimeout(() => {
          const domCanvas = document.getElementById(`pdf-canvas-${i}`) as HTMLCanvasElement;
          if (domCanvas && context) {
            domCanvas.width = canvas.width;
            domCanvas.height = canvas.height;
            const domContext = domCanvas.getContext('2d');
            if (domContext) {
              domContext.drawImage(canvas, 0, 0);
            }
          }
        }, 100);
      }
      
      this.drawingService.setPdfPages(pages);
    } catch (err) {
      this.error = 'Failed to load PDF';
      console.error('PDF loading error:', err);
    } finally {
      this.loading = false;
    }
  }
  
  selectPage(pageNum: number) {
    this.drawingService.setCurrentPage(pageNum);
    this.pageSelected.emit(pageNum);
  }
  
  trackByPageNum(index: number, item: any) {
    return item.pageNum;
  }
}