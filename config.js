// Isi 3 nilai ini, lalu simpan. (Aman untuk web: anon/publishable key memang publik,
// akses dibatasi oleh Row Level Security di schema.sql.)
// JANGAN pernah menaruh service_role / secret key di file ini.
window.APP_CONFIG = {
  // Supabase > Project Settings > API > Project URL
  SUPABASE_URL: "https://ymckcgyksdfkritnbfrm.supabase.co",
  // Supabase > Project Settings > API > anon (public) key atau publishable key
  SUPABASE_ANON_KEY: "sb_publishable_mSPHpkrzDNL6F7mM7YUvsA_hJrah7Ix",
  // n8n > node "Webhook Trigger" > Production URL (workflow harus Active)
  N8N_WEBHOOK_URL: "http://localhost:5678/webhook/comic-generate"
};
