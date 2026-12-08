import type { BrowserContext } from "@playwright/test";
export async function authorizeBrowser(context: BrowserContext, origin: string) {
  const url = new URL(origin);
  if (url.protocol !== "http:" || url.hostname !== "127.0.0.1" || url.origin !== origin)
    throw Error("Use the exact HTTP loopback origin");
  const token = process.env.STOCKFLOW_TEST_API_TOKEN;
  if (!token || token.length < 32)
    throw Error("Set STOCKFLOW_TEST_API_TOKEN to the server test credential");
  await context.route(origin + "/api/**", async (route) => {
    const request = route.request();
    const frame = request.frame();
    if (
      new URL(request.url()).origin !== origin ||
      frame.parentFrame() ||
      new URL(frame.url()).origin !== origin
    )
      return route.abort();
    // Keep the credential in Node. Do not follow redirects with authentication.
    const response = await route.fetch({
      headers: { ...request.headers(), authorization: "Bearer " + token },
      maxRedirects: 0,
    });
    try {
      await route.fulfill({ response });
    } finally {
      await response.dispose();
    }
  });
}
