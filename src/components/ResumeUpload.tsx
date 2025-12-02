import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, FileText } from 'lucide-react';

interface ResumeUploadProps {
  onUpload: (file: File) => void;
}

export const ResumeUpload = ({ onUpload }: ResumeUploadProps) => {
  const [dragActive, setDragActive] = useState(false);

  const handleFile = (file: File) => {
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (allowedTypes.includes(file.type)) {
      onUpload(file);
    } else {
      alert('Please upload a PDF, DOCX, or TXT file');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
        dragActive ? 'border-primary bg-muted/50' : 'border-muted-foreground/25'
      }`}
      onDragOver={(e) => e.preventDefault()}
      onDragEnter={() => setDragActive(true)}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
    >
      <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
      <p className="text-muted-foreground mb-4">
        Drag and drop your resume here, or click to browse
      </p>
      <Button variant="outline" onClick={() => document.getElementById('resume-upload')?.click()}>
        <Upload className="w-4 h-4 mr-2" />
        Choose File
      </Button>
      <input
        type="file"
        accept=".pdf,.docx,.txt"
        className="hidden"
        id="resume-upload"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  );
};