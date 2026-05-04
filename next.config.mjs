import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  // This must point to your source file.
  // If your sw.ts is in the root, change this to "sw.ts"
  swSrc: "src/sw.ts",

  // This is the output file name that the browser will look for
  swDest: "public/sw.js",

  // 'disable' is set based on environment.
  // We usually disable it in development to avoid caching issues while coding.
  disable: process.env.NODE_ENV === "development",

  // Forced reload on update to ensure users don't get stuck with old code
  reloadOnOnline: true,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Add any other Next.js config here (images, rewrites, etc.)
  images: {
    unoptimized: true, // Common for PWA/Static exports
  },
};

export default withSerwist(nextConfig);
