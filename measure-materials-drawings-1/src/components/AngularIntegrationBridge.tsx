import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

interface CompatibilityItem {
  name: string;
  status: 'compatible' | 'partial' | 'info';
  description: string;
}

const AngularIntegrationBridge: React.FC = () => {
  const compatibilityItems: CompatibilityItem[] = [
    {
      name: 'PDF Processing',
      status: 'compatible',
      description: 'pdfjs-dist works in both React and Angular'
    },
    {
      name: 'Canvas Drawing',
      status: 'compatible', 
      description: 'HTML5 Canvas API is framework-agnostic'
    },
    {
      name: 'Measurement Logic',
      status: 'compatible',
      description: 'Pure TypeScript functions can be shared'
    },
    {
      name: 'UI Components',
      status: 'partial',
      description: 'Will need Angular Material equivalents'
    },
    {
      name: 'State Management',
      status: 'partial',
      description: 'Convert React Context to Angular Services'
    },
    {
      name: 'Styling',
      status: 'compatible',
      description: 'TailwindCSS works with Angular'
    }
  ];

  const getIcon = (status: string) => {
    switch (status) {
      case 'compatible': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'partial': return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default: return <Info className="h-4 w-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compatible': return 'bg-green-100 text-green-800';
      case 'partial': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Angular Integration Compatibility</CardTitle>
        <CardDescription>
          Analysis of React measurement app integration with your Suddeco Angular project
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {compatibilityItems.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                {getIcon(item.status)}
                <div>
                  <h4 className="font-medium">{item.name}</h4>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
              </div>
              <Badge className={getStatusColor(item.status)}>
                {item.status === 'compatible' ? 'Compatible' : 
                 item.status === 'partial' ? 'Needs Adaptation' : 'Info'}
              </Badge>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Integration Steps:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
            <li>Add pdfjs-dist to your Angular dependencies</li>
            <li>Convert React components to Angular components</li>
            <li>Replace React Context with Angular Services</li>
            <li>Adapt UI components to Angular Material</li>
            <li>Keep core measurement logic as shared utilities</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
};

export default AngularIntegrationBridge;