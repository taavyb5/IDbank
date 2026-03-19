import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { getCloudinaryUrl, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Edit, Download, Trash2, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import DeletePlushButton from '@/components/DeletePlushButton';
import type { PlushToy } from '@/lib/types';

export default async function PlushDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: plush } = await supabase
    .from('plush_toys')
    .select('*')
    .eq('id', id)
    .single();

  if (!plush) notFound();

  const toy = plush as PlushToy;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/gallery" className="text-neutral-500 hover:text-neutral-900">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold">{toy.name}</h1>
        <span className="text-sm text-neutral-500 font-mono">{toy.id_number}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Photos */}
        <div className="lg:col-span-1 space-y-4">
          {toy.photo_front ? (
            <img
              src={getCloudinaryUrl(toy.photo_front, { width: 400, height: 400, crop: 'fill' })}
              alt={toy.name}
              className="w-full rounded-lg border border-neutral-200"
            />
          ) : (
            <div className="w-full aspect-square rounded-lg border border-neutral-200 bg-neutral-100 flex items-center justify-center">
              <ImageIcon className="h-12 w-12 text-neutral-300" />
            </div>
          )}
          <div className="flex gap-2">
            {toy.photo_side && (
              <img
                src={getCloudinaryUrl(toy.photo_side, { width: 120, height: 120, crop: 'fill' })}
                alt="側面"
                className="h-20 w-20 rounded-md border border-neutral-200 object-cover"
              />
            )}
            {toy.photo_back && (
              <img
                src={getCloudinaryUrl(toy.photo_back, { width: 120, height: 120, crop: 'fill' })}
                alt="背面"
                className="h-20 w-20 rounded-md border border-neutral-200 object-cover"
              />
            )}
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardContent className="pt-6">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <InfoRow label="品種" value={toy.species} />
                <InfoRow label="生日" value={formatDate(toy.birthday)} />
                <InfoRow label="戶籍" value={toy.origin || '-'} />
                <InfoRow label="身高" value={toy.height_cm ? `${toy.height_cm} cm` : '-'} />
                <InfoRow label="體重" value={toy.weight_g ? `${toy.weight_g} g` : '-'} />
                <InfoRow label="入住日期" value={formatDate(toy.acquired_date)} />
                <InfoRow label="來源" value={toy.source || '-'} />
              </dl>

              {toy.personality.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-neutral-500 mb-2">性格標籤</p>
                  <div className="flex flex-wrap gap-1.5">
                    {toy.personality.map((tag) => (
                      <Badge key={tag} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {toy.notes && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-neutral-500 mb-1">備註</p>
                  <p className="text-sm text-neutral-700 whitespace-pre-wrap">{toy.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <Link href={`/plush/${toy.id}/edit`}>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-1" /> 編輯
              </Button>
            </Link>
            <a href={`/card/${toy.id}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-1" /> 下載身份證
              </Button>
            </a>
            {(toy.photo_front && toy.photo_side && toy.photo_back) && (
              <a href={`/turnaround/${toy.id}`} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <ImageIcon className="h-4 w-4 mr-1" /> 裂變圖
                </Button>
              </a>
            )}
            <DeletePlushButton id={toy.id} name={toy.name} />
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="font-medium text-neutral-500">{label}</dt>
      <dd className="text-neutral-900">{value}</dd>
    </>
  );
}
