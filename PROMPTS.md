# PROMPTS

This file documents the AI prompts used during the development of this project. It serves as a record of how AI tools were utilized to plan, implement, and refine the application.

## High Level Planning

- Initial project planning prompt: Requested setup of a Cloudflare Workers project using Workers AI (Llama 3.3), Durable Objects for chat memory, and a separate Cloudflare Pages frontend. The prompt outlined the architecture and technology choices.

## Implementation Prompts

- **Prompt 1**: Initialize Git repository, create .gitignore for Cloudflare Workers project, and prepare for GitHub push with initial commit.

- **Prompt 2**: Configure `wrangler.toml` with Workers AI binding (`AI`), Durable Object binding (`CHAT_MEMORY` with class `ChatMemory`), and migration block for production deployment.

- **Prompt 3**: Implement `ChatMemory` Durable Object class in `src/memory.js` with endpoints for appending messages (`POST /append`) and retrieving history (`GET /history`), including error handling.

- **Prompt 4**: Implement main Worker in `src/index.js` to handle POST requests to `/api/chat`, integrate with Durable Object for memory management, call Workers AI with Llama 3.3, and return AI responses with CORS support.

- **Prompt 5**: Build polished, modern frontend UI in `frontend/` folder with clean HTML structure, CSS animations (fade-in messages, thinking indicator), and vanilla JavaScript for API integration. Requirements included no external dependencies and self-contained implementation.

- **Prompt 6**: Add local development instructions to README.md, including setup steps, how to run `wrangler dev`, and how to configure the frontend Worker URL.

- **Prompt 7**: Write complete README.md with architecture overview, tech stack, setup instructions, deployment guide, usage instructions, and notes for reviewers explaining how the project satisfies assignment requirements.

- **Prompt 8**: Establish version control workflow requiring feature branches, commit messages with prompt numbers, and automatic branch creation/push after each prompt completion.

## Additional Prompts

_Add any additional prompts used during development here._
