import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { FILE_TYPES, MAX_FILE_BYTES } from '@/lib/files';

export const runtime = 'nodejs';

// Returns a one-time signed upload URL for a single file in the private "lead-files" bucket.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }
  const ext = FILE_TYPES[body?.type];
  const size = Number(body?.size);
  if (!ext) return NextResponse.json({ ok: false, error: 'type' }, { status: 400 });
  if (!(size > 0 && size <= MAX_FILE_BYTES)) return NextResponse.json({ ok: false, error: 'size' }, { status: 400 });

  const d = new Date();
  const path = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}/${randomUUID()}.${ext}`;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.storage.from('lead-files').createSignedUploadUrl(path);
    if (error) throw error;
    return NextResponse.json({ ok: true, path, url: data.signedUrl });
  } catch (e) {
    console.error('upload url error', e?.message);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}
