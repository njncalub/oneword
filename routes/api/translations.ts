/**
 * API route for fetching available Bible translations.
 * Proxies the HelloAO API and adds caching headers.
 */

import { type Handlers } from "fresh/server";
import { getTranslations } from "@/lib/bible-api.ts";

export const handler: Handlers = {
  async GET() {
    try {
      const translations = await getTranslations();

      return new Response(JSON.stringify(translations), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=86400", // 24 hours
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return new Response(
        JSON.stringify({ error: message }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
  },
};
