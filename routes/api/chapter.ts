/**
 * API route for fetching a specific chapter.
 * Proxies the HelloAO API and adds caching headers.
 */

import { type Handlers } from "fresh/server";
import { getChapter } from "@/lib/bible-api.ts";

export const handler: Handlers = {
  async GET(req) {
    try {
      const url = new URL(req.url);
      const translation = url.searchParams.get("translation");
      const book = url.searchParams.get("book");
      const chapterParam = url.searchParams.get("chapter");

      if (!translation || !book || !chapterParam) {
        return new Response(
          JSON.stringify({
            error: "Missing required parameters: translation, book, chapter",
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          },
        );
      }

      const chapter = Number.parseInt(chapterParam, 10);
      if (Number.isNaN(chapter) || chapter < 1) {
        return new Response(
          JSON.stringify({ error: "Invalid chapter number" }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          },
        );
      }

      const chapterData = await getChapter(translation, book, chapter);

      return new Response(JSON.stringify(chapterData), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=3600", // 1 hour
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
