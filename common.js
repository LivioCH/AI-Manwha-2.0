(() => {
  'use strict';

  /* =========================================================
   * URL 參數工具：q('job', '') → 取得 ?job=... 的值
   * 使用 try/catch 以避免瀏覽器相容性問題
   * ========================================================= */
  function q(name, fallback = '') {
    try {
      const v = new URLSearchParams(location.search).get(name);
      return v == null ? fallback : v;
    } catch {
      return fallback;
    }
  }

  /* =========================================================
   * Session / Token（前端示範用）
   * - 正式環境請改為後端簽發 JWT 或設定 Cookie
   * ========================================================= */
  function getSession() {
    try { return localStorage.getItem('session') || ''; } catch { return ''; }
  }
  function setSession(email) {
    try { localStorage.setItem('session', String(email || '')); } catch {}
  }
  function clearSession() {
    try { localStorage.removeItem('session'); } catch {}
  }

  function getToken() {
    try { return localStorage.getItem('token') || ''; } catch { return ''; }
  }
  function setToken(token) {
    try { localStorage.setItem('token', String(token || '')); } catch {}
  }
  function clearToken() {
    try { localStorage.removeItem('token'); } catch {}
  }

  /* =========================================================
   * Jobs 本地儲存（LocalStorage）
   * key: "job:<jobId>"
   * val: {
   *   jobId: string,
   *   createdAt: number,
   *   images?: string[4],   // 生成的四張圖片 URL
   *   prompts?: Object,     // 表單快照（供「再生成」回填）
   *   owner?: string        // 建立該 job 時的登入者（email）；訪客可能為 undefined
   * }
   * ========================================================= */
  const JOB_PREFIX = 'job:';

  // 相容/防呆：補齊必要欄位，過濾不合法值
  function normalizeJob(obj, fallbackJobId = '') {
    if (!obj || typeof obj !== 'object') return null;
    if (!obj.jobId) obj.jobId = String(fallbackJobId || '');
    if (typeof obj.createdAt !== 'number') obj.createdAt = Date.now();
    if (obj.images && !Array.isArray(obj.images)) obj.images = undefined;
    // prompts / owner 允許缺省
    return obj;
  }

  // 保存單筆 Job（可同時寫入 images 與 prompts 快照）
  function saveJob(jobId, payload) {
    if (!jobId) return null;
    const row = normalizeJob({
      jobId: String(jobId),
      createdAt: Date.now(),
      images : Array.isArray(payload?.images) ? payload.images : undefined,
      prompts: payload?.prompts || undefined,
      owner  : getSession() || undefined
    }, jobId);

    try {
      localStorage.setItem(JOB_PREFIX + row.jobId, JSON.stringify(row));
      return row;
    } catch {
      // 可能是容量不足或序列化失敗
      return null;
    }
  }

  // 讀取單筆 Job
  function loadJob(jobId) {
    if (!jobId) return null;
    try {
      const s = localStorage.getItem(JOB_PREFIX + jobId);
      if (!s) return null;
      return normalizeJob(JSON.parse(s), jobId);
    } catch {
      return null;
    }
  }

  // 刪除單筆 Job
  function deleteLocalJob(jobId) {
    try { localStorage.removeItem(JOB_PREFIX + jobId); } catch {}
  }

  // 列出所有 Job（不過濾 owner，交由頁面決定是否過濾）
  function listLocalJobs() {
    const rows = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(JOB_PREFIX)) {
          try {
            const raw = JSON.parse(localStorage.getItem(k) || 'null');
            const v = normalizeJob(raw, k.slice(JOB_PREFIX.length));
            if (v) rows.push(v);
          } catch {}
        }
      }
    } catch {}
    // 依建立時間新→舊
    rows.sort((a, b) => (b?.createdAt || 0) - (a?.createdAt || 0));
    return rows;
  }

  /* =========================================================
   * 圖片安全載入：fetch → Blob → ObjectURL → <img>
   * - 以 CORS 模式抓取；若跨網域未允許，fetch 會失敗，回傳 null
   * - 目的：避免直接 drawImage 跨域圖片造成 canvas 汙染
   * ========================================================= */
  async function loadImageSafe(url) {
    try {
      const res = await fetch(url, { mode: 'cors', cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload  = () => { URL.revokeObjectURL(objUrl); resolve(im); };
        im.onerror = (e) => { URL.revokeObjectURL(objUrl); reject(e); };
        im.src = objUrl;
      });
      return img;
    } catch {
      return null;
    }
  }

  /* =========================================================
   * 合成 2×2：compose2x2(urls, { size, allowPlaceholders })
   * - urls: 四張圖的 URL 陣列；若不足四張或不存在，使用 demo/*.jpg
   * - 以 cover 方式置入方形格；載入失敗可畫占位方塊
   * - 回傳 dataURL（image/png）
   * ========================================================= */
  async function compose2x2(urls, { size = 1024, allowPlaceholders = true } = {}) {
    const src = (Array.isArray(urls) && urls.length === 4)
      ? urls
      : ['demo/1.jpg', 'demo/2.jpg', 'demo/3.jpg', 'demo/4.jpg'];

    const can = document.createElement('canvas');
    can.width = can.height = size;
    const g = can.getContext('2d');

    // 白底
    g.fillStyle = '#fff';
    g.fillRect(0, 0, size, size);

    const cell = size / 2;
    const pad  = 8;

    // 占位格繪製
    const drawPlaceholder = (idx) => {
      const x = (idx % 2) * cell;
      const y = Math.floor(idx / 2) * cell;
      g.fillStyle = '#f1f5f9';
      g.fillRect(x + pad, y + pad, cell - 2 * pad, cell - 2 * pad);
      g.strokeStyle = '#cbd5e1';
      g.strokeRect(x + pad + 0.5, y + pad + 0.5, cell - 2 * pad - 1, cell - 2 * pad - 1);
      g.fillStyle = '#0f172a';
      g.font = 'bold 28px system-ui,-apple-system,Segoe UI,Roboto';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('Panel ' + (idx + 1), x + cell / 2, y + cell / 2);
    };

    // 逐格繪製（等比縮放，盡量填滿 cell-2*pad 的方形盒）
    for (let i = 0; i < 4; i++) {
      const x = (i % 2) * cell;
      const y = Math.floor(i / 2) * cell;
      const img = await loadImageSafe(src[i]);
      if (img) {
        const box = cell - 2 * pad;
        const r   = img.width / img.height;
        let w, h;
        if (r >= 1) { w = box;     h = box / r; }
        else        { w = box * r; h = box;     }
        const sx = x + (cell - w) / 2;
        const sy = y + (cell - h) / 2;
        g.drawImage(img, sx, sy, w, h);
      } else if (allowPlaceholders) {
        drawPlaceholder(i);
      } else {
        throw new Error('compose2x2: 圖片載入失敗且未允許占位格');
      }
    }

    try {
      return can.toDataURL('image/png');
    } catch {
      // 少數情況（例如第三方外掛）可能導致畫布被標記為汙染；保守回傳空字串
      return '';
    }
  }

  /* =========================================================
   * 檔案下載：downloadDataUrl(href, filename)
   * - 支援 dataURL / blob: / http(s):
   * - 釋放 blob: URL（若有）
   * ========================================================= */
  function downloadDataUrl(href, filename = 'download.png') {
    try {
      if (!href) return;
      const a = document.createElement('a');
      a.href = href;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (href.startsWith('blob:')) {
        setTimeout(() => URL.revokeObjectURL(href), 1500);
      }
    } catch {
      // 某些行動瀏覽器可能攔截自動下載；此處靜默失敗
    }
  }

  /* =========================================================
   * 導覽列顯示控制：登入時顯示「我的漫畫」
   * - 目標元素 id="linkMy"
   * ========================================================= */
  function setupNavVisibility() {
    const loggedIn = !!(getSession() || getToken());
    try {
      const el = document.getElementById('linkMy');
      if (el) el.hidden = !loggedIn;
    } catch {}
  }
  document.addEventListener('DOMContentLoaded', setupNavVisibility);

  /* =========================================================
   * 對外輸出（各頁可直接呼叫）
   * ========================================================= */
  window.q = q;

  window.getSession = getSession;
  window.setSession = setSession;
  window.clearSession = clearSession;

  window.getToken = getToken;
  window.setToken = setToken;
  window.clearToken = clearToken;

  window.saveJob = saveJob;
  window.loadJob = loadJob;
  window.deleteLocalJob = deleteLocalJob;
  window.listLocalJobs = listLocalJobs;

  window.loadImageSafe = loadImageSafe;
  window.compose2x2 = compose2x2;
  window.downloadDataUrl = downloadDataUrl;

  window.setupNavVisibility = setupNavVisibility;
})();