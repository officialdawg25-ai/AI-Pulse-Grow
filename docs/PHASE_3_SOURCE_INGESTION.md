# Phase 3 — Business source ingestion foundation

**Status: private storage, authenticated document upload and bounded single-page website text capture deployed. Runtime upload/fetch smoke tests with a real workspace account remain outstanding.**

## Infrastructure created
- Private R2 bucket: `ai-pulse-grow-sources`
- Bucket location hint: WEUR; storage class: Standard
- Worker: `ai-pulse-grow-source-ingestion`
- R2 bucket is bound privately to the Worker. No public R2 domain or public bucket access was enabled.
- Worker validates the Supabase user session and checks the caller's own organization membership before accepting source uploads or downloads.
- The Worker uses the user's JWT and the public Supabase publishable key for PostgREST operations. It does not hold or expose the service-role key.

## Supported capture
- File upload: PDF, TXT, CSV, JSON, DOCX, XLSX, PPTX; 20 MB maximum. Original files are stored privately in R2.
- Object keys are namespaced by organization and use a random source path.
- File records are written to `business_sources` with `storage_provider=cloudflare_r2`, private object key and metadata.
- If the database insert fails after the R2 write, the Worker deletes the uploaded object.
- Downloads require an authenticated workspace member and are streamed through the Worker; direct public object access is not configured.
- Website capture: one explicit HTTPS page fetch, public hostname only, maximum 2 MB response, 10-second request timeout, up to three redirects, HTML/XHTML/plain text only.
- HTML capture removes script, style, navigation, footer, header, form, SVG and iframe elements, then stores extracted body text as a private R2 text file.
- The user must confirm ownership or authority to process the supplied website. The source URL, fetch time, extraction method and SHA-256 hash are recorded.
- Website capture does not follow links, crawl a domain or call an AI model. The saved text is marked `needs_review`.

## Not yet implemented
- Multi-page crawling, sitemap discovery, scheduled refresh and robots-policy evaluation.
- PDF/Office text extraction, OCR, chunking, embeddings, semantic retrieval and automated fact extraction.
- Source deletion/retention lifecycle, per-workspace quotas, per-user rate limiting and malware scanning.
- An authenticated upload/download/website-fetch smoke test with a real workspace account has not been run.

## Frontend
The Business DNA workspace includes document upload, explicit one-page website text capture, private downloads and source-linked fact review. Cloudflare Pages preview and production build variables include the source-ingestion Worker URL.

## Cost and safety
- The bucket was created empty; no customer files or test data were uploaded.
- No public bucket or custom domain is enabled. No paid third-party parser or AI call is part of source capture.
- Storage and request charges depend on actual future use and the applicable Cloudflare plan; this implementation does not promise zero operating cost.
- Uploaded source content is untrusted data, including prompt-injection attempts embedded in websites and documents. The current AI gateway does not pass raw source text to a model. Only owner/admin-verified facts are included in AI context.
