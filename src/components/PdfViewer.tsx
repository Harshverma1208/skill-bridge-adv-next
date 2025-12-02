import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, ZoomIn, ZoomOut } from 'lucide-react';

interface PdfViewerProps {
  file: File | null;
  fileUrl: string | null;
}

export const PdfViewer = ({ file, fileUrl }: PdfViewerProps) => {
  const [zoom, setZoom] = useState(100);

  if (!file || !fileUrl) {
    return (
      <Card className="glass-card border-glass-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            PDF Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-96 border-2 border-dashed border-muted-foreground/25 rounded-lg">
            <p className="text-muted-foreground">No PDF uploaded yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleDownload = () => {
    if (fileUrl) {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const zoomIn = () => setZoom((prev) => Math.min(prev + 10, 200));
  const zoomOut = () => setZoom((prev) => Math.max(prev - 10, 50));

  return (
    <Card className="glass-card border-glass-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            PDF Preview
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={zoomOut}
              disabled={zoom <= 50}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground min-w-[50px] text-center">
              {zoom}%
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={zoomIn}
              disabled={zoom >= 200}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden bg-muted/20">
          <div className="overflow-auto max-h-[600px] p-4" style={{ zoom: `${zoom}%` }}>
            <embed
              src={fileUrl}
              type="application/pdf"
              width="100%"
              height="600px"
              className="border-0"
              style={{ minHeight: '600px' }}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          {file.name} • {(file.size / 1024).toFixed(2)} KB
        </p>
      </CardContent>
    </Card>
  );
};







