import type { MetadataRoute } from 'next';

// ホーム画面に追加したときの名前・アイコン設定
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TANKA DIARY',
    short_name: 'TANKA DIARY',
    description: '短歌（五七五七七）で残す、毎日の日記',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf7ef',
    theme_color: '#faf7ef',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
