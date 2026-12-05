'use client';

import { useEffect, useState } from 'react';
import { DESIGN_THEMES, PLAIN_THEME } from '@/lib/design';
import { supabase } from '@/lib/supabase';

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
        borderRadius: 8,
        padding: 16,
        width: 180,
      }}
    >
      <div
        style={{
          writingMode: 'vertical-rl',
          fontSize: 20,
          lineHeight: 2,
          minHeight: 260,
          margin: '0 auto',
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
          コメント {post.commentCount}
        </button>
      </div>
      {showComments && <CommentSection postId={post.id} />}
    </article>
  );
}

function CommentSection({ postId }: { postId: string }) {
  const [comments, setComments] = useState<{ id: string; body: string; pen_name?: string }[]>([]);
  const [draft, setDraft] = useState('');

  const load = async () => {
    const { data } = await supabase
      .from('comments')
      .select('id, body, users(pen_name)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    setComments(
      (data ?? []).map((c: any) => ({ id: c.id, body: c.body, pen_name: c.users?.pen_name }))
    );
  };

  useEffect(() => {
    load();
  }, [postId]);

  const send = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      alert('コメントにはログインが必要です');
      return;
    }
    if (!draft.trim()) return;
    await supabase.from('comments').insert({ post_id: postId, user_id: data.user.id, body: draft.trim() });
    setDraft('');
    load();
  };

  return (
    <div style={{ marginTop: 8 }}>
      {comments.map((c) => (
        <p key={c.id} style={{ margin: '4px 0' }}>
          <strong>{c.pen_name ?? ''}</strong>: {c.body}
        </p>
      ))}
      <div style={{ display: 'flex', gap: 4 }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="感想を書く" />
        <button onClick={send}>送信</button>
      </div>
    </div>
  );
}
