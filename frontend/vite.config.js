import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const api = process.env.API_URL || "http://127.0.0.1:3001";
const headers = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
const http = {
  host: "127.0.0.1",
  port: Number(process.env.FRONTEND_PORT || 3000),
  strictPort: true,
  proxy: { "/api": api },
  headers,
};

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  server: { ...http, fs: { allow: [import.meta.dirname] } },
  preview: {
    ...http,
    allowedHosts: [".trycloudflare.com"],
    headers: {
      ...headers,
      "Content-Security-Policy":
        "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self' https://smartcaptcha.yandexcloud.net; frame-src https://smartcaptcha.yandexcloud.net; connect-src 'self' https://smartcaptcha.yandexcloud.net; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    },
  },
});
