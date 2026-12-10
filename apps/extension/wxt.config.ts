import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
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
