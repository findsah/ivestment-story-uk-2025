import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingService, PdfPage } from '../../services/drawing.service';

@Component({
  selector: 'app-pdf-page-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="pdfPages.length > 0" class="bg-white border rounded-lg p-4 mb-4">
      <h3 class="text-lg font-semibold mb-3">PDF Pages</h3>
      
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <div *ngFor="let page of pdfPages" 
             class="border rounded-lg p-2 cursor-pointer transition-all"
             [class.border-blue-500]="page.pageNum === currentPage"
             [class.bg-blue-50]="page.pageNum === currentPage"
             (click)="selectPage(page.pageNum)">
          
          <div class="text-xs font-medium mb-2 text-center">
            Page {{ page.pageNum }}
          </div>
          
          <div class="aspect-[3/4] bg-gray-100 rounded flex items-center justify-center">
            <canvas [id]="'thumb-' + page.pageNum" 
                    class="max-w-full max-h-full rounded"
                    [width]="100"
                    [height]="133">
            </canvas>
          </div>
          
          <div class="text-xs text-gray-500 mt-1 text-center">
            {{ getMeasurementCount(page.pageNum) }} measurements
          </div>
        </div>
      </div>
      
      <div class="mt-3 text-sm text-gray-600">
        Selected: Page {{ currentPage }} of {{ pdfPages.length }}
      </div>
    </div>
  `
})
export class PdfPageSelectorComponent implements OnInit {
  pdfPages: PdfPage[] = [];
  currentPage = 1;

  constructor(private drawingService: DrawingService) {}

  ngOnInit() {
    this.drawingService.pdfPages$.subscribe(pages => {
      this.pdfPages = pages;
      this.renderThumbnails();
    });
    
    this.drawingService.currentPage$.subscribe(page => {
      this.currentPage = page;
    });
  }

  selectPage(pageNum: number) {
    this.drawingService.setCurrentPage(pageNum);
  }

  getMeasurementCount(pageNum: number): number {
    return this.drawingService.getMeasurementsForPage(pageNum).length;
  }

  private renderThumbnails() {
    setTimeout(() => {
      this.pdfPages.forEach(page => {
        const thumbCanvas = document.getElementById(`thumb-${page.pageNum}`) as HTMLCanvasElement;
        if (thumbCanvas && page.canvas) {
          const ctx = thumbCanvas.getContext('2d');
          if (ctx) {
            const scale = Math.min(100 / page.canvas.width, 133 / page.canvas.height);
            const width = page.canvas.width * scale;
            const height = page.canvas.height * scale;
            
            thumbCanvas.width = width;
            thumbCanvas.height = height;
            
            ctx.drawImage(page.canvas, 0, 0, width, height);
          }
        }
      });
    }, 100);
  }
}