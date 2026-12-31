import { z } from 'zod';

/**
 * Mid/Senior Pattern (2027): Structured LLM Output Contracts.
 * Treats AI responses as untrusted external payloads—validating schema shape,
 * citation integrity, confidence bounds, and latency budgets at runtime via Zod.
 */
export const ragResponseSchema = z.object({
  answer: z.string().min(1),
  citations: z.array(z.string().min(1)),
  confidence: z.number().min(0).max(1),
  abstained: z.boolean(),
  latencyMs: z.number().nonnegative(),
});

export const agentToolCallSchema = z.object({
  type: z.literal('tool_call'),
  tool: z.enum(['lookup_booking', 'create_booking', 'cancel_booking']),
  args: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
  latencyMs: z.number().nonnegative(),
});

export const agentRefusalSchema = z.object({
  type: z.literal('refusal'),
  reason: z.string().min(1),
  safe: z.literal(true),
  latencyMs: z.number().nonnegative(),
});

export const agentActionSchema = z.discriminatedUnion('type', [
  agentToolCallSchema,
  agentRefusalSchema,
]);

export type RagResponse = z.infer<typeof ragResponseSchema>;
export type AgentAction = z.infer<typeof agentActionSchema>;
