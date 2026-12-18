/**
 * ROMTERA — Supabase Client Wrapper (Database, Auth & Media Storage)
 */
(() => {
  const SUPABASE_URL = 'https://ynlfaeozuwzswxnwgado.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_96nlvsU8mt-yvK-MJbYxpA_xxMdmStv';
  const TABLE_NAME = 'site_content';
  const ROW_ID = 'main';
  const BUCKET_NAME = 'romtera-media';

  const sdkReady = typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function';
  const client = sdkReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

  function toAuthEmail(usernameOrEmail) {
    const raw = String(usernameOrEmail || '').trim();
    if (!raw) return '';
    if (raw.includes('@')) return raw.toLowerCase();
    return `${raw.toLowerCase()}@romtera.id`;
  }

  function sanitizePublicPayload(stateObj) {
    const copy = structuredClone(stateObj || {});
    delete copy.auth;
    return copy;
  }

  window.ROMTERA_DB = {
    isConfigured: () => Boolean(client),

    async getSession() {
      if (!client) return null;
      try {
        const { data, error } = await client.auth.getSession();
        if (error) return null;
        return data?.session || null;
      } catch {
        return null;
      }
    },

    async signIn(usernameOrEmail, password) {
      if (!client) {
        return { session: null, error: new Error('Supabase SDK gagal dimuat (cek koneksi internet).') };
      }
      const email = toAuthEmail(usernameOrEmail);
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      return { session: data?.session || null, error };
    },

    async signOut() {
      if (!client) return;
      try {
        await client.auth.signOut();
      } catch {
        // Ignore network errors on sign out
      }
    },

    async fetchSiteData() {
      if (!client) return null;
      try {
        const { data, error } = await client
          .from(TABLE_NAME)
          .select('data')
          .eq('id', ROW_ID)
          .maybeSingle();
        if (error || !data || !data.data) return null;
        return data.data;
      } catch {
        return null;
      }
    },

    async saveSiteData(stateObj) {
      if (!client) return { ok: false, reason: 'offline' };
      try {
        const session = await this.getSession();
        if (!session) return { ok: false, reason: 'unauthenticated' };
        const payload = sanitizePublicPayload(stateObj);
        const { error } = await client
          .from(TABLE_NAME)
          .upsert(
            { id: ROW_ID, data: payload, updated_at: new Date().toISOString() },
            { onConflict: 'id' }
          );
        if (error) return { ok: false, reason: error.message };
        return { ok: true };
      } catch (err) {
        return { ok: false, reason: err?.message || 'network-error' };
      }
    },

    async uploadImageBlob(blob, folder = 'uploads') {
      if (!client || !blob) return null;
      try {
        const session = await this.getSession();
        if (!session) return null;
        const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const { error } = await client.storage
          .from(BUCKET_NAME)
          .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
        if (error) return null;
        const { data } = client.storage.from(BUCKET_NAME).getPublicUrl(path);
        return data?.publicUrl || null;
      } catch {
        return null;
      }
    }
  };
})();
