/* =========================================================
   API BUKU TAMU — Vercel Serverless Function (Zero Dependencies)
   Mendukung Vercel Blob REST API (BLOB_READ_WRITE_TOKEN) atau
   Upstash Redis REST API (KV_REST_API_URL / UPSTASH_REDIS_REST_URL).
   ========================================================= */

const crypto = require("crypto");

const KEY = "guestbook:v1";
const BLOB_NOTES_PREFIX = "guestbook/notes/";
const BLOB_RATE_PREFIX = "guestbook/rate/";
const MAX_KEEP = 100;
const PAGE = 50;
const RATE_MAX = 5;
const RATE_WINDOW = 3600;
const NAME_MAX = 24;
const MSG_MAX = 140;

function redisCreds() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

function blobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN || "";
}

async function redis(commands) {
  const c = redisCreds();
  if (!c) {
    const e = new Error("storage_not_configured");
    e.code = 503;
    throw e;
  }
  const r = await fetch(`${c.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!r.ok) {
    const e = new Error(`upstash_${r.status}`);
    e.code = 502;
    throw e;
  }
  const out = await r.json();
  return out.map((x) => x.result);
}

async function blobList(prefix, limit = PAGE) {
  const tok = blobToken();
  const url = `https://blob.vercel-storage.com/?prefix=${encodeURIComponent(prefix)}&limit=${limit}`;
  const r = await fetch(url, {
    headers: { Authorization: `Bearer ${tok}` },
    cache: "no-store",
  });
  if (!r.ok) {
    const e = new Error(`blob_list_${r.status}`);
    e.code = 502;
    throw e;
  }
  const data = await r.json();
  return Array.isArray(data.blobs) ? data.blobs : [];
}

async function blobPutJson(pathname, obj) {
  const tok = blobToken();
  const cleanPath = String(pathname || "").replace(/^\/+/, "");
  const r = await fetch(`https://blob.vercel-storage.com/${cleanPath}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${tok}`,
      "x-api-version": "7",
      "x-vercel-blob-access": "public",
      "x-add-random-suffix": "0",
      "x-allow-overwrite": "1",
      "x-content-type": "application/json",
    },
    body: JSON.stringify(obj),
  });
  if (!r.ok) {
    const e = new Error(`blob_put_${r.status}`);
    e.code = 502;
    throw e;
  }
  return r.json();
}

async function blobDeleteUrls(urls) {
  if (!Array.isArray(urls) || !urls.length) return;
  const tok = blobToken();
  await fetch("https://blob.vercel-storage.com/delete", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tok}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ urls }),
  });
}

const clean = (v, max) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f\u007f\u200b-\u200d\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

const ipOf = (req) =>
  (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
  req.headers["x-real-ip"] ||
  "anon";

const ipHash = (req) =>
  crypto
    .createHash("sha256")
    .update(ipOf(req) + "|" + (process.env.GUESTBOOK_ADMIN_TOKEN || "rafie-gb"))
    .digest("hex")
    .slice(0, 14);

const isOwner = (req) => {
  const secret = process.env.GUESTBOOK_ADMIN_TOKEN;
  if (!secret) return false;
  const sent = req.headers["x-admin-token"];
  return typeof sent === "string" && sent.length > 0 && sent === secret;
};

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try {
    return JSON.parse(raw || "{}");
  } catch {
    return {};
  }
}

async function listNotesBlob() {
  const blobs = await blobList(BLOB_NOTES_PREFIX, PAGE);
  if (!blobs.length) return [];
  const items = await Promise.all(
    blobs.map(async (b) => {
      try {
        const res = await fetch(b.url, { cache: "no-store" });
        if (!res.ok) return null;
        const parsed = await res.json();
        return parsed && parsed.name && parsed.msg ? parsed : null;
      } catch {
        return null;
      }
    })
  );
  return items.filter(Boolean).sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));
}

async function checkBlobRateLimit(req) {
  const bucket = Math.floor(Date.now() / (RATE_WINDOW * 1000));
  const path = `${BLOB_RATE_PREFIX}${bucket}_${ipHash(req)}.json`;
  const existing = await blobList(path, 1);
  let count = 0;
  if (existing.length) {
    try {
      const r = await fetch(existing[0].url, { cache: "no-store" });
      if (r.ok) {
        const j = await r.json();
        count = Number(j.count) || 0;
      }
    } catch {}
  }
  if (count >= RATE_MAX) return false;
  await blobPutJson(path, { count: count + 1, bucket });
  return true;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  const useRedis = Boolean(redisCreds());
  const useBlob = !useRedis && Boolean(blobToken());

  try {
    if (!useRedis && !useBlob) {
      return res.status(503).json({ ok: false, error: "storage_not_configured" });
    }

    /* ---------- BACA PESAN PUBLIK ---------- */
    if (req.method === "GET") {
      if (useRedis) {
        const [rows] = await redis([["LRANGE", KEY, "0", String(PAGE - 1)]]);
        const notes = (rows || [])
          .map((s) => {
            try {
              return JSON.parse(s);
            } catch {
              return null;
            }
          })
          .filter(Boolean);
        return res.status(200).json({ ok: true, notes });
      }

      const notes = await listNotesBlob();
      return res.status(200).json({ ok: true, notes });
    }

    /* ---------- TULIS PESAN PUBLIK ---------- */
    if (req.method === "POST") {
      const body = await readBody(req);
      if (clean(body.website, 50)) return res.status(200).json({ ok: true, skipped: true });

      const name = clean(body.name, NAME_MAX);
      const msg = clean(body.msg || body.message, MSG_MAX);
      if (!name || !msg) return res.status(400).json({ ok: false, error: "kosong" });

      if (useRedis) {
        const rkey = `gb:rate:${ipHash(req)}`;
        const [hits] = await redis([["INCR", rkey]]);
        if (hits === 1) await redis([["EXPIRE", rkey, String(RATE_WINDOW)]]);
        if (hits > RATE_MAX) {
          return res.status(429).json({ ok: false, error: "Sabar ya, udah kebanyakan kirim. Coba lagi nanti." });
        }

        const note = {
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
          name,
          msg,
          ts: Date.now(),
        };
        await redis([
          ["LPUSH", KEY, JSON.stringify(note)],
          ["LTRIM", KEY, "0", String(MAX_KEEP - 1)],
        ]);
        return res.status(201).json({ ok: true, note });
      }

      const allowed = await checkBlobRateLimit(req);
      if (!allowed) {
        return res.status(429).json({ ok: false, error: "Sabar ya, udah kebanyakan kirim. Coba lagi nanti." });
      }

      const now = Date.now();
      const id = now.toString(36) + Math.random().toString(36).slice(2, 8);
      const revTs = String(Math.max(0, 9999999999999 - now)).padStart(13, "0");
      const note = { id, name, msg, ts: now };

      await blobPutJson(`${BLOB_NOTES_PREFIX}${revTs}_${id}.json`, note);

      const allBlobs = await blobList(BLOB_NOTES_PREFIX, 150);
      if (allBlobs.length > MAX_KEEP) {
        const staleUrls = allBlobs.slice(MAX_KEEP).map((b) => b.url);
        await blobDeleteUrls(staleUrls);
      }

      return res.status(201).json({ ok: true, note });
    }

    /* ---------- HAPUS PESAN (KHUSUS PEMILIK) ---------- */
    if (req.method === "DELETE") {
      if (!isOwner(req)) return res.status(403).json({ ok: false, error: "gak boleh" });

      const id = clean((req.query && req.query.id) || (await readBody(req)).id, 40);
      if (!id) return res.status(400).json({ ok: false, error: "id kosong" });

      if (useRedis) {
        const [rows] = await redis([["LRANGE", KEY, "0", "-1"]]);
        const keep = (rows || []).filter((s) => {
          try {
            return JSON.parse(s).id !== id;
          } catch {
            return false;
          }
        });
        const cmds = [["DEL", KEY]];
        if (keep.length) cmds.push(["RPUSH", KEY, ...keep]);
        await redis(cmds);
        return res.status(200).json({ ok: true, removed: (rows || []).length - keep.length });
      }

      const blobs = await blobList(BLOB_NOTES_PREFIX, 150);
      const matches = blobs.filter((b) => b.pathname.includes(`_${id}.json`));
      if (matches.length) await blobDeleteUrls(matches.map((b) => b.url));
      return res.status(200).json({ ok: true, removed: matches.length });
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ ok: false, error: "metode gak didukung" });
  } catch (err) {
    const code = err.code === 503 ? 503 : err.code === 502 ? 502 : 500;
    console.error("guestbook:", err.message);
    return res.status(code).json({
      ok: false,
      error: code === 503 ? "storage_not_configured" : "server_error",
    });
  }
};
