import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";
import { staticPages } from "./static-pages";

export default defineConfig({
  plugins: [react(), staticPages()],
  resolve: { tsconfigPaths: true },
  build: { outDir: "../../dist", emptyOutDir: true },
});
