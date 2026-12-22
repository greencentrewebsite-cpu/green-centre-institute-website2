import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins:
    process.env.CODESPACE_NAME && process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN
      ? [`${process.env.CODESPACE_NAME}-3100.${process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`]
      : [],
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "greencentre.org",
        pathname:
          "/wp-content/uploads/slider/cache/ea7539b4f9cfdc685501dc8bba177fd2/slide1.jpg",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
