import React, { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Grid, List } from 'lucide-react';

interface MultiDrawingViewerProps {
  onDrawingSelect: (index: number) => void;
  selectedIndex: number;
}

const MultiDrawingViewer: React.FC<MultiDrawingViewerProps> = ({
  onDrawingSelect,
  selectedIndex
}) => {
  const { uploadedFiles } = useAppContext();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  if (uploadedFiles.length <= 1) return null;

  const handlePrevious = () => {
    const newIndex = selectedIndex > 0 ? selectedIndex - 1 : uploadedFiles.length - 1;
    onDrawingSelect(newIndex);
  };

  const handleNext = () => {
    const newIndex = selectedIndex < uploadedFiles.length - 1 ? selectedIndex + 1 : 0;
    onDrawingSelect(newIndex);
  };

  return (
    <Card className="w-full mb-4">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Multiple Drawings ({uploadedFiles.length})</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <Button variant="outline" size="sm" onClick={handlePrevious}>
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <span className="text-sm text-gray-600">
            {selectedIndex + 1} of {uploadedFiles.length}
          </span>
          <Button variant="outline" size="sm" onClick={handleNext}>
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {uploadedFiles.map((file, index) => (
              <div
                key={file.id}
                className={`relative cursor-pointer border-2 rounded-lg overflow-hidden transition-all ${
                  index === selectedIndex
                    ? 'border-blue-500 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => onDrawingSelect(index)}
              >
                <img
                  src={file.url}
                  alt={file.name}
                  className="w-full h-24 object-cover"
                />
                <div className="p-2 bg-white">
                  <p className="text-xs truncate">{file.name}</p>
                </div>
                {index === selectedIndex && (
                  <div className="absolute top-1 right-1 bg-blue-500 text-white text-xs px-1 rounded">
                    Active
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {uploadedFiles.map((file, index) => (
              <div
                key={file.id}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                  index === selectedIndex
                    ? 'bg-blue-50 border border-blue-200'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
                onClick={() => onDrawingSelect(index)}
              >
                <img
                  src={file.url}
                  alt={file.name}
                  className="w-12 h-12 object-cover rounded"
                />
                <div className="flex-1">
                  <p className="font-medium text-sm">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                {index === selectedIndex && (
                  <div className="text-blue-500 text-sm font-medium">Active</div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MultiDrawingViewer;