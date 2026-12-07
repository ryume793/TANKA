'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { FudaCard, type Post } from '@/components/FudaCard';

// 個人の日記ページ: その人の短歌が日付順に並ぶ。フォローもここから。
export default function UserDiaryPage({ params }: { params: { id: string } }) {
  const userId = params.id;
  const [penName, setPenName] = useState<string>('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isMe, setIsMe] = useState(false);
  const [following, setFollowing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [newName, setNewName] = useState('');

  const load = useCallback(async () => {
    const { data: me } = await supabase.auth.getUser();
    setIsMe(me.user?.id === userId);

    const { data: profile } = await supabase
      .from('users')
      .select('pen_name')
      .eq('id', userId)
      .single();
    setPenName(profile?.pen_name ?? '');

    const { data } = await supabase
      .from('posts')
      .select(
        'id, user_id, phrase1, phrase2, phrase3, phrase4, phrase5, is_jiamari, design_theme, design_payload, created_at, visibility, users!posts_user_id_fkey(pen_name), likes(count), comments(count)'
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);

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

    // フォロー関係（テーブル未作成でもページが壊れないよう、失敗時は0扱い）
    const followers = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('followee_id', userId);
    setFollowerCount(followers.count ?? 0);

    const followings = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('follower_id', userId);
    setFollowingCount(followings.count ?? 0);

    if (me.user && me.user.id !== userId) {
      const { data: rel } = await supabase
        .from('follows')
        .select('follower_id')
        .eq('follower_id', me.user.id)
        .eq('followee_id', userId)
        .maybeSingle();
      setFollowing(!!rel);
    }
    setLoaded(true);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFollow = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      alert('フォローにはログインが必要です');
      return;
    }
    if (following) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', data.user.id)
        .eq('followee_id', userId);
      setFollowing(false);
      setFollowerCount((c) => Math.max(0, c - 1));
    } else {
      const { error } = await supabase
        .from('follows')
        .insert({ follower_id: data.user.id, followee_id: userId });
      if (!error) {
        setFollowing(true);
        setFollowerCount((c) => c + 1);
      }
    }
  };

  return (
    <div>
      <h2>{penName ? `${penName} の日記` : '日記'}</h2>
      <p style={{ color: '#555' }}>
        フォロワー {followerCount} ・ フォロー中 {followingCount} ・ 短歌 {posts.length}首
      </p>
      {!isMe && loaded && (
        <button onClick={toggleFollow} style={{ marginBottom: 16 }}>
          {following ? 'フォロー中（押すと解除）' : 'フォローする'}
        </button>
      )}
      {isMe && loaded && (
        <div style={{ marginBottom: 16 }}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="著者名を変更"
          />
          <button
            onClick={async () => {
              if (!newName.trim()) return;
              const { error } = await supabase
                .from('users')
                .update({ pen_name: newName.trim() })
                .eq('id', userId);
              if (!error) {
                setPenName(newName.trim());
                setNewName('');
                location.reload();
              }
            }}
          >
            変更する
          </button>
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
        {posts.map((post) => (
          <FudaCard key={post.id} post={post} />
        ))}
      </div>
      {loaded && posts.length === 0 && <p>まだ短歌がありません。</p>}
    </div>
  );
}
