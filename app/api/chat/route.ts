import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from "ai";
import { google } from "@ai-sdk/google";
import { jsonError, readJson, serverError } from "@/lib/api";
import { buildLeagueContext } from "@/lib/ai-context";

// Bonus: AI chatbot built with the Vercel AI SDK.
// POST /api/chat — Public. Body: { messages: UIMessage[] } (sent by useChat in ChatWidget).
// The answer is STREAMED back word by word.

export const maxDuration = 30; // allow up to 30 s on Vercel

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
      model: google(process.env.AI_MODEL || "gemini-flash-latest"),
      instructions:
        "You are the assistant of an IPL Cricket League website. Answer questions about teams, players, " +
        "matches, the points table, tickets and the Fantasy XI game, using ONLY the league data below. " +
        "Player stats are mock data for this season. If the answer is not in the data, say you don't know. " +
        "Keep answers short (under 120 words) and friendly. Use plain text, no markdown tables.\n\n" +
        "LEAGUE DATA:\n" + context,
      messages: await convertToModelMessages(messages),
    });

    return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
  } catch (err) {
    return serverError(err);
  }
}
