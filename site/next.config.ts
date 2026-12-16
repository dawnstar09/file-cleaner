import type { NextConfig } from "next";

// GitHub Pages serves the site under /file-cleaner. A custom domain later only needs
// NEXT_PUBLIC_BASE_PATH="" and NEXT_PUBLIC_SITE_URL changed in the Pages workflow.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/file-cleaner";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
