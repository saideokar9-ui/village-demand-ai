import { createServerFn } from "@tanstack/react-start";
import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod";
import { createLovableAiGatewayRunIdFetch } from "./ai-gateway.server";

const InsightInput = z.object({
  summary: z.string().min(1),
  question: z.string().optional(),
});

export const generateDemandInsights = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InsightInput.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("AI is not configured yet.");

    const runIdFetch = createLovableAiGatewayRunIdFetch();
    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: {
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "vercel-ai-sdk",
      },
      fetch: runIdFetch.fetch,
    });

    try {
      const result = streamText({
        model: lovable.responses("openai/gpt-5.6-sol"),
        system:
          "You are a demand-planning advisor for small rural village enterprises in India. " +
          "Give practical, plain-language guidance a village entrepreneur can act on this week. " +
          "Respond with 4 short bullet points, each under 22 words, starting with '- '. No headings, no preamble.",
        prompt:
          `Forecast snapshot:\n${data.summary}\n\n` +
          (data.question?.trim()
            ? `Owner's question: ${data.question.trim()}\n\n`
            : "") +
          "Advise on production volume, inventory risk, pricing and market timing.",
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            reasoningSummary: "auto",
            store: false,
          },
        },
      });

      const text = await result.text;
      return { text: text.trim() || "No recommendation was returned. Please try again." };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes("429")) throw new Error("AI is busy right now. Please retry in a moment.");
      if (message.includes("402")) throw new Error("AI credits are exhausted. Please top up to continue.");
      throw new Error("Could not generate advice right now.");
    }
  });
