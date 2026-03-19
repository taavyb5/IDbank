'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Profile, UserRole } from '@/lib/types';

const ROLES: UserRole[] = ['viewer', 'editor', 'admin'];
const ROLE_LABELS: Record<UserRole, string> = {
  viewer: '瀏覽者',
  editor: '編輯者',
  admin: '管理員',
};

export default function AdminPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentRole, setCurrentRole] = useState<UserRole>('viewer');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check current user's role
      const { data: myProfile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (myProfile) setCurrentRole(myProfile.role as UserRole);

      // Load all profiles
      const { data } = await supabase.from('profiles').select('*').order('username');
      setProfiles((data as Profile[]) || []);
      setLoading(false);
    };
    load();
  }, []);

  const updateRole = async (userId: string, newRole: UserRole) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId);

    if (error) {
      alert('更新失敗：' + error.message);
    } else {
      setProfiles(profiles.map((p) =>
        p.id === userId ? { ...p, role: newRole } : p
      ));
    }
  };

  if (currentRole !== 'admin') {
    return (
      <div className="text-center py-12 text-neutral-500">
        只有管理員可以訪問此頁面
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-12 text-neutral-500">載入中...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">用戶管理</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">所有用戶</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {profiles.map((profile) => (
              <div key={profile.id} className="flex items-center justify-between py-2 border-b border-neutral-100 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="font-medium">{profile.username}</span>
                  <Badge variant={profile.role === 'admin' ? 'default' : 'secondary'}>
                    {ROLE_LABELS[profile.role]}
                  </Badge>
                </div>
                <select
                  value={profile.role}
                  onChange={(e) => updateRole(profile.id, e.target.value as UserRole)}
                  className="h-8 rounded-md border border-neutral-300 bg-white px-2 text-sm"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>{ROLE_LABELS[role]}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
