import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LEARNIX — Learn to Code",
    short_name: "LEARNIX",
    description: "Learn programming through guided lessons, practice, and coding games.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf8f4",
    theme_color: "#7957d5",
    orientation: "any",
    categories: ["education", "productivity"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }
    ]
  };
}
