'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

// ヘッダー右側: ログイン中は著者名（自分の日記へのリンク）とログアウト、
// 未ログインならログイン／新規登録リンクを表示する。
export function HeaderAuth() {
  const [penName, setPenName] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setUserId(null);
        setPenName(null);
        return;
      }
      setUserId(data.user.id);
      const { data: profile } = await supabase
        .from('users')
        .select('pen_name')
        .eq('id', data.user.id)
        .maybeSingle();
      setPenName(profile?.pen_name ?? '');
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!userId) {
    return (
      <span style={{ float: 'right' }}>
        <a href="/login?mode=login" style={{ color: 'inherit' }}>
          ログイン
        </a>
        <a href="/login?mode=signup" style={{ color: 'inherit', marginLeft: 16 }}>
          新規登録
        </a>
      </span>
    );
  }

  return (
    <span style={{ float: 'right' }}>
      <a href={`/u/${userId}`} style={{ color: 'inherit', fontWeight: 'bold' }}>
        {penName || '著者'}
      </a>
      <button
        onClick={async () => {
          await supabase.auth.signOut();
          location.href = '/';
        }}
        style={{ marginLeft: 12 }}
      >
        ログアウト
      </button>
    </span>
  );
}
