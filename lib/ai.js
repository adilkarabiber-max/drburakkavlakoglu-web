// Claude (Anthropic) connection for the article editor. The key lives only in the server env (ANTHROPIC_API_KEY).

export const AI_MODEL = process.env.AI_MODEL || 'claude-sonnet-5-5';
export const aiReady = () => Boolean(process.env.ANTHROPIC_API_KEY);

export async function callClaude({ system, prompt, maxTokens = 4000 }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return { error: 'Claude bağlantısı henüz aktif değil.' };
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: AI_MODEL, max_tokens: maxTokens, system, messages: [{ role: 'user', content: prompt }] }),
      cache: 'no-store',
    });
    if (!res.ok) return { error: res.status === 401 ? 'API anahtarı geçersiz.' : res.status === 429 ? 'Kullanım limiti doldu, biraz sonra deneyin.' : 'Claude yanıt vermedi.' };
    const j = await res.json();
    return { text: (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('') };
  } catch {
    return { error: 'Claude’a ulaşılamadı.' };
  }
}

// Pull the first JSON object out of a model reply
export function parseJson(text) {
  const m = String(text || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}
