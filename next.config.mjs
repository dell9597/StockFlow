/** @type {import("next").NextConfig} */
const config = {
  ...(process.env.STOCKFLOW_E2E === "1"
    ? { distDir: ".next-e2e", typescript: { tsconfigPath: "tsconfig.e2e.json" } }
    : {}),
  turbopack: { root: import.meta.dirname },
};

export default config;
