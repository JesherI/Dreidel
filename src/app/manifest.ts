import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pirinola",
    short_name: "Pirinola",
    description: "Pirinola 3D interactiva",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "16x16 24x24 32x32 64x64",
        type: "image/x-icon",
      },
    ],
  };
}

