import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ConvertedPage } from '../components/pdf-to-image-converter/pdf-to-image-converter.component';

export interface Measurement {
  id: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
  distance: number;
  realDistance: number;
  width?: number;
  length?: number;
  height?: number;
  area?: number;
  pageNum?: number;
}

export interface PdfPage {
  pageNum: number;
  canvas: HTMLCanvasElement;
  measurements: Measurement[];
}

@Injectable({
  providedIn: 'root'
})
export class DrawingService {
  private currentDrawing: File | null = null;
  private measurementsSubject = new BehaviorSubject<Measurement[]>([]);
  private scaleSubject = new BehaviorSubject<number>(1);
  private currentTaskSubject = new BehaviorSubject<string>('flooring');
  private pdfPagesSubject = new BehaviorSubject<PdfPage[]>([]);
  private currentPageSubject = new BehaviorSubject<number>(1);
  private isPdfSubject = new BehaviorSubject<boolean>(false);
  private convertedImagesSubject = new BehaviorSubject<ConvertedPage[]>([]);
  private currentImagePageSubject = new BehaviorSubject<ConvertedPage | null>(null);
  
  public measurements$ = this.measurementsSubject.asObservable();
  public scale$ = this.scaleSubject.asObservable();
  public currentTask$ = this.currentTaskSubject.asObservable();
  public pdfPages$ = this.pdfPagesSubject.asObservable();
  public currentPage$ = this.currentPageSubject.asObservable();
  public isPdf$ = this.isPdfSubject.asObservable();
  public convertedImages$ = this.convertedImagesSubject.asObservable();
  public currentImagePage$ = this.currentImagePageSubject.asObservable();
  
  public currentTool = 'line';

  setCurrentDrawing(file: File) {
    this.currentDrawing = file;
    this.isPdfSubject.next(file.type === 'application/pdf');
    if (file.type !== 'application/pdf') {
      this.pdfPagesSubject.next([]);
      this.currentPageSubject.next(1);
      this.convertedImagesSubject.next([]);
      this.currentImagePageSubject.next(null);
    }
  }

  getCurrentDrawing(): File | null {
    return this.currentDrawing;
  }

  setTool(tool: string) {
    this.currentTool = tool;
  }

  addMeasurement(measurement: Measurement) {
    const current = this.measurementsSubject.value;
    const currentPage = this.getCurrentPageNumber();
    const measurementWithPage = { ...measurement, pageNum: currentPage };
    this.measurementsSubject.next([...current, measurementWithPage]);
  }

  updateMeasurement(updatedMeasurement: Measurement) {
    const current = this.measurementsSubject.value;
    const index = current.findIndex(m => m.id === updatedMeasurement.id);
    if (index !== -1) {
      current[index] = updatedMeasurement;
      this.measurementsSubject.next([...current]);
    }
  }

  deleteMeasurement(id: string) {
    const current = this.measurementsSubject.value;
    this.measurementsSubject.next(current.filter(m => m.id !== id));
  }

  getMeasurements(): Measurement[] {
    return this.measurementsSubject.value;
  }

  getMeasurementsForPage(pageNum: number): Measurement[] {
    return this.measurementsSubject.value.filter(m => m.pageNum === pageNum);
  }

  clearMeasurements() {
    this.measurementsSubject.next([]);
  }

  setScale(scale: number) {
    this.scaleSubject.next(scale);
    const current = this.measurementsSubject.value;
    const updated = current.map(m => ({
      ...m,
      realDistance: m.distance * scale
    }));
    this.measurementsSubject.next(updated);
  }

  getScale(): number {
    return this.scaleSubject.value;
  }

  setCurrentTask(task: string) {
    this.currentTaskSubject.next(task);
  }

  getCurrentTask(): string {
    return this.currentTaskSubject.value;
  }

  setPdfPages(pages: PdfPage[]) {
    this.pdfPagesSubject.next(pages);
  }

  getPdfPages(): PdfPage[] {
    return this.pdfPagesSubject.value;
  }

  setCurrentPage(pageNum: number) {
    this.currentPageSubject.next(pageNum);
  }

  getCurrentPage(): number {
    return this.currentPageSubject.value;
  }

  getIsPdf(): boolean {
    return this.isPdfSubject.value;
  }

  // New methods for converted images
  setConvertedImages(images: ConvertedPage[]) {
    this.convertedImagesSubject.next(images);
  }

  getConvertedImages(): ConvertedPage[] {
    return this.convertedImagesSubject.value;
  }

  setCurrentImagePage(page: ConvertedPage) {
    this.currentImagePageSubject.next(page);
  }

  getCurrentImagePage(): ConvertedPage | null {
    return this.currentImagePageSubject.value;
  }

  // Helper method to get current page number from either PDF or converted images
  getCurrentPageNumber(): number {
    const currentImagePage = this.getCurrentImagePage();
    if (currentImagePage) {
      return currentImagePage.pageNum;
    }
    return this.getCurrentPage();
  }

  // Check if we're working with converted images
  isUsingConvertedImages(): boolean {
    return this.getConvertedImages().length > 0;
  }
}