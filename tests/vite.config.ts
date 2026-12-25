import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["unit/**/*.test.{ts,tsx}"],
    coverage: {
      allowExternal: true,
      include: ["../packages/*/src/**/*.{ts,tsx}"],
      thresholds: { statements: 90, branches: 80, functions: 90, lines: 90 },
    },
  },
});
