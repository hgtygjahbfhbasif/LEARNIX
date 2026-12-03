import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.learnix.app",
  appName: "LEARNIX",
  webDir: "native-shell",
  server: process.env.LEARNIX_WEB_URL
    ? { url: process.env.LEARNIX_WEB_URL, cleartext: false }
    : undefined,
  bundledWebRuntime: false,
  android: { allowMixedContent: false },
  ios: { contentInset: "automatic" },
};

export default config;
