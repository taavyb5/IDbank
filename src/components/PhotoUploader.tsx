'use client';

import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET, CLOUDINARY_FOLDER } from '@/lib/cloudinary';
import { getCloudinaryUrl } from '@/lib/utils';

interface PhotoUploaderProps {
  label: string;
  value: string | null;
  onChange: (publicId: string | null) => void;
}

export default function PhotoUploader({ label, value, onChange }: PhotoUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleUpload = async (file: File) => {
    if (!CLOUDINARY_CLOUD_NAME || CLOUDINARY_CLOUD_NAME === 'placeholder') {
      alert('請先配置 Cloudinary Cloud Name（在 .env.local 中）');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', CLOUDINARY_FOLDER);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
      );
      const data = await res.json();
      if (data.public_id) {
        onChange(data.public_id);
      } else {
        alert('上傳失敗：' + (data.error?.message || '未知錯誤'));
      }
    } catch {
      alert('上傳失敗，請檢查網絡連接');
    } finally {
      setUploading(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) handleUpload(file);
  };

  if (value) {
    return (
      <div className="space-y-1">
        <p className="text-sm font-medium">{label}</p>
        <div className="relative inline-block">
          <img
            src={getCloudinaryUrl(value, { width: 200, height: 200, crop: 'fill' })}
            alt={label}
            className="h-32 w-32 rounded-lg object-cover border border-neutral-200"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <p className="text-sm font-medium">{label}</p>
      <label
        className={`flex h-32 w-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
          dragOver ? 'border-neutral-400 bg-neutral-100' : 'border-neutral-300 hover:border-neutral-400'
        } ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <Upload className="h-6 w-6 text-neutral-400 mb-1" />
        <span className="text-xs text-neutral-500">
          {uploading ? '上傳中...' : '點擊或拖放'}
        </span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileInput}
          disabled={uploading}
        />
      </label>
    </div>
  );
}
