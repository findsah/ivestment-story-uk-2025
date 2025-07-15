import { Routes } from '@angular/router';
import { UploadPageComponent } from './pages/upload-page/upload-page.component';
import { MeasurePageComponent } from './pages/measure-page/measure-page.component';

export const routes: Routes = [
  { path: '', component: UploadPageComponent },
  { path: 'measure', component: MeasurePageComponent },
  { path: '**', redirectTo: '' }
];