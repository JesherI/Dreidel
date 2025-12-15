import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    // Nombre de la PWA
    name: "Dreidel",
    // Nombre corto (usado en la pantalla de inicio)
    short_name: "Dreidel",
    // Descripción que aparecerá en los resultados de búsqueda y en la propia PWA
    description: "Dreidel 3D interactiva",
    // URL de inicio de la aplicación
    start_url: "/",
    // Modo de visualización (standalone hace que se comporte como una app nativa)
    display: "standalone",
    // Color de fondo del splash screen
    background_color: "#ffffff",
    // Color de la barra de tareas / barra del navegador
    theme_color: "#ffffff",
    // Iconos que usa la PWA (puedes cambiar la ruta y el tipo si prefieres PNG, SVG, etc.)
    icons: [
      {
        // Cambia este `src` por el icono que quieras usar para Dreidel
        src: "/logo-dreidel.png",
        // Tamaños que el navegador podrá elegir según la pantalla
        sizes: "16x16 24x24 32x32 64x64",
        // Tipo MIME del archivo
        type: "image/png",
      },
    ],
  };
}
