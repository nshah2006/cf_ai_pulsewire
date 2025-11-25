# PulseWire Edge Chat

AI-powered chat assistant running on Cloudflare Workers AI

## 🚀 Overview

PulseWire Edge Chat is a fully serverless AI chat application built for the Cloudflare AI optional assignment. This project demonstrates a complete end-to-end serverless architecture using Cloudflare's edge computing platform.

The application provides a real-time conversational AI experience powered by:

- **Cloudflare Workers** - Serverless backend API handling HTTP requests and coordinating services
- **Durable Objects** - Persistent, stateful storage for maintaining conversation history across sessions
- **Workers AI** - Edge-deployed Llama 3.1 model for fast, low-latency AI inference
- **Cloudflare Pages** - Static frontend hosting (or local development server) for the chat interface

Built entirely on Cloudflare's edge network, PulseWire delivers global performance with minimal infrastructure overhead.

## ✨ Features

- **Real-time chat interface** - Clean, modern UI with smooth animations and responsive design
- **Persistent conversation memory** - Durable Objects store chat history per session
- **Llama 3.1 inference** - Powered by `@cf/meta/llama-3.1-8b-instruct` model
- **Beautiful lightweight UI** - Vanilla JavaScript frontend with no framework dependencies
- **Edge-deployed** - Globally distributed for low latency worldwide
- **CORS-enabled** - Ready for cross-origin frontend deployments
- **Input validation** - Automatic truncation of long messages and history capping

## 🔧 Tech Stack

- **Cloudflare Workers** - Serverless JavaScript runtime at the edge
- **Durable Objects** - SQLite-based persistent storage for stateful data
- **Workers AI** - Edge-deployed machine learning inference
- **Node.js + JavaScript** - Runtime and development environment
- **Wrangler CLI** - Cloudflare development and deployment tooling
- **Cloudflare Pages** - Static site hosting (or local HTTP server)
- **Vanilla HTML/CSS/JS** - Zero-dependency frontend implementation

## 🧱 Architecture

```
┌─────────────┐
│   Frontend  │  (Static HTML/CSS/JS)
│  (Browser)  │
└──────┬──────┘
       │ POST /api/chat
       │ { user_input: "..." }
       ▼
┌─────────────────────────────────────┐
│      Cloudflare Worker              │
│      (src/index.js)                 │
│                                      │
│  1. Validate input                  │
│  2. Get Durable Object stub         │
│  3. Append user message             │
│  4. Retrieve conversation history   │
│  5. Call Workers AI                 │
│  6. Append AI response              │
│  7. Return JSON response            │
└──────┬──────────────────┬───────────┘
       │                  │
       │                  │
       ▼                  ▼
┌──────────────┐  ┌──────────────┐
│   Durable    │  │  Workers AI  │
│   Object     │  │  (Llama 3.1) │
│ (ChatMemory) │  │              │
│              │  │              │
│ - /append    │  │ - Inference  │
│ - /history   │  │ - Streaming  │
└──────────────┘  ┌──────────────┘
```

### Message Flow

1. **User Input** - User types a message in the frontend chat interface
2. **API Request** - Frontend sends POST request to `/api/chat` with `{ user_input: string }`
3. **Worker Processing** - Worker validates input, creates Durable Object stub using `idFromName("global")`
4. **Memory Update** - Worker appends user message to Durable Object history via `/append` endpoint
5. **History Retrieval** - Worker fetches full conversation history from Durable Object via `/history` endpoint
6. **AI Inference** - Worker calls Workers AI with conversation history to generate response
7. **Response Storage** - Worker appends AI response back to Durable Object history
8. **Response Delivery** - Worker returns `{ content: string }` JSON to frontend
9. **UI Update** - Frontend displays AI response in chat interface

## 📦 Project Structure

```
cf_ai_pulsewire/
├── src/
│   ├── index.js          # Main Worker entry point - handles /api/chat endpoint
│   └── memory.js         # ChatMemory Durable Object class - manages conversation state
├── frontend/
│   ├── index.html        # Chat UI HTML structure
│   ├── style.css         # Modern, responsive styling with animations
│   └── script.js         # Frontend logic - API calls and UI updates
├── wrangler.toml         # Cloudflare Workers configuration (bindings, migrations)
├── package.json          # Node.js dependencies and npm scripts
├── PROMPTS.md            # Documentation of AI prompts used during development
└── README.md             # This file
```

### Key Files

- **`src/index.js`** - Main Worker that handles HTTP requests, coordinates Durable Object calls, and invokes Workers AI
- **`src/memory.js`** - Durable Object class that persists conversation history in `state.storage`
- **`frontend/`** - Self-contained static frontend with no build step required
- **`wrangler.toml`** - Defines Workers AI binding, Durable Object binding, and migration configuration

## 🚀 Deployment URLs

### Worker Endpoint
**Production:** `https://cf-ai-pulsewire.nirmalshah221.workers.dev/api/chat`

### Frontend (Cloudflare Pages)
**Production:** _Deploy to Cloudflare Pages and update this URL_

To deploy the frontend:
1. Connect this repository to Cloudflare Pages
2. Set build directory to `frontend/`
3. Set build command to empty (no build step)
4. Deploy and update the URL above

## 🛠 Local Development

### Prerequisites

- **Node.js** v18 or higher
- **npm** or **yarn** package manager
- **Cloudflare account** with Workers AI enabled
- **Wrangler CLI** (installed automatically via npm)

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/nshah2006/cf_ai_pulsewire.git
   cd cf_ai_pulsewire
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Authenticate with Cloudflare:**
   ```bash
   npx wrangler login
   ```

### Running the Worker Locally

Start the Worker in development mode:

```bash
npm run dev
```

This will:
- Start Wrangler dev server (typically at `http://localhost:8787`)
- Enable hot-reload for code changes
- Provide local access to Workers AI and Durable Objects

### Running the Frontend Locally

1. **Update the Worker URL** in `frontend/script.js`:
   ```javascript
   const WORKER_URL = "http://localhost:8787/api/chat";
   ```

2. **Serve the frontend** using one of these methods:

   **Option A: Using npx serve**
   ```bash
   npx serve frontend -p 3000
   ```

   **Option B: Using Python**
   ```bash
   cd frontend
   python3 -m http.server 8000
   ```

   **Option C: Using Node.js http-server**
   ```bash
   npx http-server frontend -p 8000
   ```

3. **Open in browser:**
   - Navigate to `http://localhost:3000` (or your chosen port)
   - Start chatting!

### Development Scripts

- `npm run dev` - Start Worker in development mode
- `npm run deploy` - Deploy Worker to Cloudflare
- `npm run pages:dev` - Start Pages dev server for frontend
- `npm run pages:deploy` - Deploy frontend to Cloudflare Pages

## 📝 Usage

1. **Open the chat interface** in your browser (local or deployed)
2. **Type a message** in the input field at the bottom
3. **Send** by clicking the send button or pressing Enter
4. **View responses** - User messages appear on the right, AI responses on the left
5. **Continue conversation** - All messages are stored in Durable Object memory for context

### API Endpoint

**POST** `/api/chat`

**Request Body:**
```json
{
  "user_input": "Hello, how are you?"
}
```

**Response:**
```json
{
  "content": "Hello! I'm doing well, thank you for asking..."
}
```

**Error Responses:**
- `400` - Missing or invalid `user_input`
- `404` - Invalid endpoint
- `500` - Internal server error

## 🎯 Assignment Requirements

This project satisfies the Cloudflare AI optional assignment requirements:

- **✅ LLM Integration** - Uses Workers AI with Llama 3.1 (`@cf/meta/llama-3.1-8b-instruct`) to generate conversational responses based on message history

- **✅ Workflow/Coordination** - The Worker coordinates between the frontend, Durable Object (for memory), and Workers AI (for LLM inference). It handles the complete request lifecycle: receiving user input, updating state, calling the AI, and returning responses

- **✅ User Input** - The frontend provides a chat interface where users can type messages. The Worker validates and processes user input via the `/api/chat` POST endpoint with input length validation

- **✅ Memory/State** - Conversation history is persistently stored in a Durable Object (`ChatMemory`). Each message (user and assistant) is appended to the history array, which is then passed to Workers AI to maintain conversation context across multiple interactions. History is capped to the last 20 messages to prevent oversized context

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

Built for the Cloudflare AI optional assignment using:
- Cloudflare Workers platform
- Workers AI (Llama 3.1 model)
- Durable Objects for stateful storage
