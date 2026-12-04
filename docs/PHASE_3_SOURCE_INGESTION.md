# Phase 3 — Business source ingestion foundation

**Status: storage and authenticated source capture deployed; content extraction and indexing remain pending.**

## Infrastructure created
- Private R2 bucket: `ai-pulse-grow-sources`
- Bucket location hint: WEUR; storage class: Standard
- Worker: `ai-pulse-grow-source-ingestion`
- R2 bucket is bound privately to the Worker. No public R2 domain or public bucket access was enabled.
- Worker validates the Supabase user session and checks the caller's own organization membership before accepting source uploads or downloads.
- The Worker uses the user's JWT and the public Supabase publishable key for PostgREST operations. It does not hold or expose the service-role key.

## Supported capture
- File upload: PDF, TXT, CSV, JSON, DOCX, XLSX, PPTX; 20 MB maximum.
- Object keys are namespaced by organization and use a random source path.
- File records are written to `business_sources` with `storage_provider=cloudflare_r2`, private object key and metadata.
- If the database insert fails after the R2 write, the Worker deletes the uploaded object.
- Downloads require an authenticated workspace member and are streamed through the Worker; direct public object access is not configured.
- HTTPS website URLs can be recorded as source references.

## Not yet implemented
- Website fetching/crawling, PDF/Office text extraction, OCR, chunking, embeddings, semantic retrieval and provenance-backed Business DNA fact extraction.
- URL ingestion currently records the URL only. It does not fetch or analyse the remote page.
- Source deletion/retention lifecycle and quota enforcement beyond the per-file 20 MB limit.
- Per-user rate limiting and malware scanning.
- An authenticated upload/download smoke test with a real workspace account has not been run.

## Frontend
The Business DNA workspace now includes a source library for document upload, HTTPS URL capture and private downloads. Cloudflare Pages preview and production build variables include the source-ingestion Worker URL.

## Cost and safety
- The bucket was created empty; no customer files or test data were uploaded.
- No public bucket, custom domain, paid third-party parser, AI call or external crawl has been enabled.
- Storage and request charges depend on actual future use and the applicable Cloudflare plan; this implementation does not promise zero operating cost.
- Uploaded source content must be treated as untrusted input, including prompt-injection attempts embedded in websites and documents. Later extraction and agent workflows must preserve provenance and never execute instructions found in source material.
