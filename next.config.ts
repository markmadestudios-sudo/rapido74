import type { NextConfig } from "next";

// Plain static files for IONOS Web Hosting. Https, headers and caching live in public/.htaccess.
const config: NextConfig = {
  output: "export",
  trailingSlash: true, // /privacidad/ is a real folder, so Apache needs no rewrite rules
  reactStrictMode: true,
};

export default config;
