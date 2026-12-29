import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sent by someone you trust", short_name: "Trust prototype", description: "An unofficial design concept by Leishemba Kanglei.",
    start_url: "/app/b/b1", scope: "/", display: "standalone", background_color: "#ffffff", theme_color: "#f1eee8",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
