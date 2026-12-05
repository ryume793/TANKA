import type { ReactNode } from 'react';

export const metadata = {
  title: 'TANKA',
  description: '短歌（五七五七七）だけを投稿できるSNS',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body style={{ fontFamily: 'serif', margin: 0, background: '#faf7ef' }}>
        <header style={{ padding: '12px 20px', borderBottom: '1px solid #ddd' }}>
          <strong style={{ fontSize: 24, letterSpacing: 4 }}>TANKA</strong>
          <span style={{ marginLeft: 12 }}>短歌だけのSNS</span>
        </header>
        <main style={{ padding: 20 }}>{children}</main>
      </body>
    </html>
  );
}
