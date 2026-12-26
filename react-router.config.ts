import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,

  // Dev এ Shopify CLI এর cloudflare tunnel থেকে action এর অনুমতি।
  // "**" কারণ tunnel এর ঠিকানা কখনো কখনো দুই স্তরের হয় (যেমন xxx.z1.trycloudflare.com)
  allowedActionOrigins:
    process.env.NODE_ENV === "production"
      ? []
      : ["sizenest.ashrafulash.com", "**.trycloudflare.com"],
} satisfies Config;
