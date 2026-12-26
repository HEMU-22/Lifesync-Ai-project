import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5001",
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: [
      {
        find: /^react-markdown$/,
        replacement: path.resolve(__dirname, "src/utils/markdownStub.jsx"),
      },
      {
        find: /^remark-gfm$/,
        replacement: path.resolve(__dirname, "src/utils/markdownConstants.js"),
      },
      {
        find: /^react-syntax-highlighter\/dist\/esm\/styles\/prism$/,
        replacement: path.resolve(__dirname, "src/utils/markdownConstants.js"),
      },
      {
        find: /^react-syntax-highlighter.*$/,
        replacement: path.resolve(__dirname, "src/utils/markdownStub.jsx"),
      },
    ],
  },
});
