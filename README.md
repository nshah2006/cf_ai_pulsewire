# cf_ai_pulsewire

Cloudflare AI project using Workers, Workers AI, Durable Objects, and Cloudflare Pages.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the Worker in development mode:
   ```bash
   npm run dev
   ```
   This will start Wrangler locally and provide a local URL (e.g., `http://localhost:8787`).

3. Update the Worker URL in `frontend/script.js`:
   - Change `const WORKER_URL = "https://YOUR_WORKER_URL/api/chat";` to your local Worker URL
   - For example: `const WORKER_URL = "http://localhost:8787/api/chat";`

4. Serve the frontend:
   - The frontend can be opened by serving the `frontend/` directory with any simple static server
   - You can open `frontend/index.html` directly in your browser, or use a local server
