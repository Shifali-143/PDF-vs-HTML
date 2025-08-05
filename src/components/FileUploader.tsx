import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, File } from 'lucide-react';
import { UploadedFile } from '../types';

interface FileUploaderProps {
  onFileUpload: (file: UploadedFile, type: 'pdf' | 'html') => void;
  acceptedTypes: string[];
  fileType: 'pdf' | 'html';
  uploadedFile?: UploadedFile;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFileUpload,
  acceptedTypes,
  fileType,
  uploadedFile
}) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const uploadedFile: UploadedFile = {
        file,
        url: URL.createObjectURL(file)
      };

      if (fileType === 'html') {
        const reader = new FileReader();
        reader.onload = (e) => {
          uploadedFile.content = e.target?.result as string;
          onFileUpload(uploadedFile, fileType);
        };
        reader.readAsText(file);
      } else {
        onFileUpload(uploadedFile, fileType);
      }
    }
  }, [onFileUpload, fileType]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>),
    multiple: false
  });

  const Icon = fileType === 'pdf' ? File : FileText;

  return (
    <div
      {...getRootProps()}
      className={`
        border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200
        ${isDragActive 
          ? 'border-blue-500 bg-blue-50' 
          : uploadedFile 
            ? 'border-green-500 bg-green-50' 
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }
      `}
    >
      <input {...getInputProps()} />
      <Icon className={`mx-auto h-12 w-12 mb-4 ${
        uploadedFile ? 'text-green-600' : 'text-gray-400'
      }`} />
      
      {uploadedFile ? (
        <div>
          <p className="text-lg font-medium text-green-700 mb-2">
            {uploadedFile.file.name}
          </p>
          <p className="text-sm text-green-600">
            File uploaded successfully
          </p>
        </div>
      ) : (
        <div>
          <p className="text-lg font-medium text-gray-700 mb-2">
            Upload {fileType.toUpperCase()} File
          </p>
          <p className="text-sm text-gray-500">
            {isDragActive 
              ? `Drop the ${fileType} file here...`
              : `Drag & drop a ${fileType} file here, or click to select`
            }
          </p>
        </div>
      )}
    </div>
  );
};