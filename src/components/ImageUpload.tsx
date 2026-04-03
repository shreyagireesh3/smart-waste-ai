import React, { useRef, useState } from 'react';
import { Camera, Image as ImageIcon, X, Upload } from 'lucide-react';
import { cn } from '../lib/utils';

interface ImageUploadProps {
  onImageSelect: (base64: string) => void;
  selectedImage: string | null;
  onClear: () => void;
  onOpenCamera: () => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelect, selectedImage, onClear, onOpenCamera }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full">
      {selectedImage ? (
        <div className="relative group rounded-xl overflow-hidden border-2 border-emerald-500/30 shadow-lg">
          <img 
            src={selectedImage} 
            alt="Selected waste" 
            className="w-full h-48 object-cover"
            referrerPolicy="no-referrer"
          />
          <button
            onClick={onClear}
            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "relative h-48 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200",
              isDragging 
                ? "border-emerald-500 bg-emerald-50" 
                : "border-slate-300 hover:border-emerald-400 hover:bg-slate-50"
            )}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 mb-3">
              <Upload size={24} />
            </div>
            <p className="text-sm font-medium text-slate-700">Upload Image</p>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG or WEBP</p>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenCamera();
            }}
            className="h-48 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 hover:border-emerald-400 hover:bg-slate-50"
          >
            <div className="p-3 bg-blue-100 rounded-full text-blue-600 mb-3">
              <Camera size={24} />
            </div>
            <p className="text-sm font-medium text-slate-700">Take Photo</p>
            <p className="text-xs text-slate-500 mt-1">Use Camera</p>
          </button>
        </div>
      )}
    </div>
  );
};
