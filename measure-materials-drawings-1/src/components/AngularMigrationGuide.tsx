import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Code, FileText, Settings, Zap } from 'lucide-react';

const AngularMigrationGuide: React.FC = () => {
  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Angular Migration Guide
          </CardTitle>
          <CardDescription>
            Step-by-step guide to integrate React measurement features into your Suddeco Angular project
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="dependencies" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
          <TabsTrigger value="components">Components</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="integration">Integration</TabsTrigger>
        </TabsList>

        <TabsContent value="dependencies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-4 w-4" />
                Package Dependencies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Add to your Angular package.json:</h4>
                  <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
{`"pdfjs-dist": "^4.0.379",
"@types/pdfjs-dist": "^2.10.378"`}
                  </pre>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Already Compatible:</h4>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">@angular/material</Badge>
                    <Badge variant="outline">tailwindcss</Badge>
                    <Badge variant="outline">rxjs</Badge>
                    <Badge variant="outline">typescript</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="components" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Component Migration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border rounded p-3">
                    <h4 className="font-semibold text-green-700 mb-2">React Component</h4>
                    <pre className="text-xs bg-gray-50 p-2 rounded">
{`const PdfConverter = () => {
  const [pages, setPages] = useState([]);
  // Component logic
  return <div>...</div>;
};`}
                    </pre>
                  </div>
                  <div className="border rounded p-3">
                    <h4 className="font-semibold text-blue-700 mb-2">Angular Component</h4>
                    <pre className="text-xs bg-gray-50 p-2 rounded">
{`@Component({
  selector: 'app-pdf-converter',
  template: '<div>...</div>'
})
export class PdfConverterComponent {
  pages: string[] = [];
  // Component logic
}`}
                    </pre>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Service Architecture
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Create Angular Services:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><code>PdfProcessingService</code> - Handle PDF to image conversion</li>
                    <li><code>MeasurementService</code> - Manage drawing and calculations</li>
                    <li><code>ScaleCalibrationService</code> - Handle scale settings</li>
                    <li><code>DrawingStateService</code> - Manage canvas state</li>
                  </ul>
                </div>
                <div className="bg-blue-50 p-3 rounded">
                  <h5 className="font-medium text-blue-900 mb-1">Service Example:</h5>
                  <pre className="text-xs text-blue-800">
{`@Injectable({ providedIn: 'root' })
export class PdfProcessingService {
  async convertPdfToImages(file: File): Promise<string[]> {
    // PDF conversion logic
  }
}`}
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integration" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Integration Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  'Install pdfjs-dist dependency',
                  'Create PDF processing service',
                  'Convert React components to Angular',
                  'Implement measurement logic in services',
                  'Add canvas drawing components',
                  'Integrate with existing Angular Material UI',
                  'Test PDF upload and conversion',
                  'Verify measurement accuracy'
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AngularMigrationGuide;