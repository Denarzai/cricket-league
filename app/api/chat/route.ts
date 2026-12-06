import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from "ai";
import { google } from "@ai-sdk/google";
import { jsonError, readJson, serverError } from "@/lib/api";
import { buildLeagueContext } from "@/lib/ai-context";

// Bonus: AI chatbot built with the Vercel AI SDK.
// POST /api/chat — Public. Body: { messages: UIMessage[] } (sent by useChat in ChatWidget).
// The answer is STREAMED back word by word.

export const maxDuration = 30; // allow up to 30 s on Vercel

// Turns a Gemini error into a short message for the chat window
function friendlyError(error: unknown): string {
  console.error("AI chat error:", error); // full details only in the server logs
  const text = error instanceof Error ? error.message : String(error);
  if (/quota|rate.?limit|429|RESOURCE_EXHAUSTED/i.test(text)) {
    return "The AI assistant has reached its free daily limit. Please try again later.";
  }
  return "Sorry, the assistant could not answer that.";
}

export async function POST(req: Request) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return jsonError("The AI assistant is not set up (missing GOOGLE_GENERATIVE_AI_API_KEY).", 503);
    }

    const body = (await readJson(req)) as { messages?: UIMessage[] } | null;
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      return jsonError("messages must be a non-empty array.", 400);
    }
    // Keep only the last 10 messages so a long chat cannot send a huge request
    const messages = body.messages.slice(-10);

    const context = await buildLeagueContext();

    const result = streamText({
      model: google(process.env.AI_MODEL || "gemini-flash-lite-latest"),
      // Gemini "thinks" silently before it answers, which made users wait 5-15 s with no words.
      // Our questions are simple look-ups, so we ask for the least thinking: answers start in ~1-2 s.
      reasoning: "minimal",
      // The free Gemini plan has a daily request limit. Retrying a "limit reached" error
      // only makes the user wait longer, so we fail fast and show a clear message instead.
      maxRetries: 0,
      instructions:
        "You are the assistant of an IPL Cricket League website. Answer questions about teams, players, " +
        "matches, the points table, tickets and the Fantasy XI game, using ONLY the league data below. " +
        "Player stats are mock data for this season. If the answer is not in the data, say you don't know. " +
        "Keep answers short (under 120 words) and friendly. Use plain text, no markdown tables.\n\n" +
        "LEAGUE DATA:\n" + context,
      messages: await convertToModelMessages(messages),
    });

    return createUIMessageStreamResponse({
      // onError decides what the browser sees when Gemini fails. We never send the raw error
      // (it can contain internal details), only a short message the chat window shows.
      stream: toUIMessageStream({ stream: result.stream, onError: friendlyError }),
    });
  } catch (err) {
    return serverError(err);
  }
}
