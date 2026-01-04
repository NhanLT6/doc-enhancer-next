/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: [
      '@mantine/core',
      '@mantine/hooks',
      '@mantine/notifications',
      '@mantine/modals',
      '@mantine/form',
      '@tiptap/react',
    ],
  },
  // Allow serverless functions to run longer for PDF processing
  serverRuntimeConfig: {
    maxDuration: 60,
  },
};

export default nextConfig;
