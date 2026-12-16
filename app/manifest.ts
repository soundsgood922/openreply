import type { MetadataRoute } from "next";

// Lets a self-hosted instance be installed to the home screen: on iOS via
// Share -> "Add to Home Screen", on Android through the install prompt. It then
// opens standalone, without browser chrome, which makes checking campaigns from
// a phone practical.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "聲藝留言機器人︱後台管理",
    short_name: "聲藝留言機器人",
    description: "IG／FB 留言自動回覆與私訊管理",
    start_url: "/dashboard",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f3f4ef",
    theme_color: "#f3f4ef",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
