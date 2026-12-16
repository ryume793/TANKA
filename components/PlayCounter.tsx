'use client';

import { useEffect, useState } from 'react';

// 遊んだ人数カウンタ（他アプリと共通の app_counters / app_hit）。
// TANKA本体のSupabase接続先（環境変数）に依存せず、共通カウンタへ直接送る。
// anonキーは公開前提のキー（他ゲームの公開HTMLにも埋め込み済み）。
const SB_URL = 'https://dyclzavipuynrpaqaxje.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5Y2x6YXZpcHV5bnJwYXFheGplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzODk2NzIsImV4cCI6MjExMTk2NTY3Mn0.GwrsPCGrNlZVSmiT2WVqwu2qpRjnQ5J7ogKU0xf4stQ';

// 同じページ表示で二重に数えないためのガード（React StrictMode対策）
let counted = false;

export function PlayCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (counted) return;
    counted = true;
    fetch(SB_URL + '/rest/v1/rpc/app_hit', {
      method: 'POST',
      headers: {
        apikey: SB_KEY,
        Authorization: 'Bearer ' + SB_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_app: 'tanka-diary' }),
    })
      .then((r) => r.json())
      .then((n) => {
        if (typeof n === 'number') setCount(n);
      })
      .catch(() => {});
  }, []);

  if (count === null) return null;
  return <span>　遊んだ人数 {count.toLocaleString('ja-JP')}</span>;
}
