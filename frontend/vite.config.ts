import { defineConfig } from "vite";

export default defineConfig({
  base: "./", // alamat file relatif, karena game dibuka dari /games/balap-karung/
  server: { port: 5600, strictPort: true },
  build: {
    target: "es2023",
    chunkSizeWarningLimit: 900, // Three.js memang besar, sekitar 200 KB setelah dimampatkan
  },
});
