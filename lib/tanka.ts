// 短歌の音数カウントと判定。
// ルール: 小さい「ゃゅょ」は1音に数えない。「っ」「ー」「ん」は各1音。
// 入力は かな のみを想定する。

const SMALL_KANA = new Set(['ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ゎ']);

export function countMora(phrase: string): number {
  let count = 0;
  for (const ch of phrase.trim()) {
    if (/\s/.test(ch)) continue;
    if (SMALL_KANA.has(ch)) continue; // 前の音と合わせて1音
    count += 1;
  }
  return count;
}

export const TARGET_COUNTS = [5, 7, 5, 7, 7] as const;

export type TankaCheck = {
  counts: number[];
  /** 字足らずがある (投稿不可) */
  hasShortage: boolean;
  /** 字余りがある (投稿可、札に印が付く) */
  isJiamari: boolean;
  /** 投稿できる状態か */
  canPost: boolean;
};

export function checkTanka(phrases: string[]): TankaCheck {
  const counts = phrases.map(countMora);
  const hasShortage = counts.some((c, i) => c < TARGET_COUNTS[i]);
  const isJiamari = counts.some((c, i) => c > TARGET_COUNTS[i]);
  const filled = phrases.every((p) => p.trim().length > 0);
  return { counts, hasShortage, isJiamari, canPost: filled && !hasShortage };
}
