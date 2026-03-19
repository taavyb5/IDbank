'use client';

import { getCloudinaryUrl, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import type { PlushToy } from '@/lib/types';

interface IDCardPreviewProps {
  plush: PlushToy;
}

export default function IDCardPreview({ plush }: IDCardPreviewProps) {
  return (
    <div
      id={`id-card-${plush.id}`}
      className="relative w-[600px] h-[400px] bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden"
      style={{ fontFamily: 'system-ui, sans-serif' }}
    >
      {/* Top accent bar */}
      <div className="h-2 bg-gradient-to-r from-neutral-800 via-neutral-600 to-neutral-400" />

      <div className="flex h-[calc(100%-8px)] p-6">
        {/* Photo */}
        <div className="flex-shrink-0 mr-6">
          {plush.photo_front ? (
            <img
              src={getCloudinaryUrl(plush.photo_front, { width: 200, height: 200, crop: 'fill' })}
              alt={plush.name}
              className="w-[180px] h-[180px] rounded-lg object-cover border border-neutral-100"
            />
          ) : (
            <div className="w-[180px] h-[180px] rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-300 text-4xl">
              ?
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 flex flex-col justify-between min-w-0">
          {/* Header */}
          <div>
            <div className="flex items-start justify-between">
              <h2 className="text-2xl font-bold text-neutral-900 truncate">{plush.name}</h2>
              <span className="text-xs font-mono text-neutral-400 bg-neutral-50 px-2 py-1 rounded shrink-0 ml-2">
                {plush.id_number}
              </span>
            </div>
            <p className="text-sm text-neutral-500 mt-0.5">{plush.species}</p>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs mt-3">
            {plush.birthday && (
              <>
                <span className="text-neutral-400">生日</span>
                <span className="text-neutral-700">{formatDate(plush.birthday)}</span>
              </>
            )}
            {plush.origin && (
              <>
                <span className="text-neutral-400">戶籍</span>
                <span className="text-neutral-700">{plush.origin}</span>
              </>
            )}
            {(plush.height_cm || plush.weight_g) && (
              <>
                <span className="text-neutral-400">身高/體重</span>
                <span className="text-neutral-700">
                  {plush.height_cm ? `${plush.height_cm}cm` : '-'}
                  {' / '}
                  {plush.weight_g ? `${plush.weight_g}g` : '-'}
                </span>
              </>
            )}
            {plush.acquired_date && (
              <>
                <span className="text-neutral-400">入住日期</span>
                <span className="text-neutral-700">{formatDate(plush.acquired_date)}</span>
              </>
            )}
            {plush.source && (
              <>
                <span className="text-neutral-400">來源</span>
                <span className="text-neutral-700 truncate">{plush.source}</span>
              </>
            )}
          </div>

          {/* Tags */}
          {plush.personality.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {plush.personality.slice(0, 5).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-neutral-400 via-neutral-600 to-neutral-800" />
    </div>
  );
}
