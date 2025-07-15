import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingService } from '../../services/drawing.service';
import { Area } from '../../models/area.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-materials-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-4 bg-white rounded-lg shadow-sm border h-full">
      <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
        🧱 Materials List
      </h3>
      
      <div *ngIf="areas.length === 0" class="text-gray-500 text-center py-8">
        <div class="text-4xl mb-2">📋</div>
        <p>No areas to calculate materials</p>
        <p class="text-sm">Measure some areas first</p>
      </div>
      
      <div *ngIf="areas.length > 0" class="space-y-4">
        <!-- Project Summary -->
        <div class="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          <h4 class="font-semibold text-blue-900 mb-2">Project Summary</h4>
          <div class="grid grid-cols-2 gap-2 text-sm">
            <div class="text-blue-700">
              <span class="font-medium">Total Areas:</span> {{ areas.length }}
            </div>
            <div class="text-blue-700">
              <span class="font-medium">Total Size:</span> {{ getTotalArea() }}px²
            </div>
          </div>
        </div>
        
        <!-- Materials by Area -->
        <div class="space-y-3">
          <div 
            *ngFor="let area of areas"
            class="p-3 border rounded-lg hover:bg-gray-50"
          >
            <div class="flex items-center gap-2 mb-2">
              <div 
                class="w-3 h-3 rounded"
                [style.background-color]="area.color"
              ></div>
              <span class="font-medium">{{ area.name }}</span>
              <span class="text-xs px-2 py-1 rounded" 
                   [style.background-color]="area.color + '20'"
                   [style.color]="area.color">
                {{ area.type }}
              </span>
            </div>
            
            <div class="text-sm space-y-1 ml-5">
              <div class="flex justify-between">
                <span class="text-gray-600">Floor Area:</span>
                <span class="font-mono">{{ area.measurements?.area }}px²</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Flooring:</span>
                <span class="font-mono">{{ getFlooringAmount(area) }} m²</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Paint:</span>
                <span class="font-mono">{{ getPaintAmount(area) }} L</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Baseboards:</span>
                <span class="font-mono">{{ getBaseboardAmount(area) }} m</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Cost Breakdown -->
        <div class="p-3 bg-gray-50 rounded-lg">
          <h4 class="font-medium mb-2">Estimated Costs</h4>
          <div class="text-sm space-y-1">
            <div class="flex justify-between">
              <span>Flooring ({{ getTotalFlooring() }} m²):</span>
              <span class="font-mono">${{ (getTotalFlooring() * 25).toFixed(2) }}</span>
            </div>
            <div class="flex justify-between">
              <span>Paint ({{ getTotalPaint() }} L):</span>
              <span class="font-mono">${{ (getTotalPaint() * 35).toFixed(2) }}</span>
            </div>
            <div class="flex justify-between">
              <span>Baseboards ({{ getTotalBaseboards() }} m):</span>
              <span class="font-mono">${{ (getTotalBaseboards() * 15).toFixed(2) }}</span>
            </div>
            <div class="border-t pt-1 mt-2 font-medium flex justify-between">
              <span>Total Estimate:</span>
              <span class="font-mono">${{ getTotalCost().toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class MaterialsListComponent implements OnDestroy {
  areas: Area[] = [];
  private destroy$ = new Subject<void>();

  constructor(private drawingService: DrawingService) {
    this.drawingService.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.areas = state.areas;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getTotalArea(): number {
    return this.areas.reduce((sum, area) => sum + (area.measurements?.area || 0), 0);
  }

  getFlooringAmount(area: Area): number {
    return Math.ceil((area.measurements?.area || 0) / 10000); // Convert px² to m² estimate
  }

  getPaintAmount(area: Area): number {
    return Math.ceil((area.measurements?.perimeter || 0) / 100); // Estimate paint needed
  }

  getBaseboardAmount(area: Area): number {
    return Math.ceil((area.measurements?.perimeter || 0) / 100); // Convert to meters estimate
  }

  getTotalFlooring(): number {
    return this.areas.reduce((sum, area) => sum + this.getFlooringAmount(area), 0);
  }

  getTotalPaint(): number {
    return this.areas.reduce((sum, area) => sum + this.getPaintAmount(area), 0);
  }

  getTotalBaseboards(): number {
    return this.areas.reduce((sum, area) => sum + this.getBaseboardAmount(area), 0);
  }

  getTotalCost(): number {
    return (this.getTotalFlooring() * 25) + (this.getTotalPaint() * 35) + (this.getTotalBaseboards() * 15);
  }
}