import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, Image, X, Loader2, AlertCircle, FileText } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppContext } from '@/contexts/AppContext';
import PdfToImageConverter from './PdfToImageConverter';

const DrawingUpload: React.FC = () => {
  const { uploadedFiles, addUploadedFile, removeUploadedFile, clearUploadedFiles } = useAppContext();
  const [dragOver, setDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [showPdfConverter, setShowPdfConverter] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!file?.name) return 'No file selected';
    if (file.size === 0) return 'File is empty';
    if (file.size > 50 * 1024 * 1024) return 'File too large (max 50MB)';
    
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      return `Invalid file type. Supported: JPEG, PNG, GIF, WebP, PDF`;
    }
    return null;
  };

  const processFile = async (file: File) => {
    try {
      setError(null);
      setIsProcessing(true);
      setProcessingProgress(10);
      
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        toast({ title: "Upload Failed", description: validationError, variant: "destructive" });
        return;
      }
      
      setProcessingProgress(30);
      
      if (file.type === 'application/pdf') {
        setPdfFile(file);
        setShowPdfConverter(true);
        setProcessingProgress(100);
        return;
      }
      
      // Process image files
      const reader = new FileReader();
      await new Promise<void>((resolve, reject) => {
        reader.onload = () => resolve();
        reader.onerror = () => reject(new Error('Cannot read file'));
        reader.readAsDataURL(file);
      });
      
      setProcessingProgress(80);
      addUploadedFile(file);
      setProcessingProgress(100);
      
      toast({ title: "Success!", description: `${file.name} uploaded successfully` });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      setError(errorMessage);
      toast({ title: "Upload Failed", description: errorMessage, variant: "destructive" });
    } finally {
      setIsProcessing(false);
      setTimeout(() => setProcessingProgress(0), 2000);
    }
  };

  const handlePdfConversionComplete = (imageFiles: File[]) => {
    imageFiles.forEach(file => addUploadedFile(file));
    setShowPdfConverter(false);
    setPdfFile(null);
    toast({
      title: "PDF Converted!",
      description: `${imageFiles.length} pages converted to images`,
    });
  };

  const handlePdfConversionCancel = () => {
    setShowPdfConverter(false);
    setPdfFile(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) processFile(files[0]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (showPdfConverter && pdfFile) {
    return (
      <PdfToImageConverter
        pdfFile={pdfFile}
        onConversionComplete={handlePdfConversionComplete}
        onCancel={handlePdfConversionCancel}
      />
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Image className="h-5 w-5" />
          Upload Drawing or PDF
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {uploadedFiles.length > 0 ? (
          <div className="space-y-4">
            <div className="max-h-60 overflow-y-auto space-y-2">
              {uploadedFiles.map((uploadedFile) => (
                <div key={uploadedFile.id} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Image className="h-6 w-6 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800 text-sm">{uploadedFile.name}</p>
                      <p className="text-xs text-green-600">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeUploadedFile(uploadedFile.id)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
              >
                Upload Another
              </Button>
              <Button variant="outline" onClick={clearUploadedFiles} disabled={isProcessing}>
                Clear All
              </Button>
            </div>
          </div>
        ) : (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
              dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
            } ${isProcessing ? 'pointer-events-none opacity-50' : ''}`}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={(e) => { e.preventDefault(); setDragOver(false); }}
            onClick={() => !isProcessing && fileInputRef.current?.click()}
          >
            {isProcessing ? (
              <div className="space-y-4">
                <Loader2 className="mx-auto h-12 w-12 text-blue-500 animate-spin" />
                <div className="space-y-2">
                  <p className="text-lg font-medium">Processing...</p>
                  <Progress value={processingProgress} className="w-full max-w-md mx-auto" />
                  <p className="text-sm text-gray-500">{processingProgress}% complete</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-center gap-4 mb-4">
                  <Upload className={`h-8 w-8 ${dragOver ? 'text-blue-500' : 'text-gray-400'}`} />
                  <FileText className={`h-8 w-8 ${dragOver ? 'text-blue-500' : 'text-gray-400'}`} />
                </div>
                <p className="text-lg font-medium mb-2">
                  {dragOver ? 'Drop file here' : 'Upload your drawing or PDF'}
                </p>
                <p className="text-gray-500 mb-4">or click to browse</p>
                <p className="text-sm text-gray-400">
                  Images: JPEG, PNG, GIF, WebP (Max 10MB)<br/>
                  PDF: Multi-page supported (Max 50MB)
                </p>
              </>
            )}
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,application/pdf"
          className="hidden"
          onChange={handleFileSelect}
          disabled={isProcessing}
        />
      </CardContent>
    </Card>
  );
};

export default DrawingUpload;