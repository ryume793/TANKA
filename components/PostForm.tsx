'use client';

import { useMemo, useState } from 'react';
import { checkTanka, TARGET_COUNTS } from '@/lib/tanka';
import { pickTheme } from '@/lib/design';
import { supabase } from '@/lib/supabase';

// 投稿フォーム: 5つの句を入力し、リアルタイムで音数を表示する。
// 字足らずがある間は投稿できない。字余りは投稿でき、札に印が付く。
export function PostForm({ onPosted }: { onPosted?: () => void }) {
  const [phrases, setPhrases] = useState<string[]>(['', '', '', '', '']);
  const [visibility, setVisibility] = useState<'public' | 'followers' | 'private'>('public');
  const [sending, setSending] = useState(false);
  const check = useMemo(() => checkTanka(phrases), [phrases]);

  const setPhrase = (i: number, value: string) => {
    const next = [...phrases];
    next[i] = value;
    setPhrases(next);
  };

  const submit = async () => {
    if (!check.canPost || sending) return;
    setSending(true);
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) {
      alert('投稿するにはログインが必要です');
      setSending(false);
      return;
    }
    const theme = pickTheme(phrases);
    // プロフィール行が無いと外部キー制約で投稿できないため、先に用意する
    const { data: profile } = await supabase
      .from('users')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();
    if (!profile) {
      const saved =
        (typeof localStorage !== 'undefined' && localStorage.getItem('tanka_pen_name')) ||
        'ななし';
      await supabase.from('users').insert({ id: user.id, pen_name: saved });
    }
    const { error } = await supabase.from('posts').insert({
      user_id: user.id,
      phrase1: phrases[0],
      phrase2: phrases[1],
      phrase3: phrases[2],
      phrase4: phrases[3],
      phrase5: phrases[4],
      body: phrases.join(''),
      counts: check.counts,
      is_jiamari: check.isJiamari,
      design_theme: theme.id,
      visibility,
    });
    setSending(false);
    if (error) {
      alert('投稿に失敗しました: ' + error.message);
      return;
    }
    setPhrases(['', '', '', '', '']);
    onPosted?.();
  };

  return (
    <div>
      {phrases.map((p, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            value={p}
            onChange={(e) => setPhrase(i, e.target.value)}
            placeholder={`第${i + 1}句（${TARGET_COUNTS[i]}音）かなで入力`}
            style={{ flex: 1 }}
          />
          <span>
            {check.counts[i]} / {TARGET_COUNTS[i]}
            {check.counts[i] < TARGET_COUNTS[i] && ' 不足'}
            {check.counts[i] > TARGET_COUNTS[i] && ' 字余り'}
          </span>
        </div>
      ))}
      {check.isJiamari && <p>字余りの歌です。札に「字余り」の印が付きます。</p>}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '8px 0' }}>
        <label htmlFor="visibility">公開範囲</label>
        <select
          id="visibility"
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as 'public' | 'followers' | 'private')}
        >
          <option value="public">公開</option>
          <option value="followers">フォロワーのみ</option>
          <option value="private">非公開</option>
        </select>
      </div>
      <button onClick={submit} disabled={!check.canPost || sending}>
        札にして投稿する
      </button>
    </div>
  );
}
