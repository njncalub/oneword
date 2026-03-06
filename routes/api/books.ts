/**
 * API route for fetching books for a specific translation.
 * Proxies the HelloAO API and adds caching headers.
 */

import { type Handlers } from "fresh/server";
import { getBooks } from "@/lib/bible-api.ts";

export const handler: Handlers = {
  async GET(req) {
    try {
      const url = new URL(req.url);
      const translation = url.searchParams.get("translation");

      if (!translation) {
        return new Response(
          JSON.stringify({ error: "Missing translation parameter" }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          },
        );
      }

      const books = await getBooks(translation);

      return new Response(JSON.stringify(books), {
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
