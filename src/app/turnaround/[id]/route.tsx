import { ImageResponse } from 'next/og';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import type { PlushToy } from '@/lib/types';

export const runtime = 'edge';

function getPhotoUrl(publicId: string | null): string {
  if (!publicId) return '';
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  return `https://res.cloudinary.com/${cloudName}/image/upload/w_350,h_350,c_fill,q_auto/${publicId}`;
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
  const views = [
    { label: 'Front', url: getPhotoUrl(plush.photo_front) },
    { label: 'Side', url: getPhotoUrl(plush.photo_side) },
    { label: 'Back', url: getPhotoUrl(plush.photo_back) },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '1200px',
          height: '500px',
          backgroundColor: 'white',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 32px',
          borderBottom: '1px solid #e5e5e5',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '22px', fontWeight: 700 }}>{plush.name}</span>
            <span style={{ fontSize: '13px', color: '#737373' }}>
              {plush.species} | {plush.id_number}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', color: '#a3a3a3', textAlign: 'right' }}>
            {plush.height_cm && <span>H: {plush.height_cm}cm</span>}
            {plush.weight_g && <span>W: {plush.weight_g}g</span>}
          </div>
        </div>

        {/* Three views */}
        <div style={{ display: 'flex', flex: 1, padding: '24px', gap: '24px' }}>
          {views.map(({ label, url }) => (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', flex: 1, alignItems: 'center' }}>
              {url ? (
                <img src={url} width={320} height={320} style={{ borderRadius: '12px', objectFit: 'cover' }} />
              ) : (
                <div style={{
                  display: 'flex',
                  width: '320px',
                  height: '320px',
                  borderRadius: '12px',
                  backgroundColor: '#f5f5f5',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#d4d4d4',
                  fontSize: '18px',
                }}>
                  No Photo
                </div>
              )}
              <span style={{ marginTop: '8px', fontSize: '13px', fontWeight: 500, color: '#525252' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 500,
    }
  );
}
