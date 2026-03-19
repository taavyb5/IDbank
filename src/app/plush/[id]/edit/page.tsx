import { notFound } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import PlushForm from '@/components/PlushForm';
import type { PlushToy } from '@/lib/types';

export default async function EditPlushPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: plush } = await supabase
    .from('plush_toys')
    .select('*')
    .eq('id', id)
    .single();

  if (!plush) notFound();

  return <PlushForm mode="edit" initialData={plush as PlushToy} />;
}
