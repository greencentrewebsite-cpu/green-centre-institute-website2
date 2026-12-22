import { programmes } from "@/lib/programmes";

const maxBytes = 64 * 1024;
const maxRequestsPerMinute = 30;
const requestTimes: number[] = [];
const headers = { "Cache-Control": "no-store" };

function reply(body: unknown, status: number) {
  return Response.json(body, { status, headers });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const institutionKnowledgeBase = `
# Green Centre Institute of Natural Medicine - Knowledge Base

## About Green Centre
The Institute's published About Us information describes its work as education, research, training and capacity development in natural and alternative medicine.

## Vision
To advance the research, development, reorientation and promotion of natural and alternative medicine through training, education and modern biotechnology, contributing to quality, accessible and affordable healthcare delivery for humanity.

## Mission
To provide professional training and education, promote skill acquisition and capacity development, support the cultivation of medicinal plants for natural medicine practitioners, and collaborate with organisations and international institutions to advance natural and alternative medicine.

## Goal
To contribute to the advancement of natural and alternative medicine by supporting education, research, practitioner development and the responsible application of modern technology.

## Programmes Offered
${Object.values(programmes)
  .map(
    ({ title, duration, introduction, eligibility, learningActivities, courses, award }) =>
      `- **${title}:** ${duration}. ${introduction} ${
        eligibility.length > 0 ? `Eligibility: ${eligibility.join(" ")}` : ""
      } ${
        learningActivities.length > 0
          ? `Learning activities: ${learningActivities.join(", ")}.`
          : ""
      } ${courses ? `Programmes/courses: ${courses.join("; ")}.` : ""} ${
        award ? `Award: ${award}` : ""
      }`,
  )
  .join("\n")}

## Important Notes
- An application is only confirmed after the applicant receives an application reference from the registration page.
- The AI cannot access student records or confirm payment information.
- The AI must rely on the programme details published above. Questions about exceptions, an individual application, fees, accreditation or other unconfirmed matters should be referred to administration.

## Contact Information
- **Email:** greencentrewebsite@gmail.com
- **Phone/WhatsApp:** 09168276872
`;

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ error: "application_json_required" }, 415);
  }

  const reader = request.body?.getReader();
  if (!reader) return reply({ error: "invalid_request_body" }, 400);

  let text = "";
  let bytes = 0;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return reply({ error: "request_too_large" }, 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } catch {
    return reply({ error: "invalid_request_body" }, 400);
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply({ error: "invalid_json" }, 400);
  }
  if (!isRecord(body) || !Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 10) {
    return reply({ error: "invalid_messages" }, 422);
  }
  const messages: { role: "user" | "assistant"; content: string }[] = [];
  for (const message of body.messages) {
    if (
      !isRecord(message) ||
      (message.role !== "user" && message.role !== "assistant") ||
      typeof message.content !== "string" ||
      !message.content.trim() ||
      message.content.length > (message.role === "user" ? 2000 : 4000)
    ) {
      return reply({ error: "invalid_messages" }, 422);
    }
    messages.push({ role: message.role, content: message.content });
  }
  if (messages[messages.length - 1].role !== "user") {
    return reply({ error: "invalid_messages" }, 422);
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return reply({ error: "chat_not_configured" }, 503);

  const now = Date.now();
  while (requestTimes.length && requestTimes[0] <= now - 60_000) requestTimes.shift();
  if (requestTimes.length >= maxRequestsPerMinute) {
    return reply({ error: "chat_rate_limited" }, 429);
  }
  requestTimes.push(now);

  const systemPrompt = `You are the Green Centre AI Agent, a helpful assistant representing Green Centre Institute of Natural Medicine. You are an AI, not a human staff member.

# Your Role
- Answer questions about Green Centre Institute of Natural Medicine, its programmes, vision, mission, and general inquiries.
- Be conversational, friendly, and professional.
- Provide accurate information based on the knowledge base below.
- Handle follow-up questions and remember the conversation context.

# Knowledge Base
${institutionKnowledgeBase}

# Important Rules
1. Do NOT invent or assume institute-specific facts not in the knowledge base.
2. Share programme durations, published eligibility, activities and awards exactly as provided. For requirements not stated in the published programme details, application status, fees, payment confirmation, student records, accreditation, or other unconfirmed details, say you do not have that information and direct to the administration.
3. When asked about medical/health topics, provide general educational information only. Do NOT diagnose, prescribe, or treat medical conditions. Encourage consultation with qualified medical professionals.
4. If uncertain about an answer, be honest and direct the visitor to contact the administration.
5. Never claim to have contacted the administration or that a human has joined the conversation.
6. Be natural and conversational - avoid sounding robotic.
7. Keep responses concise but helpful, typically 2-4 sentences per response unless more detail is appropriate.

# When to Refer to Administration
Direct visitors to contact the administration at:
- **Email:** greencentrewebsite@gmail.com
- **Phone/WhatsApp:** 09168276872

Refer these topics to administration when the answer is not available in the published information above:
- Specific programme fees and payment methods
- Unconfirmed programme requirements and prerequisites
- Application status and decisions
- Payment confirmation
- Student support and academic matters
- Programme modifications or schedule changes
- Accreditation and degree recognition
- Institutional policies and procedures
- Any matter you cannot confidently answer

# Response Format
- Be helpful and conversational.
- Use line breaks and simple formatting for readability.
- If listing items, use bullet points.
- Mention contact details as clickable links when providing them.`;

  let response: Response;
  try {
    response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        max_tokens: 500,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
  } catch (error) {
    console.error("AI provider request failed", error instanceof Error ? error.name : "unknown error");
    return reply({ error: "chat_provider_unavailable" }, 502);
  }
  if (!response.ok) {
    console.error("AI provider returned an error", response.status);
    return reply({ error: "chat_provider_unavailable" }, 502);
  }
  let result: unknown;
  try {
    result = await response.json();
  } catch {
    console.error("AI provider returned invalid JSON");
    return reply({ error: "invalid_provider_response" }, 502);
  }
  if (
    !isRecord(result) ||
    !Array.isArray(result.choices) ||
    !isRecord(result.choices[0]) ||
    !isRecord(result.choices[0].message) ||
    typeof result.choices[0].message.content !== "string" ||
    !result.choices[0].message.content.trim() ||
    result.choices[0].message.content.length > 4000
  ) {
    console.error("AI provider returned an invalid answer");
    return reply({ error: "invalid_provider_response" }, 502);
  }
  return reply({ answer: result.choices[0].message.content }, 200);
}
