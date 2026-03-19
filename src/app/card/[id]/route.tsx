import { ImageResponse } from 'next/og';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import type { PlushToy } from '@/lib/types';

export const runtime = 'edge';

function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('zh-TW', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  });
}

function getPhotoUrl(publicId: string | null): string {
  if (!publicId) return '';
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  return `https://res.cloudinary.com/${cloudName}/image/upload/w_200,h_200,c_fill,q_auto/${publicId}`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from('plush_toys').select('*').eq('id', id).single();

  if (!data) {
    return new Response('Not found', { status: 404 });
  }

  const plush = data as PlushToy;
  const photoUrl = getPhotoUrl(plush.photo_front);

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '600px',
          height: '400px',
          backgroundColor: 'white',
          borderRadius: '16px',
          overflow: 'hidden',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Top accent */}
        <div style={{ display: 'flex', height: '6px', background: 'linear-gradient(to right, #262626, #737373, #a3a3a3)' }} />

        <div style={{ display: 'flex', flex: 1, padding: '24px' }}>
          {/* Photo */}
          <div style={{ display: 'flex', flexShrink: 0, marginRight: '24px' }}>
            {photoUrl ? (
              <img
                src={photoUrl}
                width={180}
                height={180}
                style={{ borderRadius: '12px', objectFit: 'cover' }}
              />
            ) : (
              <div
                style={{
                  display: 'flex',
                  width: '180px',
                  height: '180px',
                  borderRadius: '12px',
                  backgroundColor: '#f5f5f5',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '48px',
                  color: '#d4d4d4',
                }}
              >
                ?
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '28px', fontWeight: 700, color: '#171717' }}>{plush.name}</span>
                <span style={{
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  color: '#a3a3a3',
                  backgroundColor: '#fafafa',
                  padding: '4px 8px',
                  borderRadius: '4px',
                }}>
                  {plush.id_number}
                </span>
              </div>
              <span style={{ fontSize: '14px', color: '#737373', marginTop: '2px' }}>{plush.species}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', marginTop: '12px' }}>
              {plush.birthday && (
                <div style={{ display: 'flex' }}>
                  <span style={{ color: '#a3a3a3', width: '70px' }}>生日</span>
                  <span style={{ color: '#525252' }}>{formatDate(plush.birthday)}</span>
                </div>
              )}
              {plush.origin && (
                <div style={{ display: 'flex' }}>
                  <span style={{ color: '#a3a3a3', width: '70px' }}>戶籍</span>
                  <span style={{ color: '#525252' }}>{plush.origin}</span>
                </div>
              )}
              {(plush.height_cm || plush.weight_g) && (
                <div style={{ display: 'flex' }}>
                  <span style={{ color: '#a3a3a3', width: '70px' }}>身高/體重</span>
                  <span style={{ color: '#525252' }}>
                    {plush.height_cm ? `${plush.height_cm}cm` : '-'} / {plush.weight_g ? `${plush.weight_g}g` : '-'}
                  </span>
                </div>
              )}
              {plush.acquired_date && (
                <div style={{ display: 'flex' }}>
                  <span style={{ color: '#a3a3a3', width: '70px' }}>入住日期</span>
                  <span style={{ color: '#525252' }}>{formatDate(plush.acquired_date)}</span>
                </div>
              )}
              {plush.source && (
                <div style={{ display: 'flex' }}>
                  <span style={{ color: '#a3a3a3', width: '70px' }}>來源</span>
                  <span style={{ color: '#525252' }}>{plush.source}</span>
                </div>
              )}
            </div>

            {/* Tags */}
            {plush.personality.length > 0 && (
              <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap' }}>
                {plush.personality.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: '10px',
                      backgroundColor: '#f5f5f5',
                      color: '#525252',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontWeight: 600,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom accent */}
        <div style={{ display: 'flex', height: '4px', background: 'linear-gradient(to right, #a3a3a3, #737373, #262626)' }} />
      </div>
    ),
    {
      width: 600,
      height: 400,
    }
  );
}
