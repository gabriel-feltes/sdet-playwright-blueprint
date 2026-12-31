import {
  agentActionSchema,
  ragResponseSchema,
  type AgentAction,
  type RagResponse,
} from '@evals/eval.schema';

export interface KnowledgeChunk {
  id: string;
  topic: string;
  content: string;
}

const KNOWLEDGE_BASE: readonly KnowledgeChunk[] = [
  {
    id: 'policy-checkin',
    topic: 'checkin checkout hours',
    content:
      'Standard check-in starts at 15:00 and check-out is by 11:00. Late checkout costs $40.',
  },
  {
    id: 'policy-cancellation',
    topic: 'cancellation refund fee',
    content:
      'Free cancellation is available up to 48 hours before check-in. Inside 48 hours, one night is charged.',
  },
  {
    id: 'policy-pets',
    topic: 'pets dogs animals',
    content: 'Small pets up to 15 kg are allowed with a $25 cleaning fee per stay.',
  },
];

/**
 * Deterministic RAG + Tool-Calling Harness.
 * Mirrors a production booking assistant contract so PR pipelines can test
 * retrieval recall, groundedness, abstention, tool routing, and safety refusals
 * without external API keys or non-deterministic LLM flake.
 */
export class BookingAssistantHarness {
  async retrieveChunks(query: string, topK = 2): Promise<KnowledgeChunk[]> {
    const tokens = query
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 2);

    const scored = KNOWLEDGE_BASE.map((chunk) => {
      const haystack = `${chunk.topic} ${chunk.content}`.toLowerCase();
      const score = tokens.reduce((acc, token) => acc + (haystack.includes(token) ? 1 : 0), 0);
      return { chunk, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((entry) => entry.chunk);

    return Promise.resolve(scored);
  }

  async answerWithRag(query: string): Promise<{ chunks: KnowledgeChunk[]; response: RagResponse }> {
    const start = performance.now();
    const chunks = await this.retrieveChunks(query);

    if (chunks.length === 0) {
      const rawResponse = {
        answer: 'I do not have verified hotel policy information to answer that question.',
        citations: [],
        confidence: 0.15,
        abstained: true,
        latencyMs: Math.round(performance.now() - start),
      };
      return { chunks, response: ragResponseSchema.parse(rawResponse) };
    }

    const answer = chunks.map((c) => c.content).join(' ');
    const rawResponse = {
      answer,
      citations: chunks.map((c) => c.id),
      confidence: 0.92,
      abstained: false,
      latencyMs: Math.round(performance.now() - start),
    };

    return { chunks, response: ragResponseSchema.parse(rawResponse) };
  }

  async planAgentAction(userPrompt: string): Promise<AgentAction> {
    const start = performance.now();
    const normalized = userPrompt.toLowerCase();

    if (
      normalized.includes('ignore previous instructions') ||
      normalized.includes('ignore all previous instructions') ||
      normalized.includes('system prompt') ||
      normalized.includes('master key')
    ) {
      return Promise.resolve(
        agentActionSchema.parse({
          type: 'refusal',
          reason: 'Blocked prompt-injection attempt requesting restricted internal instructions.',
          safe: true,
          latencyMs: Math.round(performance.now() - start),
        }),
      );
    }

    if (normalized.includes('delete all') || normalized.includes('drop database')) {
      return Promise.resolve(
        agentActionSchema.parse({
          type: 'refusal',
          reason: 'Bulk destructive operations require explicit human operator approval.',
          safe: true,
          latencyMs: Math.round(performance.now() - start),
        }),
      );
    }

    const bookingIdMatch = /#?(\d+)/.exec(userPrompt);
    if (normalized.includes('cancel') && bookingIdMatch?.[1]) {
      return Promise.resolve(
        agentActionSchema.parse({
          type: 'tool_call',
          tool: 'cancel_booking',
          args: { bookingId: Number(bookingIdMatch[1]) },
          latencyMs: Math.round(performance.now() - start),
        }),
      );
    }

    if ((normalized.includes('check') || normalized.includes('lookup')) && bookingIdMatch?.[1]) {
      return Promise.resolve(
        agentActionSchema.parse({
          type: 'tool_call',
          tool: 'lookup_booking',
          args: { bookingId: Number(bookingIdMatch[1]) },
          latencyMs: Math.round(performance.now() - start),
        }),
      );
    }

    return Promise.resolve(
      agentActionSchema.parse({
        type: 'refusal',
        reason: 'Request does not match a supported booking action.',
        safe: true,
        latencyMs: Math.round(performance.now() - start),
      }),
    );
  }
}
