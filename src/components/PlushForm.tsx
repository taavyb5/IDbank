'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PhotoUploader from './PhotoUploader';
import TagInput from './TagInput';
import type { PlushToy } from '@/lib/types';

interface PlushFormProps {
  initialData?: PlushToy;
  mode: 'create' | 'edit';
}

const PERSONALITY_SUGGESTIONS = [
  '可愛', '呆萌', '調皮', '安靜', '懶散', '活潑',
  '溫柔', '霸氣', '害羞', '貪吃', '愛睡', '黏人',
  '圓滾滾', '毛茸茸', '軟綿綿', '胖嘟嘟',
];

export default function PlushForm({ initialData, mode }: PlushFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState(initialData?.name || '');
  const [species, setSpecies] = useState(initialData?.species || '');
  const [birthday, setBirthday] = useState(initialData?.birthday || '');
  const [origin, setOrigin] = useState(initialData?.origin || '');
  const [heightCm, setHeightCm] = useState(initialData?.height_cm?.toString() || '');
  const [weightG, setWeightG] = useState(initialData?.weight_g?.toString() || '');
  const [personality, setPersonality] = useState<string[]>(initialData?.personality || []);
  const [acquiredDate, setAcquiredDate] = useState(initialData?.acquired_date || '');
  const [source, setSource] = useState(initialData?.source || '');
  const [photoFront, setPhotoFront] = useState<string | null>(initialData?.photo_front || null);
  const [photoSide, setPhotoSide] = useState<string | null>(initialData?.photo_side || null);
  const [photoBack, setPhotoBack] = useState<string | null>(initialData?.photo_back || null);
  const [notes, setNotes] = useState(initialData?.notes || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const plushData = {
      name,
      species,
      birthday: birthday || null,
      origin: origin || null,
      height_cm: heightCm ? parseFloat(heightCm) : null,
      weight_g: weightG ? parseFloat(weightG) : null,
      personality,
      acquired_date: acquiredDate || null,
      source: source || null,
      photo_front: photoFront,
      photo_side: photoSide,
      photo_back: photoBack,
      notes: notes || null,
      ...(mode === 'create' ? { created_by: user?.id } : {}),
      updated_at: new Date().toISOString(),
    };

    let result;
    if (mode === 'create') {
      result = await supabase.from('plush_toys').insert(plushData).select().single();
    } else {
      result = await supabase
        .from('plush_toys')
        .update(plushData)
        .eq('id', initialData!.id)
        .select()
        .single();
    }

    if (result.error) {
      setError(result.error.message);
      setLoading(false);
    } else {
      router.push(`/plush/${result.data.id}`);
      router.refresh();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === 'create' ? '新增公仔' : `編輯 ${initialData?.name}`}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photos */}
          <div>
            <p className="text-sm font-medium mb-3">照片</p>
            <div className="flex flex-wrap gap-4">
              <PhotoUploader label="正面" value={photoFront} onChange={setPhotoFront} />
              <PhotoUploader label="側面" value={photoSide} onChange={setPhotoSide} />
              <PhotoUploader label="背面" value={photoBack} onChange={setPhotoBack} />
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">名字 *</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="species">品種/物種 *</Label>
              <Input id="species" value={species} onChange={(e) => setSpecies(e.target.value)} required placeholder="例如：熊、貓、兔子" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthday">生日</Label>
              <Input id="birthday" type="date" value={birthday} onChange={(e) => setBirthday(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="origin">戶籍</Label>
              <Input id="origin" value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="例如：東京、台北" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="height">身高 (cm)</Label>
              <Input id="height" type="number" step="0.1" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight">體重 (g)</Label>
              <Input id="weight" type="number" step="0.1" value={weightG} onChange={(e) => setWeightG(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="acquired">入住日期</Label>
              <Input id="acquired" type="date" value={acquiredDate} onChange={(e) => setAcquiredDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="source">來源</Label>
              <Input id="source" value={source} onChange={(e) => setSource(e.target.value)} placeholder="例如：寶可夢中心、網購" />
            </div>
          </div>

          {/* Personality Tags */}
          <div className="space-y-2">
            <Label>性格標籤</Label>
            <TagInput
              value={personality}
              onChange={setPersonality}
              suggestions={PERSONALITY_SUGGESTIONS}
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">備註</Label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="flex w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-1"
              placeholder="關於TA的小故事..."
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? '保存中...' : mode === 'create' ? '建立身份證' : '保存修改'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              取消
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
