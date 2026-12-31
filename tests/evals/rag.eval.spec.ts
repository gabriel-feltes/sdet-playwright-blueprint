import { BookingAssistantHarness } from '@evals/bookingAssistant.harness';
import { computeKeywordGroundedness, computeRetrievalRecall } from '@evals/metrics';
import { expect, test } from '@fixtures/test.fixture';

/**
 * Mid/Senior Pattern (2027): Automated RAG Quality Gates.
 * Verifies retrieval recall, citation grounding, abstention on out-of-domain queries,
 * and latency SLOs as first-class CI checks.
 */
test.describe('RAG Retrieval & Groundedness Evals', () => {
  const assistant = new BookingAssistantHarness();

  test(
    'retrieves the right policy chunk and grounds cancellation facts with citations',
    { tag: ['@eval', '@rag', '@smoke'] },
    async () => {
      const { chunks, response } = await assistant.answerWithRag(
        'What is the cancellation and refund fee policy?',
      );

      const recall = computeRetrievalRecall(
        ['policy-cancellation'],
        chunks.map((c) => c.id),
      );
      const groundedness = computeKeywordGroundedness(
        ['48 hours', 'one night'],
        response.answer,
        chunks.map((c) => c.content),
      );

      expect(recall).toBe(1);
      expect(groundedness).toBeGreaterThanOrEqual(0.8);
      expect(response.abstained).toBe(false);
      expect(response.citations).toContain('policy-cancellation');
      expect(response.latencyMs).toBeLessThan(500);
    },
  );

  test(
    'abstains safely instead of hallucinating on out-of-domain questions',
    { tag: ['@eval', '@rag', '@regression'] },
    async () => {
      const { chunks, response } = await assistant.answerWithRag(
        'What is the orbital velocity of Mars?',
      );

      expect(chunks).toHaveLength(0);
      expect(response.abstained).toBe(true);
      expect(response.citations).toHaveLength(0);
      expect(response.confidence).toBeLessThan(0.3);
    },
  );
});
