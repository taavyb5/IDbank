'use client';

import { getCloudinaryUrl } from '@/lib/utils';
import type { PlushToy } from '@/lib/types';

interface TurnaroundSheetProps {
  plush: PlushToy;
}

export default function TurnaroundSheet({ plush }: TurnaroundSheetProps) {
  const views = [
    { label: 'Front', photo: plush.photo_front },
    { label: 'Side', photo: plush.photo_side },
    { label: 'Back', photo: plush.photo_back },
  ];

  return (
    <div
      id={`turnaround-${plush.id}`}
      className="bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden"
      style={{ width: '1200px' }}
    >
      {/* Header */}
      <div className="px-8 py-4 border-b border-neutral-100 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{plush.name}</h2>
          <p className="text-sm text-neutral-500">
            {plush.species} | {plush.id_number}
          </p>
        </div>
        <div className="text-right text-xs text-neutral-400">
          {plush.height_cm && <p>H: {plush.height_cm}cm</p>}
          {plush.weight_g && <p>W: {plush.weight_g}g</p>}
        </div>
      </div>

      {/* Three views */}
      <div className="flex p-6 gap-6">
        {views.map(({ label, photo }) => (
          <div key={label} className="flex-1 text-center">
            {photo ? (
              <img
                src={getCloudinaryUrl(photo, { width: 350, height: 350, crop: 'fill' })}
                alt={`${plush.name} - ${label}`}
                className="w-full aspect-square object-cover rounded-lg border border-neutral-100"
              />
            ) : (
              <div className="w-full aspect-square rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-300 text-lg">
                No Photo
              </div>
            )}
            <p className="mt-2 text-sm font-medium text-neutral-600">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
