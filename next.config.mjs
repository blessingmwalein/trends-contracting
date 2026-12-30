// Addresses used by the previous WordPress site.
const moved = [
  ["/portfolio", "/projects"],
  ["/about/mission-vision-and-values", "/about/mission-vision-values"],
  ["/trends-contracting", "/companies/trends-contracting"],
  ["/trends-earth-resources", "/companies/trends-earth-resources"],
  ["/trends-construction", "/companies/trends-construction"],
  ["/case/mining", "/projects/khaya-quarry-mine"],
  ["/case/road-stabilisation", "/projects/road-stabilisation"],
  ["/case/construction-fossil", "/projects/fossil-construction"],
  ["/case/construction-chinhoyi-mall", "/projects/chinhoyi-mall"],
  ["/case/civil-works-trabablas-interchange", "/projects/trabablas-interchange"],
  ["/case/logistics", "/projects/logistics"],
  ["/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug", "/news/:slug"],
  ["/category/:path*", "/news"],
  ["/category-portfolio/:path*", "/projects"],
  ["/news/page/:page", "/news"],
];

/** Plain JavaScript so the server needs no TypeScript to read it.
 * @type {import("next").NextConfig} */
const config = {
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
  typedRoutes: false,
  async redirects() {
    return moved.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
    ];
    if (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https")) headers.push({ key: "Strict-Transport-Security", value: "max-age=63072000" });
    return [{ source: "/:path*", headers }];
  },
};

export default config;
