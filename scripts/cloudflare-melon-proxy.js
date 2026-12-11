// Deploy gratis di Cloudflare Workers (Free Plan: 100.000 request/hari)
// Lalu simpan URL worker (mis. https://melon-proxy.username.workers.dev/?url=)
// ke GitHub Secret: MELON_PROXY_URL
export default {
  async fetch(request) {
    const reqUrl = new URL(request.url);
    const target = reqUrl.searchParams.get("url");
    if (!target || !target.startsWith("https://www.melon.com/")) {
      return new Response("Invalid target", { status: 400 });
    }
    const res = await fetch(target, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
        "Referer": "https://www.melon.com/"
      }
    });
    const body = await res.text();
    return new Response(body, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("Content-Type") || "text/html; charset=utf-8",
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
};
