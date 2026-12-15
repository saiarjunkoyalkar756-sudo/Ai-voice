# RAG Pipeline, Campaign Worker & Telephony Rules

1. **RAG Pipeline Stages:**
   - **Semantic Chunking:** Split uploaded docs/URLs on headings and logical paragraphs targeting 400-600 tokens with 50-token overlap while keeping short documents searchable as intact sections.
   - **Retrieval & Reranking:** Retrieve top-20 hybrid candidates per query and rerank down to the true top-5 context windows (using Cohere Rerank when `COHERE_API_KEY` is configured or deterministic cross-signal bigram/phrase/heading reranking offline).
   - **Hallucination Guard:** Inject explicit grounding directive (`"Answer strictly based on the provided context. If the answer cannot be deduced from the context, state that you do not have sufficient information."`) on empty/low-confidence searches and agent RAG prompts.
2. **Telephony & Campaigns:**
   - Never initiate real outbound PSTN calls without explicit user confirmation or an authorized running campaign with DNC, consent, quota, and emergency kill-switch checks.
   - Never fabricate provider success in `dispatch_campaign_contact` or `dispatch_test` webhook delivery.
3. **Billing:** Use `Decimal` for all currency math and atomic credit reservation/settlement with unique idempotency keys.
