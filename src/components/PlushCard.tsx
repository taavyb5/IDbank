import Link from 'next/link';
import { getCloudinaryUrl } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Image as ImageIcon } from 'lucide-react';
import type { PlushToy } from '@/lib/types';

export default function PlushCard({ plush }: { plush: PlushToy }) {
  return (
    <Link
      href={`/plush/${plush.id}`}
      className="group rounded-lg border border-neutral-200 bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-neutral-300 transition-all"
    >
      {plush.photo_front ? (
        <img
          src={getCloudinaryUrl(plush.photo_front, { width: 300, height: 300, crop: 'fill' })}
          alt={plush.name}
          className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-200"
        />
      ) : (
        <div className="w-full aspect-square bg-neutral-100 flex items-center justify-center">
          <ImageIcon className="h-10 w-10 text-neutral-300" />
        </div>
      )}
      <div className="p-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm truncate">{plush.name}</h3>
          <span className="text-[10px] font-mono text-neutral-400">{plush.id_number}</span>
        </div>
        <p className="text-xs text-neutral-500 mt-0.5">{plush.species}</p>
        {plush.personality.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {plush.personality.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
