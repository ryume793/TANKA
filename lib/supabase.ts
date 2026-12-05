import { createClient } from '@supabase/supabase-js';

// ブラウザ側で使う Supabase クライアント。
// 秘密情報は置かない。anon key は公開前提のキーで、アクセス制御は RLS で行う。
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
