import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  dev: {
    server: {
      port: 3002,
      strictPort: true,
    },
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    name: "WortWeise",
    description: "Look up German words while you read.",
    permissions: ["activeTab", "scripting"],
    host_permissions: ["http://localhost:3001/*"],
    action: {
      default_title: "WortWeise",
    },
  },
});
