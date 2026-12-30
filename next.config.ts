import type { NextConfig } from "next";

// Allow next/image to optimize only the exact Supabase Storage bucket path
// that holds storefront images. The hostname comes from the public Supabase
// project URL so no broad remote image patterns are opened.
function getSupabaseImageRemotePatterns(): NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
> {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();

  if (!rawUrl) {
    return [];
  }

  try {
    const url = new URL(rawUrl);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return [];
    }

    return [
      {
        protocol: url.protocol === "https:" ? "https" : "http",
        hostname: url.hostname,
        ...(url.port ? { port: url.port } : {}),
        pathname: "/storage/v1/object/public/flamingstore-images/**",
        search: "",
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      {
        source: '/admin',
        destination: '/admin/products',
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: getSupabaseImageRemotePatterns(),
  },
  experimental: {
    agentFeedback: true,
    serverActions: {
      // Image uploads are capped at 5 MB each in the application layer. A
      // product can submit up to 4 images (20 MB total), and the store profile
      // can submit a logo and hero image together, so leave room for multipart
      // boundaries and form fields.
      bodySizeLimit: '24mb',
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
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
