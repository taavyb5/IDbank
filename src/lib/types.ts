export interface PlushToy {
  id: string;
  id_number: string;
  name: string;
  birthday: string | null;
  origin: string | null;
  species: string;
  height_cm: number | null;
  weight_g: number | null;
  personality: string[];
  acquired_date: string | null;
  source: string | null;
  photo_front: string | null;
  photo_side: string | null;
  photo_back: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlushToyInsert {
  name: string;
  species: string;
  birthday?: string | null;
  origin?: string | null;
  height_cm?: number | null;
  weight_g?: number | null;
  personality?: string[];
  acquired_date?: string | null;
  source?: string | null;
  photo_front?: string | null;
  photo_side?: string | null;
  photo_back?: string | null;
  notes?: string | null;
}

export interface Profile {
  id: string;
  username: string;
  role: 'admin' | 'editor' | 'viewer';
}

export type UserRole = Profile['role'];
