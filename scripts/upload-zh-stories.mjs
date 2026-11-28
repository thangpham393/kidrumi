#!/usr/bin/env node
// Đẩy ảnh/âm thanh/video "Truyện tiếng Trung cho con" lên Supabase Storage.
//
// Nguồn: public/stories-zh/<id>/...  (do scripts/import-zh-stories.py tạo, KHÔNG commit)
// Đích : bucket công khai "stories-zh", cùng đường dẫn <id>/...
// Trang web đọc từ  <SUPABASE_URL>/storage/v1/object/public/stories-zh/<id>/...
//
// Chạy:  node --env-file=.env.local scripts/upload-zh-stories.mjs [id ...] [--force]
//  - Chỉ đẩy truyện đã nhập XONG (có trong stories.generated.json).
//  - Bỏ qua tệp đã có trên Storage (cùng kích thước) trừ khi --force.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";
// Dùng thẳng storage-js (supabase-js kéo theo realtime đòi WebSocket của Node 22+).
import { StorageClient } from "@supabase/storage-js";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "public", "stories-zh");
const BUCKET = "stories-zh";
const TYPES = { ".webp": "image/webp", ".mp3": "audio/mpeg", ".mp4": "video/mp4" };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Thiếu NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (chạy với --env-file=.env.local)");
  process.exit(1);
}
const storage = new StorageClient(`${url}/storage/v1`, {
  apikey: key,
  Authorization: `Bearer ${key}`,
});
const sb = { storage };

const force = process.argv.includes("--force");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const ready = JSON.parse(
  readFileSync(join(ROOT, "app", "chinese", "story", "stories.generated.json"), "utf8"),
);

async function ensureBucket() {
  const { data } = await sb.storage.getBucket(BUCKET);
  if (data) return;
  const { error } = await sb.storage.createBucket(BUCKET, {
    public: true,
    allowedMimeTypes: Object.values(TYPES),
  });
  if (error) throw error;
  console.log("Đã tạo bucket", BUCKET);
}

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// Kích thước các tệp đã có trên Storage dưới một thư mục.
async function remoteSizes(prefix) {
  const out = new Map();
  const { data } = await sb.storage.from(BUCKET).list(prefix, { limit: 1000 });
  for (const o of data ?? []) {
    const p = prefix ? `${prefix}/${o.name}` : o.name;
    if (o.id === null) for (const [k, v] of await remoteSizes(p)) out.set(k, v);
    else out.set(p, o.metadata?.size ?? -1);
  }
  return out;
}

async function main() {
  await ensureBucket();
  let up = 0, skip = 0;
  const ids = readdirSync(SRC).filter(
    (id) => ready[id] && (!only.length || only.includes(id)),
  ).sort();
  for (const id of ids) {
    const have = force ? new Map() : await remoteSizes(id);
    const files = walk(join(SRC, id)).filter((p) => TYPES[extname(p)]);
    let n = 0;
    for (const p of files) {
      const dest = relative(SRC, p);
      const body = readFileSync(p);
      if (have.get(dest) === body.length) { skip++; continue; }
      // Mạng chập chờn → thử lại vài lần trước khi bỏ cuộc.
      for (let tries = 1; ; tries++) {
        const { error } = await sb.storage.from(BUCKET).upload(dest, body, {
          contentType: TYPES[extname(p)],
          cacheControl: "31536000",
          upsert: true,
        });
        if (!error) break;
        if (tries >= 4) throw new Error(`${dest}: ${error.message}`);
        await new Promise((r) => setTimeout(r, 1500 * tries));
      }
      n++; up++;
    }
    console.log(n ? `↑ ${id}: ${n} tệp` : `= ${id}`);
  }
  console.log(`Xong: đẩy ${up} tệp, bỏ qua ${skip} tệp đã có.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
