import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The chat API reads data/knowledge.md at request time — keep it in the bundle trace.
  outputFileTracingIncludes: {
    "/api/chat": ["./data/knowledge.md"],
  },
};

export default nextConfig;
