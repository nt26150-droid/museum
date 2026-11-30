import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseEnabled = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseEnabled
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const STATE_ROW_ID = 'main';
const IMAGE_BUCKET = 'museum-images';

/**
 * Tải toàn bộ dữ liệu bảo tàng từ bảng `museum_state` trên Supabase.
 */
export async function loadMuseumStateFromDB() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('museum_state')
    .select('data')
    .eq('id', STATE_ROW_ID)
    .maybeSingle();

  if (error) {
    console.warn('[Supabase] Lỗi đọc museum_state:', error.message);
    return null;
  }
  return data?.data || null;
}

/**
 * Lưu toàn bộ dữ liệu bảo tàng lên bảng `museum_state` trên Supabase.
 */
export async function saveMuseumStateToDB(museumData) {
  if (!supabase) return { ok: false, error: 'Supabase chưa được cấu hình' };
  const { error } = await supabase
    .from('museum_state')
    .upsert(
      {
        id: STATE_ROW_ID,
        data: museumData,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'id' }
    );

  if (error) {
    console.warn('[Supabase] Lỗi lưu museum_state:', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

/**
 * Upload ảnh lên Supabase Storage (`museum-images`) và trả về public URL.
 */
export async function uploadMuseumImage(file) {
  if (!supabase || !file) return { ok: false, error: 'Không có file hoặc chưa bật Supabase' };

  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `boards/${Date.now()}-${cleanName}`;

  const { error: uploadError } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) {
    console.warn('[Supabase Storage] Lỗi upload ảnh:', uploadError.message);
    return { ok: false, error: uploadError.message };
  }

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    return { ok: false, error: 'Không lấy được public URL' };
  }
  return { ok: true, url: data.publicUrl };
}

/**
 * Kiểm tra đăng nhập đơn giản qua bảng `museum_users` trên Supabase.
 * Nếu chưa cấu hình Supabase hoặc chưa tạo bảng `museum_users`, fallback về tài khoản mặc định admin/admin.
 */
export async function loginUserInDB(username, password) {
  const u = (username || '').trim();
  const p = password || '';

  if (!u || !p) {
    return { ok: false, error: 'Please enter both username and password.' };
  }

  if (supabase) {
    const { data, error } = await supabase
      .from('museum_users')
      .select('username, role')
      .eq('username', u)
      .eq('password', p)
      .maybeSingle();

    if (!error) {
      if (data) {
        return { ok: true, username: data.username, role: data.role || 'admin' };
      }
      return { ok: false, error: 'Invalid username or password.' };
    }

    console.warn('[Supabase] Lỗi đọc museum_users (dùng fallback admin/admin):', error.message);
  }

  if (u === 'admin' && p === 'admin') {
    return { ok: true, username: 'admin', role: 'admin' };
  }
  return { ok: false, error: 'Invalid username or password.' };
}
