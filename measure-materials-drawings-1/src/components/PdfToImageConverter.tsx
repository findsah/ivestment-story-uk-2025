import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, Image, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface PdfToImageConverterProps {
  pdfFile: File;
  onConversionComplete: (imageFiles: File[]) => void;
  onCancel: () => void;
}

const PdfToImageConverter: React.FC<PdfToImageConverterProps> = ({
  pdfFile,
  onConversionComplete,
  onCancel
}) => {
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [convertedImages, setConvertedImages] = useState<File[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const convertPdfToImages = async () => {
    try {
      setIsConverting(true);
      setError(null);
      setProgress(10);

      // Load PDF.js dynamically
      const pdfjsLib = await import('pdfjs-dist');
      
      // Configure worker
      if (typeof window !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js';
      }

      setProgress(20);

      // Load PDF document
      const arrayBuffer = await pdfFile.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      
      setTotalPages(pdf.numPages);
      setProgress(30);

      const imageFiles: File[] = [];
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      if (!context) {
        throw new Error('Cannot create canvas context');
      }

      // Convert each page to image
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        setCurrentPage(pageNum);
        
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });
        
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        
        const renderContext = {
          canvasContext: context,
          viewport: viewport
        };
        
        await page.render(renderContext).promise;
        
        // Convert canvas to blob
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to create blob from canvas'));
            }
          }, 'image/png', 0.95);
        });
        
        // Create file from blob
        const baseName = pdfFile.name.replace(/\.pdf$/i, '');
        const imageFile = new File(
          [blob], 
          `${baseName}_page_${pageNum.toString().padStart(2, '0')}.png`,
          { type: 'image/png' }
        );
        
        imageFiles.push(imageFile);
        
        // Update progress
        const pageProgress = 30 + (pageNum / pdf.numPages) * 60;
        setProgress(Math.round(pageProgress));
      }

      setConvertedImages(imageFiles);
      setProgress(100);
      
      toast({
        title: 'Conversion Complete!',
        description: `Successfully converted ${pdf.numPages} pages to images`,
      });

    } catch (error) {
      console.error('PDF conversion error:', error);
      const errorMessage = error instanceof Error ? error.message : 'PDF conversion failed';
      setError(errorMessage);
      
      toast({
        title: 'Conversion Failed',
        description: errorMessage,
        variant: 'destructive'
      });
    } finally {
      setIsConverting(false);
    }
  };

  const handleUseImages = () => {
    onConversionComplete(convertedImages);
  };

  React.useEffect(() => {
    convertPdfToImages();
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          PDF to Image Conversion
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Converting: {pdfFile.name}</span>
            <span className="text-sm text-gray-500">
              {totalPages > 0 && `${currentPage}/${totalPages} pages`}
            </span>
          </div>
          
          <Progress value={progress} className="w-full" />
          
          <div className="text-center">
            {isConverting ? (
              <div className="flex items-center justify-center gap-2 text-blue-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Converting pages to images...</span>
              </div>
            ) : convertedImages.length > 0 ? (
              <div className="flex items-center justify-center gap-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Conversion complete!</span>
              </div>
            ) : null}
          </div>
        </div>

        {convertedImages.length > 0 && (
          <div className="space-y-3">
            <div className="text-sm font-medium">Converted Images:</div>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {convertedImages.map((file, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded">
                  <Image className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-green-800">{file.name}</span>
                  <span className="text-xs text-green-600 ml-auto">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          {convertedImages.length > 0 ? (
            <Button onClick={handleUseImages} className="flex-1">
              Use Converted Images ({convertedImages.length})
            </Button>
          ) : (
            <Button disabled className="flex-1">
              Converting...
            </Button>
          )}
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PdfToImageConverter;