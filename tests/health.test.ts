import assert from "node:assert/strict";
import { afterEach, test, vi } from "vitest";
import { GET } from "../src/app/api/health/route";

afterEach(() => vi.unstubAllEnvs());
test("production disables even the health endpoint with test credentials configured", async () => {
  const token = "x".repeat(32);
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("STOCKFLOW_TEST_API_ENABLED", "true");
  vi.stubEnv("STOCKFLOW_TEST_API_TOKEN", token);
  vi.stubEnv("STOCKFLOW_TEST_ACTOR_ID", "31e328d3-36a0-4e56-908a-ed4018572698");
  const response = await GET(
    new Request("http://localhost/api/health", { headers: { authorization: "Bearer " + token } }),
  );
  assert.equal(response.status, 503);
  assert.match(response.headers.get("content-type") ?? "", /application\/json/);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  assert.equal((await response.json()).error.code, "API_DISABLED");
});
