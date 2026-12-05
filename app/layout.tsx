import type { ReactNode } from 'react';
import { HeaderAuth } from '@/components/HeaderAuth';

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
          <HeaderAuth />
        </header>
        <main style={{ padding: 20 }}>{children}</main>
        <footer
          style={{
            padding: '16px 20px',
            borderTop: '1px solid #ddd',
            color: '#888',
            fontSize: 12,
          }}
        >
          投稿された短歌の権利は、それぞれの著者に帰属します。
        </footer>
      </body>
    </html>
  );
}
