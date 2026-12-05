import type { ReactNode } from 'react';

export const metadata = {
  title: 'TANKA DIARY',
  description: '短歌（五七五七七）で残す、毎日の日記',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: 'TANKA DIARY',
    statusBarStyle: 'default',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body style={{ fontFamily: 'serif', margin: 0, background: '#faf7ef' }}>
        <header style={{ padding: '12px 20px', borderBottom: '1px solid #ddd' }}>
          <a href="/" style={{ color: 'inherit', textDecoration: 'none' }}>
            <strong style={{ fontSize: 24, letterSpacing: 4 }}>TANKA DIARY</strong>
          </a>
          <span style={{ marginLeft: 12 }}>短歌で残す、毎日の日記</span>
          <a href="/login" style={{ float: 'right', color: 'inherit' }}>
            ログイン／新規登録
          </a>
        </header>
        <main style={{ padding: 20 }}>{children}</main>
      </body>
    </html>
  );
}
