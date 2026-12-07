// 札のデザインテーマ。
// 歌に含まれる情景語からテーマを選び、色と模様を決める。
// 将来 AI 生成デザインに移行する場合は、posts.design_payload の
// 画像URL等を優先表示するよう FudaCard 側で差し替える。

export type DesignTheme = {
  id: string;
  keywords: string[];
  background: string;
  accent: string;
  pattern: 'sakura' | 'snow' | 'wave' | 'star' | 'leaf' | 'stripe' | 'none';
};

export const DESIGN_THEMES: DesignTheme[] = [
  { id: 'sakura', keywords: ['さくら', 'はな', 'はる'], background: 'linear-gradient(160deg, #fdf3f5 0%, #f7dbe4 55%, #f3c9d6 100%)', accent: '#c96f83', pattern: 'sakura' },
  { id: 'snow', keywords: ['ゆき', 'ふゆ', 'しも'], background: 'linear-gradient(160deg, #ffffff 0%, #eef3f6 60%, #dde8ef 100%)', accent: '#7d99ae', pattern: 'snow' },
  { id: 'sea', keywords: ['うみ', 'なみ', 'かわ', 'みず'], background: 'linear-gradient(160deg, #f2f8fc 0%, #d9e9f4 60%, #bfd9ee 100%)', accent: '#33608c', pattern: 'wave' },
  { id: 'moon', keywords: ['つき', 'ほし', 'よる', 'よぞら'], background: 'linear-gradient(165deg, #2c3a63 0%, #232c4a 55%, #141b31 100%)', accent: '#d9b45c', pattern: 'star' },
  { id: 'momiji', keywords: ['もみじ', 'あき', 'はっぱ'], background: 'linear-gradient(160deg, #fdf6ec 0%, #f9e3cb 55%, #f2cf9f 100%)', accent: '#b5502a', pattern: 'leaf' },
  { id: 'mountain', keywords: ['やま', 'もり', 'かぜ', 'そら'], background: 'linear-gradient(160deg, #f4f8f1 0%, #e2eee0 60%, #cfdfc9 100%)', accent: '#3f6b4f', pattern: 'stripe' },
];

export const PLAIN_THEME: DesignTheme = {
  id: 'plain',
  keywords: [],
  background: 'linear-gradient(160deg, #fbf7ec 0%, #f5efe0 60%, #eadfc6 100%)',
  accent: '#8a7a5c',
  pattern: 'none',
};

export function pickTheme(phrases: string[]): DesignTheme {
  const text = phrases.join('');
  for (const theme of DESIGN_THEMES) {
    if (theme.keywords.some((k) => text.includes(k))) return theme;
  }
  return PLAIN_THEME;
}
