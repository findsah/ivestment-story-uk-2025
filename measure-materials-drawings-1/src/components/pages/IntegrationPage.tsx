import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AngularIntegrationBridge from '@/components/AngularIntegrationBridge';
import AngularMigrationGuide from '@/components/AngularMigrationGuide';

const IntegrationPage: React.FC = () => {
  const navigate = useNavigate();

  const downloadAngularFiles = () => {
    // Create a sample Angular service file content
    const serviceContent = `import { Injectable } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';

@Injectable({
  providedIn: 'root'
})
export class PdfProcessingService {
  constructor() {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/pdf.worker.js';
  }

  async convertPdfToImages(file: File): Promise<string[]> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    const images: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      await page.render({ canvasContext: context, viewport }).promise;
      images.push(canvas.toDataURL('image/png'));
    }
    
    return images;
  }
}`;

    // Create and download the file
    const blob = new Blob([serviceContent], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pdf-processing.service.ts';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('/')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to App
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Suddeco Integration</h1>
              <p className="text-gray-600">Integrate measurement features into your Angular project</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button onClick={downloadAngularFiles} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Download Sample Files
            </Button>
            <Button variant="outline" asChild>
              <a 
                href="https://github.com/mozilla/pdf.js" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                PDF.js Docs
              </a>
            </Button>
          </div>
        </div>

        {/* Compatibility Analysis */}
        <AngularIntegrationBridge />

        {/* Migration Guide */}
        <AngularMigrationGuide />

        {/* Summary Card */}
        <Card>
          <CardHeader>
            <CardTitle>Integration Summary</CardTitle>
            <CardDescription>
              Your Suddeco Angular project is highly compatible with this measurement application
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">85%</div>
                <div className="text-sm text-green-700">Compatibility Score</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">3-5</div>
                <div className="text-sm text-blue-700">Days Integration Time</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">1</div>
                <div className="text-sm text-purple-700">New Dependency</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default IntegrationPage;