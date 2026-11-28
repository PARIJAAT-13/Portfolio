import openNextWorker, {
  DOQueueHandler,
  DOShardedTagCache,
  BucketCachePurge,
} from "./.open-next/worker.js";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge };

interface WorkerEnv {
  ASSETS?: {
    fetch: (input: Request | string, init?: RequestInit) => Promise<Response>;
  };
  [key: string]: unknown;
}

interface WorkerContext {
  waitUntil: (promise: Promise<unknown>) => void;
  passThroughOnException?: () => void;
}

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), geolocation=(), payment=(), usb=(), microphone=(self)",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' mailto:;",
};

function withSecurityHeaders(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [key, val] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(key)) {
      headers.set(key, val);
    }
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

function parseByteRange(
  rangeHeader: string,
  totalSize: number
): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;

  const [, startStr, endStr] = match;
  if (startStr === "" && endStr === "") return null;

  let start: number;
  let end: number;

  if (startStr === "") {
    const suffixLen = Number(endStr);
    if (!Number.isFinite(suffixLen) || suffixLen <= 0) return null;
    start = Math.max(0, totalSize - suffixLen);
    end = totalSize - 1;
  } else {
    start = Number(startStr);
    end = endStr === "" ? totalSize - 1 : Math.min(Number(endStr), totalSize - 1);
  }

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end < start ||
    start >= totalSize
  ) {
    return null;
  }

  return { start, end };
}

function getMediaHeaders(
  pathname: string,
  totalSize: number,
  etag: string | null
): Headers {
  const headers = new Headers();
  const isMp4 = pathname.endsWith(".mp4");
  const isJpg = pathname.endsWith(".jpg") || pathname.endsWith(".jpeg");
  const isImmutable =
    pathname.endsWith("-desktop.mp4") || pathname.endsWith("-mobile.mp4");

  headers.set(
    "Content-Type",
    isMp4 ? "video/mp4" : isJpg ? "image/jpeg" : "application/octet-stream"
  );
  headers.set("Accept-Ranges", "bytes");
  headers.set(
    "Cache-Control",
    isImmutable ? "public, max-age=31536000, immutable" : "public, max-age=86400"
  );
  headers.set("Content-Length", String(totalSize));
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (etag) headers.set("ETag", etag);
  return headers;
}

async function handleVideoAssetRequest(
  request: Request,
  url: URL,
  env: WorkerEnv
): Promise<Response | null> {
  if (!env.ASSETS || (request.method !== "GET" && request.method !== "HEAD")) {
    return null;
  }

  const assetRes = await env.ASSETS.fetch(
    new Request(url.toString(), { method: "GET" })
  );
  if (!assetRes.ok) {
    return assetRes;
  }

  const etag = assetRes.headers.get("etag");
  const contentLengthHeader = assetRes.headers.get("content-length");
  let totalSize = contentLengthHeader ? Number(contentLengthHeader) : NaN;

  if (request.method === "HEAD") {
    let bufferLen = totalSize;
    if (!Number.isFinite(bufferLen) || bufferLen <= 0) {
      const buf = await assetRes.arrayBuffer();
      bufferLen = buf.byteLength;
    } else {
      await assetRes.body?.cancel();
    }
    return new Response(null, {
      status: 200,
      headers: getMediaHeaders(url.pathname, bufferLen, etag),
    });
  }

  const rangeHeader = request.headers.get("range");
  if (!rangeHeader) {
    const headers = new Headers(assetRes.headers);
    const computed = getMediaHeaders(
      url.pathname,
      Number.isFinite(totalSize) ? totalSize : 0,
      etag
    );
    computed.forEach((value, key) => {
      if (key === "content-length" && (!Number.isFinite(totalSize) || totalSize <= 0)) {
        return;
      }
      headers.set(key, value);
    });
    return new Response(assetRes.body, {
      status: 200,
      headers,
    });
  }

  const buffer = await assetRes.arrayBuffer();
  totalSize = buffer.byteLength;

  const parsed = parseByteRange(rangeHeader, totalSize);
  if (!parsed) {
    return new Response(null, {
      status: 416,
      headers: {
        "Content-Range": `bytes */${totalSize}`,
        "Accept-Ranges": "bytes",
      },
    });
  }

  const { start, end } = parsed;
  const slice = buffer.slice(start, end + 1);
  const headers = getMediaHeaders(url.pathname, slice.byteLength, etag);
  headers.set("Content-Range", `bytes ${start}-${end}/${totalSize}`);

  return new Response(slice, {
    status: 206,
    headers,
  });
}

const worker = {
  async fetch(
    request: Request,
    env: WorkerEnv,
    ctx: WorkerContext
  ): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/video/")) {
      const mediaResponse = await handleVideoAssetRequest(request, url, env);
      if (mediaResponse) return mediaResponse;
    }
    const res = await openNextWorker.fetch(request, env, ctx);
    return withSecurityHeaders(res);
  },
};

export default worker;
