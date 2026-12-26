// Supabase Edge Function: bildirim-gonder. "Verify JWT" kapalı olmalı; onu yalnızca pg_cron uyandırır.
// Dışarıdan çağrılması zararsızdır: yalnızca saati gelmiş işaretleri bir kez gönderir, hiçbir veri döndürmez.
// İmza anahtarını ilk çalışmada kendisi üretir; gizli yarısı veritabanından dışarı çıkmaz.
const U = Deno.env.get('SUPABASE_URL')!, K = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const rpc = async (ad: string, g: unknown = {}) => {
  const r = await fetch(`${U}/rest/v1/rpc/${ad}`, { method: 'POST', headers: { apikey: K, Authorization: `Bearer ${K}`, 'Content-Type': 'application/json' }, body: JSON.stringify(g) });
  if (!r.ok) throw new Error(`${ad} ${r.status}`); const m = await r.text(); return m ? JSON.parse(m) : null;
};
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const E = { name: 'ECDSA', namedCurve: 'P-256' }, yaz = (o: unknown) => b64(new TextEncoder().encode(JSON.stringify(o)));

async function anahtar() {
  let a = await rpc('bildirim_anahtar_al');
  if (!a) {
    const k = await crypto.subtle.generateKey(E, true, ['sign', 'verify']) as CryptoKeyPair;
    await rpc('bildirim_anahtar_koy', { p_acik: b64(new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey))), p_gizli: await crypto.subtle.exportKey('jwk', k.privateKey) });
    a = await rpc('bildirim_anahtar_al');
  }
  return { acik: a.acik as string, imza: await crypto.subtle.importKey('jwk', a.gizli, E, false, ['sign']) };
}

Deno.serve(async () => {
  try {
    const { acik, imza } = await anahtar(), L = await rpc('bildirim_al') as { hedef: string; ani: string }[], jeton = new Map<string, string>(), olu: string[] = [], tekrar: unknown[] = [];
    for (const o of new Set(L.map(x => new URL(x.hedef).origin))) {
      const g = yaz({ typ: 'JWT', alg: 'ES256' }) + '.' + yaz({ aud: o, exp: Math.floor(Date.now() / 1000) + 36000, sub: 'https://tikirtikir.pages.dev' });
      jeton.set(o, g + '.' + b64(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, imza, new TextEncoder().encode(g)))));
    }
    const gonder = async (x: { hedef: string; ani: string }) => {
      try {
        const r = await fetch(x.hedef, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { TTL: '21600', Urgency: 'high', Authorization: `vapid t=${jeton.get(new URL(x.hedef).origin)}, k=${acik}` } });
        await r.body?.cancel(); if (r.status === 404 || r.status === 410) olu.push(x.hedef); else if (r.status === 429 || r.status >= 500) tekrar.push(x); else if (!r.ok) console.error('gonderilemedi', r.status);
      } catch { tekrar.push(x) }
    };
    for (let i = 0; i < L.length; i += 50) await Promise.all(L.slice(i, i + 50).map(gonder));
    if (olu.length || tekrar.length) await rpc('bildirim_sonuc', { p_olu: olu, p_tekrar: tekrar });
    return new Response(null, { status: 204 });
  } catch (e) { console.error(String(e)); return new Response(null, { status: 500 }) }
});
