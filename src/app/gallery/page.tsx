'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import PlushCard from '@/components/PlushCard';
import SearchBar from '@/components/SearchBar';
import RandomPickModal from '@/components/RandomPick';
import { Button } from '@/components/ui/button';
import { Dice5 } from 'lucide-react';
import type { PlushToy } from '@/lib/types';

function GalleryContent() {
  const [plushes, setPlushes] = useState<PlushToy[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [allSpecies, setAllSpecies] = useState<string[]>([]);
  const [showRandom, setShowRandom] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get('random') === 'true') {
      setShowRandom(true);
    }
  }, [searchParams]);

  const fetchPlushes = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    let query = supabase.from('plush_toys').select('*').order('created_at', { ascending: false });

    if (search) {
      query = query.or(`name.ilike.%${search}%,species.ilike.%${search}%`);
    }
    if (speciesFilter) {
      query = query.eq('species', speciesFilter);
    }

    const { data } = await query;
    setPlushes((data as PlushToy[]) || []);
    setLoading(false);
  }, [search, speciesFilter]);

  useEffect(() => {
    fetchPlushes();
  }, [fetchPlushes]);

  // Load species list
  useEffect(() => {
    const loadSpecies = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('plush_toys').select('species');
      if (data) {
        const unique = [...new Set(data.map((d) => d.species))].sort();
        setAllSpecies(unique);
      }
    };
    loadSpecies();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">畫廊</h1>
        <Button variant="outline" size="sm" onClick={() => setShowRandom(true)}>
          <Dice5 className="h-4 w-4 mr-1" /> 隨機抽取
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar onSearch={setSearch} />
        </div>
        <select
          value={speciesFilter}
          onChange={(e) => setSpeciesFilter(e.target.value)}
          className="h-10 rounded-md border border-neutral-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
        >
          <option value="">所有品種</option>
          {allSpecies.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-12 text-neutral-500">載入中...</div>
      ) : plushes.length === 0 ? (
        <div className="text-center py-12 text-neutral-500">
          {search || speciesFilter ? '沒有找到匹配的公仔' : '還沒有公仔，去新增一只吧！'}
        </div>
      ) : (
        <>
          <p className="text-sm text-neutral-500">共 {plushes.length} 只</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {plushes.map((plush) => (
              <PlushCard key={plush.id} plush={plush} />
            ))}
          </div>
        </>
      )}

      {/* Random Pick Modal */}
      <RandomPickModal open={showRandom} onClose={() => setShowRandom(false)} plushes={plushes} />
    </div>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-neutral-500">載入中...</div>}>
      <GalleryContent />
    </Suspense>
  );
}
