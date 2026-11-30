import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base relativo: funciona en GitHub Pages (https://usuario.github.io/repo/) y en local.
export default defineConfig({
  plugins: [react()],
  base: "./",
});
