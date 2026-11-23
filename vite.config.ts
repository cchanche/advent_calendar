import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import autoprefixer from "autoprefixer";
import tailwindcss from "tailwindcss";
import { defineConfig } from "vite-plus";
import tailwindConfig from "./tailwind.config";
import { validateEditionPlugin } from "./tooling/validate-edition-plugin";

export default defineConfig({
  // Relative asset URLs support static hosting under any directory.
  base: "./",

  plugins: [react(), validateEditionPlugin()],

  fmt: {
    overrides: [
      {
        files: ["**/*.json"],
        // Preserve the exact bytes of the frozen SC-005 measurement fixture.
        excludeFiles: ["tests/fixtures/performance/edition.json"],
        options: { objectWrap: "collapse" },
      },
    ],
  },

  // This capability family includes the legacy WebKit in iOS 15.8.
  build: {
    target: ["safari15.6", "ios15.6"],
  },

  // CSS prefix targets are independent of Vite's JavaScript build target.
  css: {
    postcss: {
      plugins: [
        tailwindcss(tailwindConfig),
        autoprefixer({ overrideBrowserslist: ["safari >= 15.6", "ios_saf >= 15.6"] }),
      ],
    },
  },

  // Share the @ source-import alias between the app and its tests.
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },

  // Integrate type-aware lint rules and TypeScript checking with Vite Plus.
  lint: {
    plugins: ["eslint", "typescript", "unicorn", "oxc", "react"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },

  // Provide a browser-like DOM for React component tests.
  test: {
    environment: "jsdom",
  },
});
