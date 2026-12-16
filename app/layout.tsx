import type { ReactNode } from 'react';
import { HeaderAuth } from '@/components/HeaderAuth';
import { PlayCounter } from '@/components/PlayCounter';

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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Yuji+Mai&family=Yuji+Syuku&family=Zen+Old+Mincho:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <style>{`@font-face { font-family: 'Kouzan Gyosho'; src: url('/fonts/kouzan-gyosho.woff2') format('woff2'); font-display: swap; }`}</style>
      </head>
      <body
        style={{
          fontFamily: "'Zen Old Mincho', serif",
          margin: 0,
          background: '#f7f2e7',
          backgroundImage:
            'radial-gradient(rgba(180,150,80,0.07) 1px, transparent 1px), radial-gradient(rgba(180,150,80,0.05) 1px, transparent 1px)',
          backgroundSize: '22px 22px, 46px 46px',
          backgroundPosition: '0 0, 11px 23px',
          color: '#2b2620',
        }}
      >
        <header
          style={{
            padding: '14px 20px',
            borderBottom: '2px solid #c9a227',
            background: 'rgba(255,252,245,0.85)',
          }}
        >
          <a href="/" style={{ color: 'inherit', textDecoration: 'none' }}>
            <strong style={{ fontSize: 24, letterSpacing: 4 }}>TANKA DIARY</strong>
          </a>
          <span style={{ marginLeft: 12, color: '#8a6d2f' }}>短歌で残す、毎日の日記</span>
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
          <PlayCounter />
        </footer>
      </body>
    </html>
  );
}
