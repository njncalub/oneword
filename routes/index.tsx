import { Head } from "fresh/runtime";
import { define } from "../utils.ts";
import { ReaderIsland } from "../islands/ReaderIsland.tsx";

export default define.page(function Home() {
  return (
    <>
      <Head>
        <title>oneword — Bible Speed Reader</title>
        <meta
          name="description"
          content="A Bible speed reader using RSVP (Rapid Serial Visual Presentation) with ORP alignment for efficient reading."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta charset="utf-8" />
      </Head>
      <main class="app-container">
        <ReaderIsland />
      </main>
    </>
  );
});
