'use client';

import { useEffect, useState } from 'react';
import { DESIGN_THEMES, PLAIN_THEME } from '@/lib/design';
import { supabase } from '@/lib/supabase';
import { countMora } from '@/lib/tanka';

export type Post = {
  id: string;
  user_id: string;
  phrases: string[];
  is_jiamari: boolean;
  design_theme: string;
  design_payload?: { imageUrl?: string } | null;
  created_at: string;
  pen_name?: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  visibility?: 'public' | 'followers' | 'private';
};

export const VISIBILITY_LABELS: Record<string, string> = {
  public: '公開',
  followers: 'フォロワーのみ',
  private: '非公開',
};

// 札カード: 短冊・かるた風の縦書き表示。
// design_payload に画像があればそれを使い、なければテーマ表示になる
// (将来の AI 生成デザインへの差し替えポイント)。
export function FudaCard({ post }: { post: Post }) {
  const theme =
    DESIGN_THEMES.find((t) => t.id === post.design_theme) ?? PLAIN_THEME;
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [showComments, setShowComments] = useState(false);
  const [myId, setMyId] = useState<string | null>(null);
  const [visibility, setVisibility] = useState(post.visibility ?? 'public');

  const changeVisibility = async (v: 'public' | 'followers' | 'private') => {
    const { error } = await supabase.from('posts').update({ visibility: v }).eq('id', post.id);
    if (!error) setVisibility(v);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMyId(data.user?.id ?? null));
  }, []);

  // 下の句は、作者本人か、いいねした人だけが読める
  const revealed = liked || myId === post.user_id;

  const toggleLike = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      alert('いいねにはログインが必要です');
      return;
    }
    if (liked) {
      await supabase.from('likes').delete().eq('post_id', post.id).eq('user_id', data.user.id);
      setLiked(false);
      setLikeCount((c) => c - 1);
    } else {
      await supabase.from('likes').insert({ post_id: post.id, user_id: data.user.id });
      setLiked(true);
      setLikeCount((c) => c + 1);
    }
  };

  const bgImage = post.design_payload?.imageUrl;

  return (
    <article
      style={{
        background: bgImage ? `url(${bgImage}) center/cover` : theme.background,
        border: `2px solid ${theme.accent}`,
        borderRadius: 12,
        boxShadow: '0 6px 18px rgba(90, 70, 30, 0.20), inset 0 0 0 4px rgba(255,255,255,0.25)',
        padding: 16,
        width: '100%',
        maxWidth: 340,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          writingMode: 'vertical-rl',
          fontFamily: "'Kouzan Gyosho', 'Yuji Mai', 'Yuji Syuku', 'Zen Old Mincho', serif",
          fontSize: 22,
          lineHeight: 1.95,
          letterSpacing: 2,
          minHeight: 250,
          margin: '0 auto',
          color: post.design_theme === 'moon' ? '#f7f1de' : undefined,
        }}
      >
        {post.phrases.map((p, i) => (
          <p
            key={i}
            style={{
              margin: 0,
              ...(i >= 3 && !revealed
                ? { filter: 'blur(6px)', userSelect: 'none' as const }
                : {}),
            }}
          >
            {p}
          </p>
        ))}
      </div>
      {!revealed && (
        <p style={{ textAlign: 'center', color: '#888', fontSize: 12, margin: '4px 0 0' }}>
          下の句は、いいねで読めます
        </p>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
        <span>
          <a href={`/u/${post.user_id}`} style={{ color: 'inherit' }}>
            {post.pen_name ?? ''}
          </a>
          <span style={{ marginLeft: 8, color: '#888', fontSize: 12 }}>
            {new Date(post.created_at).toLocaleDateString('ja-JP', {
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </span>
        {post.is_jiamari && (
          <span
            style={{
              color: '#b03a2e',
              border: '2px solid #b03a2e',
              borderRadius: '50%',
              padding: '2px 6px',
              transform: 'rotate(-12deg)',
              fontSize: 12,
            }}
          >
            字余り
          </span>
        )}
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button onClick={toggleLike}>{liked ? 'いいねを取り消す' : 'いいね'} {likeCount}</button>
        <button onClick={() => setShowComments((s) => !s)}>
          返歌 {post.commentCount}
        </button>
      </div>
      {myId === post.user_id && post.visibility && (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8, fontSize: 12 }}>
          <span>{VISIBILITY_LABELS[post.visibility]}</span>
          <select
            value={visibility}
            onChange={(e) => changeVisibility(e.target.value as 'public' | 'followers' | 'private')}
            aria-label="公開範囲を変更"
          >
            <option value="public">公開</option>
            <option value="followers">フォロワーのみ</option>
            <option value="private">非公開</option>
          </select>
        </div>
      )}
      {showComments && <CommentSection postId={post.id} />}
    </article>
  );
}

function CommentSection({ postId }: { postId: string }) {
  const [comments, setComments] = useState<
    { id: string; body: string; pen_name?: string; is_jiamari?: boolean }[]
  >([]);
  const [mode, setMode] = useState<'575' | '77'>('575');
  const [phrases, setPhrases] = useState<string[]>(['', '', '']);
  const targets = mode === '575' ? [5, 7, 5] : [7, 7];
  const counts = phrases.slice(0, targets.length).map((p) => countMora(p));
  const canPost = targets.every((t, i) => counts[i] >= t);
  const isJiamari = targets.some((t, i) => counts[i] > t);

  const switchMode = (m: '575' | '77') => {
    setMode(m);
    setPhrases(m === '575' ? ['', '', ''] : ['', '']);
  };

  const load = async () => {
    const { data } = await supabase
      .from('comments')
      .select('id, body, is_jiamari, users!comments_user_id_fkey(pen_name)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    setComments(
      (data ?? []).map((c: any) => ({
        id: c.id,
        body: c.body,
        pen_name: c.users?.pen_name,
        is_jiamari: c.is_jiamari,
      }))
    );
  };

  useEffect(() => {
    load();
  }, [postId]);

  const setPhrase = (i: number, value: string) => {
    const next = [...phrases];
    next[i] = value;
    setPhrases(next);
  };

  const send = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      alert('返歌にはログインが必要です');
      return;
    }
    if (!canPost) return;
    const { error } = await supabase.from('comments').insert({
      post_id: postId,
      user_id: data.user.id,
      body: phrases.slice(0, targets.length).join(' '),
      is_jiamari: isJiamari,
    });
    if (error) {
      alert('返歌に失敗しました: ' + error.message);
      return;
    }
    setPhrases(mode === '575' ? ['', '', ''] : ['', '']);
    load();
  };

  return (
    <div style={{ marginTop: 8 }}>
      {comments.map((c) => (
        <p key={c.id} style={{ margin: '4px 0' }}>
          <strong>{c.pen_name ?? ''}</strong>: {c.body}
          {c.is_jiamari && (
            <span style={{ color: '#b03a2e', fontSize: 11, marginLeft: 6 }}>字余り</span>
          )}
        </p>
      ))}
      <div>
        <p style={{ margin: '8px 0 4px', fontSize: 12, color: '#555' }}>
          返歌は短い形で（字足らずは送れません）
        </p>
        <div style={{ display: 'flex', gap: 12, marginBottom: 6 }}>
          <label>
            <input
              type="radio"
              name={`henka-mode-${postId}`}
              checked={mode === '575'}
              onChange={() => switchMode('575')}
            />
            五七五
          </label>
          <label>
            <input
              type="radio"
              name={`henka-mode-${postId}`}
              checked={mode === '77'}
              onChange={() => switchMode('77')}
            />
            七七
          </label>
        </div>
        {targets.map((t, i) => (
          <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input
              value={phrases[i] ?? ''}
              onChange={(e) => setPhrase(i, e.target.value)}
              placeholder={`第${i + 1}句（${t}音）`}
              style={{ flex: 1 }}
            />
            <span style={{ fontSize: 11 }}>
              {counts[i]} / {t}
              {counts[i] < t && ' 不足'}
              {counts[i] > t && ' 字余り'}
            </span>
          </div>
        ))}
        <button onClick={send} disabled={!canPost} style={{ marginTop: 6 }}>
          返歌する
        </button>
      </div>
    </div>
  );
}
