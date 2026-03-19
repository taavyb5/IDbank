'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getCloudinaryUrl } from '@/lib/utils';
import { Dice5, Image as ImageIcon } from 'lucide-react';
import type { PlushToy } from '@/lib/types';

interface RandomPickModalProps {
  open: boolean;
  onClose: () => void;
  plushes: PlushToy[];
}

export default function RandomPickModal({ open, onClose, plushes }: RandomPickModalProps) {
  const [picked, setPicked] = useState<PlushToy | null>(null);
  const [animating, setAnimating] = useState(false);

  const pickRandom = () => {
    if (plushes.length === 0) return;
    setAnimating(true);
    setPicked(null);

    // Quick shuffle animation
    let count = 0;
    const interval = setInterval(() => {
      const rand = plushes[Math.floor(Math.random() * plushes.length)];
      setPicked(rand);
      count++;
      if (count >= 10) {
        clearInterval(interval);
        setAnimating(false);
      }
    }, 100);
  };

  useEffect(() => {
    if (open && plushes.length > 0) {
      pickRandom();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent onClose={onClose} className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center">今天帶誰出門？</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center py-4">
          {picked ? (
            <div className={`text-center transition-opacity ${animating ? 'opacity-50' : 'opacity-100'}`}>
              {picked.photo_front ? (
                <img
                  src={getCloudinaryUrl(picked.photo_front, { width: 200, height: 200, crop: 'fill' })}
                  alt={picked.name}
                  className="w-40 h-40 rounded-xl object-cover mx-auto border border-neutral-200"
                />
              ) : (
                <div className="w-40 h-40 rounded-xl bg-neutral-100 flex items-center justify-center mx-auto">
                  <ImageIcon className="h-10 w-10 text-neutral-300" />
                </div>
              )}
              <h3 className="text-xl font-bold mt-3">{picked.name}</h3>
              <p className="text-sm text-neutral-500">{picked.species}</p>
              {picked.id_number && (
                <p className="text-xs font-mono text-neutral-400 mt-1">{picked.id_number}</p>
              )}
            </div>
          ) : (
            <div className="py-8 text-neutral-400">沒有公仔可以抽取</div>
          )}

          <Button
            onClick={pickRandom}
            disabled={animating || plushes.length === 0}
            className="mt-4"
          >
            <Dice5 className="h-4 w-4 mr-1" /> 再抽一次
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
