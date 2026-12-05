'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

// ログイン／新規登録ページ（骨格）。
// 新規登録時はペンネームも受け取り、public.users にプロフィールを作成する。
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [penName, setPenName] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [message, setMessage] = useState('');

  const submit = async () => {
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error || !data.user) {
        setMessage('登録に失敗しました: ' + (error?.message ?? ''));
        return;
      }
      await supabase.from('users').insert({ id: data.user.id, pen_name: penName || 'ななし' });
      setMessage('登録しました。確認メールが届く場合はメール内のリンクを開いてください。');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setMessage(error ? 'ログインに失敗しました: ' + error.message : 'ログインしました。');
    }
  };

  return (
    <div>
      <h2>{mode === 'signup' ? '新規登録' : 'ログイン'}</h2>
      {mode === 'signup' && (
        <div>
          <input value={penName} onChange={(e) => setPenName(e.target.value)} placeholder="ペンネーム" />
        </div>
      )}
      <div>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="メールアドレス" />
      </div>
      <div>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="パスワード" />
      </div>
      <button onClick={submit}>{mode === 'signup' ? '登録する' : 'ログイン'}</button>
      <button onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
        {mode === 'signup' ? 'ログインはこちら' : '新規登録はこちら'}
      </button>
      {message && <p>{message}</p>}
    </div>
  );
}
