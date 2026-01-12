import type { NextConfig } from "next";

const repoName = "guitar-music-theory";
const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? `/${repoName}` : "",
  assetPrefix: isProd ? `/${repoName}/` : "",
  /* config options here */
};

export default nextConfig;
