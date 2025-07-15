import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingService } from '../../services/drawing.service';

@Component({
  selector: 'app-task-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex gap-2">
      <button 
        *ngFor="let task of tasks"
        (click)="selectTask(task.value)"
        [class.bg-blue-500]="currentTask === task.value"
        [class.text-white]="currentTask === task.value"
        [class.bg-gray-200]="currentTask !== task.value"
        class="px-3 py-1 rounded text-sm font-medium hover:bg-blue-400 hover:text-white transition-colors"
      >
        {{ task.label }}
      </button>
    </div>
  `
})
export class TaskSelectorComponent {
  tasks = [
    { value: 'flooring', label: 'Flooring' },
    { value: 'walls', label: 'Walls' },
    { value: 'ceiling', label: 'Ceiling' },
    { value: 'general', label: 'General' }
  ];
  
  currentTask = 'flooring';

  constructor(private drawingService: DrawingService) {
    this.drawingService.currentTask$.subscribe(task => {
      this.currentTask = task;
    });
  }

  selectTask(task: string) {
    this.drawingService.setCurrentTask(task);
  }
}