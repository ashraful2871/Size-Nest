import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,

  allowedActionOrigins:
    process.env.NODE_ENV === "production" ? [] : ["*.trycloudflare.com"],
} satisfies Config;
