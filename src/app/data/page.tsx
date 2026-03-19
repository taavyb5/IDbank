'use client';

import { useState, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Upload, FileJson, FileSpreadsheet } from 'lucide-react';
import Papa from 'papaparse';
import type { PlushToy } from '@/lib/types';

export default function DataPage() {
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportJSON = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.from('plush_toys').select('*').order('id_number');
    if (error) { alert('導出失敗：' + error.message); return; }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'plush-id-bank-data.json');
  };

  const exportCSV = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.from('plush_toys').select('*').order('id_number');
    if (error) { alert('導出失敗：' + error.message); return; }

    const rows = (data as PlushToy[]).map((p) => ({
      id_number: p.id_number,
      name: p.name,
      species: p.species,
      birthday: p.birthday || '',
      origin: p.origin || '',
      height_cm: p.height_cm ?? '',
      weight_g: p.weight_g ?? '',
      personality: p.personality.join(';'),
      acquired_date: p.acquired_date || '',
      source: p.source || '',
      photo_front: p.photo_front || '',
      photo_side: p.photo_side || '',
      photo_back: p.photo_back || '',
      notes: p.notes || '',
    }));

    const csv = Papa.unparse(rows);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }); // BOM for Excel
    downloadBlob(blob, 'plush-id-bank-data.csv');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);

    try {
      const text = await file.text();
      let records: Record<string, unknown>[];

      if (file.name.endsWith('.json')) {
        records = JSON.parse(text);
      } else if (file.name.endsWith('.csv')) {
        const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
        records = parsed.data as Record<string, unknown>[];
        // Convert personality back to array
        records = records.map((r) => ({
          ...r,
          personality: typeof r.personality === 'string' && r.personality
            ? (r.personality as string).split(';')
            : [],
          height_cm: r.height_cm ? Number(r.height_cm) : null,
          weight_g: r.weight_g ? Number(r.weight_g) : null,
          birthday: r.birthday || null,
          origin: r.origin || null,
          acquired_date: r.acquired_date || null,
          source: r.source || null,
          photo_front: r.photo_front || null,
          photo_side: r.photo_side || null,
          photo_back: r.photo_back || null,
          notes: r.notes || null,
        }));
      } else {
        throw new Error('只支持 .json 和 .csv 格式');
      }

      // Validate
      const valid = records.filter((r) => r.name && r.species);
      if (valid.length === 0) {
        throw new Error('沒有找到有效的數據（需要至少有 name 和 species 欄位）');
      }

      // Remove id and timestamps for clean insert, keep id_number for upsert
      const cleanRecords = valid.map((r) => {
        const { id, created_at, updated_at, created_by, ...rest } = r as Record<string, unknown>;
        void id; void created_at; void updated_at; void created_by;
        return rest;
      });

      const supabase = createClient();
      const { error } = await supabase.from('plush_toys').upsert(cleanRecords, {
        onConflict: 'id_number',
      });

      if (error) throw new Error(error.message);

      setImportResult(`成功導入 ${valid.length} 筆數據`);
    } catch (err) {
      setImportResult('導入失敗：' + (err instanceof Error ? err.message : '未知錯誤'));
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">數據管理</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">導出數據</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-neutral-500">下載所有公仔數據，用於備份或遷移。</p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={exportJSON}>
                <FileJson className="h-4 w-4 mr-1" /> 導出 JSON
              </Button>
              <Button variant="outline" onClick={exportCSV}>
                <FileSpreadsheet className="h-4 w-4 mr-1" /> 導出 CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Import */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">導入數據</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-neutral-500">
              上傳 JSON 或 CSV 文件以批量導入數據。已存在的數據（相同 ID）會被更新。
            </p>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.csv"
                onChange={handleImport}
                className="hidden"
                id="import-file"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
              >
                <Upload className="h-4 w-4 mr-1" />
                {importing ? '導入中...' : '選擇文件'}
              </Button>
            </div>
            {importResult && (
              <p className={`text-sm ${importResult.startsWith('成功') ? 'text-green-600' : 'text-red-600'}`}>
                {importResult}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
