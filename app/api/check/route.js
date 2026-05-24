import { promises as dnsPromises } from "dns";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");

  if (!url) {
    return Response.json({ exists: false }, { status: 400 });
  }

  try {
    let domain;
    try {
      const parsed = new URL(url);
      domain = parsed.hostname;
    } catch {
      return Response.json({ exists: false });
    }

    // 1. DNS check using public resolvers to prevent ISP DNS hijacking/redirection
    const resolver = new dnsPromises.Resolver();
    resolver.setServers(["8.8.8.8", "1.1.1.1"]);

    let dnsExists = false;
    for (const type of ["A", "AAAA", "CNAME"]) {
      try {
        await resolver.resolve(domain, type);
        dnsExists = true;
        break;
      } catch {
        // continue trying other record types
      }
    }

    // Fallback to local system resolver for local hostnames (like localhost)
    if (!dnsExists) {
      try {
        await dnsPromises.lookup(domain);
        dnsExists = true;
      } catch {
        // Not found locally either
      }
    }

    if (!dnsExists) {
      return Response.json({ exists: false });
    }

    // 2. HTTP check to verify the server actually responds to requests.
    // We accept ANY status code response as proof of life (200, 403, 404, 500, etc.).
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      // Try HEAD first (faster and doesn't download page body)
      await fetch(url, {
        method: "HEAD",
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        },
        signal: controller.signal,
        next: { revalidate: 0 }
      });
      return Response.json({ exists: true });
    } catch (err) {
      if (err.name === "AbortError") {
        return Response.json({ exists: false });
      }
      
      // Fallback to GET if HEAD failed (some servers block HEAD)
      const getController = new AbortController();
      const getTimeoutId = setTimeout(() => getController.abort(), 6000);
      try {
        await fetch(url, {
          method: "GET",
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
          },
          signal: getController.signal,
          next: { revalidate: 0 }
        });
        return Response.json({ exists: true });
      } catch {
        return Response.json({ exists: false });
      } finally {
        clearTimeout(getTimeoutId);
      }
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    console.error("Website check failed:", error);
    return Response.json({ exists: false });
  }
}
