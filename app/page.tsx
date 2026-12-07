'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { PostForm } from '@/components/PostForm';
import { FudaCard, type Post } from '@/components/FudaCard';

// トップページ: 投稿フォーム + みんなの短歌（新しい順）
export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);

  const load = useCallback(async () => {
    const { data: me } = await supabase.auth.getUser();
    const { data } = await supabase
      .from('posts')
      .select(
        'id, user_id, phrase1, phrase2, phrase3, phrase4, phrase5, is_jiamari, design_theme, design_payload, created_at, visibility, users!posts_user_id_fkey(pen_name), likes(count), comments(count)'
      )
      .order('created_at', { ascending: false })
      .limit(50);

    const myLikes = new Set<string>();
    if (me.user) {
      const { data: likeRows } = await supabase
        .from('likes')
        .select('post_id')
        .eq('user_id', me.user.id);
      (likeRows ?? []).forEach((r: any) => myLikes.add(r.post_id));
    }

    setPosts(
      (data ?? []).map((p: any) => ({
        id: p.id,
        user_id: p.user_id,
        phrases: [p.phrase1, p.phrase2, p.phrase3, p.phrase4, p.phrase5],
        is_jiamari: p.is_jiamari,
        design_theme: p.design_theme,
        design_payload: p.design_payload,
        created_at: p.created_at,
        pen_name: p.users?.pen_name,
        likeCount: p.likes?.[0]?.count ?? 0,
        likedByMe: myLikes.has(p.id),
        commentCount: p.comments?.[0]?.count ?? 0,
        visibility: p.visibility ?? 'public',
      }))
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <p style={{ color: '#555', marginTop: 0 }}>
        今日という日を短歌で日記に残しましょう。いいねで下の句が読めますよ。
      </p>
      <section>
        <h2>一首よむ</h2>
        <PostForm onPosted={load} />
      </section>
      <section>
        <h2>みんなの短歌</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
          {posts.map((post) => (
            <FudaCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}
