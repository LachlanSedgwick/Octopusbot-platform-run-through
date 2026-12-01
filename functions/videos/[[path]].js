// Cloudflare Pages Function for /videos/*.
// Cloudflare Pages static hosting ignores HTTP Range requests (it always sends the whole file),
// but iPhone/iPad Safari needs byte ranges (206 Partial Content) to play and seek video.
// This serves the same MP4 from the site's own assets and answers Range requests properly.
// Runs on the free plan (100,000 requests a day).

export async function onRequest({ request, env }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  // Fetch the static file without the Range header.
  const assetUrl = new URL(request.url);
  const asset = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: "GET" }));
  const range = request.headers.get("Range");
  if (asset.status !== 200) return asset;

  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=2592000");

  if (!range) {
    return new Response(request.method === "HEAD" ? null : asset.body, { status: 200, headers });
  }

  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  const buf = await asset.arrayBuffer();
  const size = buf.byteLength;
  if (!m || (m[1] === "" && m[2] === "")) {
    headers.set("Content-Length", String(size));
    return new Response(request.method === "HEAD" ? null : buf, { status: 200, headers });
  }

  let start, end;
  if (m[1] === "") {
    // "bytes=-500" means the last 500 bytes
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start > end || start >= size) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}`, "Accept-Ranges": "bytes" } });
  }

  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(request.method === "HEAD" ? null : buf.slice(start, end + 1), { status: 206, headers });
}
