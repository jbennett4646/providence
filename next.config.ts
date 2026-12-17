import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Short public address for the marketing slides.
  async rewrites() {
    return [{ source: "/slides", destination: "/slides.pdf" }];
  },
  // PGlite ships WebAssembly and data files; load it from node_modules rather than bundling it.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Course content and migrations are read from disk at runtime.
  outputFileTracingIncludes: {
    "/**": ["./content/grade-*/**/*.json", "./drizzle/**/*", "./assets/fonts/*"],
    // The texts library is large; only the pages that read it carry it.
    "/texts/**": ["./content/texts/*.json"],
    "/course/**": ["./content/texts/index.json"],
  },
};

export default nextConfig;
