# cf_ai_pulsewire

An AI-powered chat assistant built on Cloudflare Workers that uses Workers AI with Llama 3.3 and Durable Objects for persistent conversation memory.

## Architecture Overview

The application consists of four main components:

- **Cloudflare Worker** (`src/index.js`): Handles HTTP requests, coordinates between the frontend and backend services, and manages the chat API endpoint.

- **Workers AI**: Provides the Llama 3.3 language model for generating AI responses. The Worker calls `env.AI.run()` with the conversation history to get AI-generated replies.

- **Durable Object** (`src/memory.js`): Manages persistent conversation state. Stores the full message history in `state.storage` and exposes endpoints to append messages and retrieve history.

- **Frontend** (`frontend/`): A static HTML/CSS/JavaScript chat interface that sends user messages to the Worker API and displays the conversation.

### Message Flow

1. User types a message in the frontend and clicks send.
2. Frontend sends a POST request to `/api/chat` with `{ user_input: string }`.
3. Worker receives the request and creates a Durable Object stub using a fixed ID (`idFromName("global")`).
4. Worker appends the user message to the Durable Object's history.
5. Worker retrieves the full conversation history from the Durable Object.
6. Worker calls Workers AI with the history array to generate a response.
7. Worker appends the AI response to the Durable Object history.
8. Worker returns the AI response to the frontend.
9. Frontend displays the response in the chat interface.

## Tech Stack

- **Cloudflare Workers**: Serverless runtime for the backend API
- **Workers AI**: Llama 3.3 8B Instruct model (`@cf/meta/llama-3.3-8b-instruct`)
- **Durable Objects**: Persistent storage for conversation history
- **Wrangler**: Development and deployment tooling
- **Vanilla JavaScript**: Frontend built with HTML, CSS, and JavaScript (no frameworks)

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- Cloudflare account with Workers AI enabled
- Wrangler CLI (installed via npm)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/nshah2006/cf_ai_pulsewire.git
   cd cf_ai_pulsewire
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Authenticate with Cloudflare:
   ```bash
   npx wrangler login
   ```

## Running Locally

1. Start the Worker in development mode:
   ```bash
   npm run dev
   ```
   This starts Wrangler and provides a local URL (typically `http://localhost:8787`).

2. Update the Worker URL in `frontend/script.js`:
   - Open `frontend/script.js`
   - Change `const WORKER_URL = "https://YOUR_WORKER_URL/api/chat";` to your local Worker URL
   - Example: `const WORKER_URL = "http://localhost:8787/api/chat";`

3. Serve the frontend:
   - Open `frontend/index.html` directly in your browser, or
   - Use a simple HTTP server:
     ```bash
     # Using Python
     cd frontend && python3 -m http.server 8000
     
     # Using Node.js http-server
     npx http-server frontend -p 8000
     ```

4. Open the frontend URL in your browser and start chatting.

## Deployment

### Deploy the Worker

Deploy the Worker to Cloudflare:
```bash
npm run deploy
```

After deployment, Wrangler will provide the Worker URL. Update `frontend/script.js` with this URL.

### Deploy the Frontend

The frontend can be deployed to Cloudflare Pages:

1. Connect your GitHub repository to Cloudflare Pages
2. Set the build directory to `frontend/`
3. Set the build command to empty (no build step needed)
4. Deploy

Alternatively, you can use the Wrangler Pages command:
```bash
npm run pages:deploy
```

## Usage

1. Open the frontend interface in your browser.
2. Type a message in the input field at the bottom.
3. Click the send button or press Enter.
4. The user message appears immediately on the right side.
5. A "thinking" animation appears while waiting for the AI response.
6. The AI response appears on the left side when ready.
7. Continue the conversation - all messages are stored in the Durable Object and included in the context for subsequent AI responses.

## Notes for Reviewers

This project demonstrates the following requirements:

- **LLM**: Uses Workers AI with Llama 3.3 (`@cf/meta/llama-3.3-8b-instruct`) to generate conversational responses based on message history.

- **Workflow/Coordination**: The Worker coordinates between the frontend, Durable Object (for memory), and Workers AI (for LLM inference). It handles the complete request lifecycle: receiving user input, updating state, calling the AI, and returning responses.

- **User Input**: The frontend provides a chat interface where users can type messages. The Worker validates and processes user input via the `/api/chat` POST endpoint.

- **Memory/State**: Conversation history is persistently stored in a Durable Object (`ChatMemory`). Each message (user and assistant) is appended to the history array, which is then passed to Workers AI to maintain conversation context across multiple interactions.
