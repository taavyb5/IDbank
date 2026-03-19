'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import PlushCard from '@/components/PlushCard';
import IDCardPreview from '@/components/IDCardPreview';
import { Button } from '@/components/ui/button';
import { Download, CheckSquare, Square } from 'lucide-react';
import type { PlushToy } from '@/lib/types';

export default function BatchExportPage() {
  const [plushes, setPlushes] = useState<PlushToy[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const renderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('plush_toys').select('*').order('id_number');
      setPlushes((data as PlushToy[]) || []);
      setLoading(false);
    };
    load();
  }, []);

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const toggleAll = () => {
    if (selected.size === plushes.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(plushes.map((p) => p.id)));
    }
  };

  const exportPDF = async () => {
    const selectedPlushes = plushes.filter((p) => selected.has(p.id));
    if (selectedPlushes.length === 0) return;

    setExporting(true);
    setProgress(0);

    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [600, 400] });

      for (let i = 0; i < selectedPlushes.length; i++) {
        const el = document.getElementById(`id-card-${selectedPlushes[i].id}`);
        if (!el) continue;

        const canvas = await html2canvas(el, { scale: 2, useCORS: true });
        const imgData = canvas.toDataURL('image/png');

        if (i > 0) pdf.addPage([600, 400], 'landscape');
        pdf.addImage(imgData, 'PNG', 0, 0, 600, 400);

        setProgress(Math.round(((i + 1) / selectedPlushes.length) * 100));
      }

      pdf.save('plush-id-cards.pdf');
    } catch (err) {
      alert('導出失敗：' + (err instanceof Error ? err.message : '未知錯誤'));
    } finally {
      setExporting(false);
      setProgress(0);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-neutral-500">載入中...</div>;
  }

  const selectedPlushes = plushes.filter((p) => selected.has(p.id));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">批量導出身份證</h1>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={toggleAll}>
            {selected.size === plushes.length ? (
              <><CheckSquare className="h-4 w-4 mr-1" /> 取消全選</>
            ) : (
              <><Square className="h-4 w-4 mr-1" /> 全選</>
            )}
          </Button>
          <Button
            size="sm"
            onClick={exportPDF}
            disabled={selected.size === 0 || exporting}
          >
            <Download className="h-4 w-4 mr-1" />
            {exporting ? `導出中 ${progress}%` : `導出 PDF (${selected.size})`}
          </Button>
        </div>
      </div>

      {exporting && (
        <div className="w-full bg-neutral-200 rounded-full h-2">
          <div
            className="bg-neutral-800 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Selection grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {plushes.map((plush) => (
          <div
            key={plush.id}
            className={`relative cursor-pointer rounded-lg transition-all ${
              selected.has(plush.id) ? 'ring-2 ring-neutral-900' : ''
            }`}
            onClick={() => toggleSelect(plush.id)}
          >
            <PlushCard plush={plush} />
            <div className="absolute top-2 right-2">
              {selected.has(plush.id) ? (
                <CheckSquare className="h-5 w-5 text-neutral-900 bg-white rounded" />
              ) : (
                <Square className="h-5 w-5 text-neutral-400 bg-white/80 rounded" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Hidden render area for PDF export */}
      <div ref={renderRef} className="fixed left-[-9999px] top-0">
        {selectedPlushes.map((plush) => (
          <IDCardPreview key={plush.id} plush={plush} />
        ))}
      </div>
    </div>
  );
}
