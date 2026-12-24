import type { NextConfig } from "next";
import { bibliographyRedirects } from "./src/talks/prototipar-con-ia/bibliography";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // SAMEORIGIN, not DENY: PhoneEmbed iframes same-origin prototype routes
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Development only: lets phones on the home Wi-Fi open the dev server.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // Short links for the GIF talk: the audience opens the Nespresso
    // prototype inside a session so their taps are counted apart from the
    // portfolio's own numbers. `ensayo` is the rehearsal session.
    const prototype = "/projects/nespresso-color-filter/homepage";
    return [
      { source: "/gif", destination: `${prototype}?s=gif`, permanent: false },
      {
        source: "/gif-ensayo",
        destination: `${prototype}?s=ensayo`,
        permanent: false,
      },
      // The talk's satisfaction survey, live and rehearsal.
      { source: "/voto-ensayo", destination: "/voto?s=ensayo", permanent: false },
      // The talk's reading list: /b/<slug> → the source.
      ...bibliographyRedirects(),
    ];
  },
  async rewrites() {
    return [
      {
        source: "/tools/:slug",
        destination: "/tools/:slug/index.html",
      },
      {
        source: "/tools/:slug/",
        destination: "/tools/:slug/index.html",
      },
    ];
  },
};

export default nextConfig;
