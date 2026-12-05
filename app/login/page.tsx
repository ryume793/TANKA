'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

// ログイン／新規登録ページ。
// 新規登録時はペンネームも受け取る。確認メールが必要な設定でも
// ログイン後にプロフィール（public.users）が無ければ自動で作る。
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [penName, setPenName] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [message, setMessage] = useState('');

  // ヘッダーの「ログイン」「新規登録」どちらから来たかで画面を分ける
  useEffect(() => {
    const m = new URLSearchParams(location.search).get('mode');
    if (m === 'signup' || m === 'login') setMode(m);
  }, []);

  const ensureProfile = async (userId: string) => {
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('id', userId)
      .maybeSingle();
    if (!existing) {
      const saved = localStorage.getItem('tanka_pen_name') || penName || 'ななし';
      await supabase.from('users').insert({ id: userId, pen_name: saved });
    }
  };

  const submit = async () => {
    if (mode === 'signup') {
      localStorage.setItem('tanka_pen_name', penName || 'ななし');
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error || !data.user) {
        setMessage('登録に失敗しました: ' + (error?.message ?? ''));
        return;
      }
      if (data.session) {
        await ensureProfile(data.user.id);
        setMessage('登録しました。トップページへ移動します。');
        location.href = '/';
      } else {
        setMessage(
          '登録しました。確認メールが届くので、メール内のリンクを開いてから、このページでログインしてください。'
        );
        setMode('login');
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        setMessage('ログインに失敗しました: ' + (error?.message ?? ''));
        return;
      }
      await ensureProfile(data.user.id);
      setMessage('ログインしました。トップページへ移動します。');
      location.href = '/';
    }
  };

  return (
    <div>
      <h2>{mode === 'signup' ? '新規登録' : 'ログイン'}</h2>
      {mode === 'signup' && (
        <div>
          <input value={penName} onChange={(e) => setPenName(e.target.value)} placeholder="著者名（日記に表示される名前）" />
        </div>
      )}
      <div>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="メールアドレス" />
      </div>
      <div>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="パスワード（6文字以上）" />
      </div>
      <button onClick={submit}>{mode === 'signup' ? '登録する' : 'ログイン'}</button>
      <button onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
        {mode === 'signup' ? 'ログインはこちら' : '新規登録はこちら'}
      </button>
      {message && <p>{message}</p>}
      <p style={{ color: '#777', fontSize: 13, marginTop: 16 }}>
        メールアドレスはログインのためだけに使い、公開されません。
        パスワードは暗号化して保存され、管理者にも見えません。
        公開されるのは著者名と短歌だけです。
      </p>
    </div>
  );
}
