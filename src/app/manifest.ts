import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Blue Efes",
    short_name: "Blue Efes",
    description: "Turkish charcoal grill & meze house",
    start_url: "/",
    display: "browser",
    background_color: "#f3efe6",
    theme_color: "#f3efe6",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
