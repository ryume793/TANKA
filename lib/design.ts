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
  { id: 'sakura', keywords: ['さくら', 'はな', 'はる'], background: '#f7e3e8', accent: '#c96f83', pattern: 'sakura' },
  { id: 'snow', keywords: ['ゆき', 'ふゆ', 'しも'], background: '#eef3f6', accent: '#7d99ae', pattern: 'snow' },
  { id: 'sea', keywords: ['うみ', 'なみ', 'かわ', 'みず'], background: '#e2ecf5', accent: '#33608c', pattern: 'wave' },
  { id: 'moon', keywords: ['つき', 'ほし', 'よる', 'よぞら'], background: '#232c4a', accent: '#d9b45c', pattern: 'star' },
  { id: 'momiji', keywords: ['もみじ', 'あき', 'はっぱ'], background: '#f9e8d8', accent: '#b5502a', pattern: 'leaf' },
  { id: 'mountain', keywords: ['やま', 'もり', 'かぜ', 'そら'], background: '#e6efe4', accent: '#3f6b4f', pattern: 'stripe' },
];

export const PLAIN_THEME: DesignTheme = {
  id: 'plain',
  keywords: [],
  background: '#f5efe0',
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
