// Main Worker entry point
// This file handles incoming HTTP requests and routes them to appropriate handlers

import { ChatMemory } from "./memory.js";
export { ChatMemory };

// Constants
const MAX_USER_INPUT_LENGTH = 1000;
const MAX_HISTORY_MESSAGES = 20;

// Helper function to create JSON responses with CORS headers
function jsonResponse(data, status = 200) {
    return new Response(
        JSON.stringify(data),
        {
            status,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
        }
    );
}

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;

        // Handle CORS preflight requests
        if (request.method === 'OPTIONS') {
            return new Response(null, {
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type',
                },
            });
        }

        // Handle POST /api/chat
        if (request.method === 'POST' && path === '/api/chat') {
            try {
                // Parse request body
                const body = await request.json();
                let userInput = body.user_input;

                // Validate user input
                if (!userInput || typeof userInput !== 'string' || userInput.trim() === '') {
                    return jsonResponse({ error: 'Missing or empty user_input' }, 400);
                }

                // Trim user input to maximum length
                if (userInput.length > MAX_USER_INPUT_LENGTH) {
                    userInput = userInput.substring(0, MAX_USER_INPUT_LENGTH).trim();
                }

                // Get Durable Object stub with fixed ID
                const id = env.CHAT_MEMORY.idFromName('global');
                const stub = env.CHAT_MEMORY.get(id);

                // Append user message to history
                const appendUserResponse = await stub.fetch('http://do/append', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        role: 'user',
                        content: userInput,
                    }),
                });

                if (!appendUserResponse.ok) {
                    throw new Error('Failed to append user message');
                }

                // Get full conversation history
                const historyResponse = await stub.fetch('http://do/history', {
                    method: 'GET',
                });

                if (!historyResponse.ok) {
                    throw new Error('Failed to retrieve conversation history');
                }

                let history = await historyResponse.json();

                // Cap history to last N messages to avoid oversized context
                if (history.length > MAX_HISTORY_MESSAGES) {
                    history = history.slice(-MAX_HISTORY_MESSAGES);
                }

                // Call Workers AI with Llama 3.3
                const aiResponse = await env.AI.run('@cf/meta/llama-3.3-8b-instruct', {
                    messages: history,
                });

                // Extract assistant response text
                // The response structure may vary, so we handle different possible formats
                let assistantText = '';
                if (aiResponse.response) {
                    assistantText = aiResponse.response;
                } else if (typeof aiResponse === 'string') {
                    assistantText = aiResponse;
                } else if (aiResponse.text) {
                    assistantText = aiResponse.text;
                } else {
                    // Fallback: try to extract from the response object
                    assistantText = JSON.stringify(aiResponse);
                }

                // Append assistant message to history
                const appendAssistantResponse = await stub.fetch('http://do/append', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        role: 'assistant',
                        content: assistantText,
                    }),
                });

                if (!appendAssistantResponse.ok) {
                    throw new Error('Failed to append assistant message');
                }

                // Return assistant response
                return jsonResponse({ content: assistantText });
            } catch (error) {
                // Handle errors gracefully
                console.error('Error processing chat request:', error);
                return jsonResponse({ error: 'Internal server error' }, 500);
            }
        }

        // Return 404 for all other routes
        return jsonResponse({ error: 'Not found' }, 404);
    },
};
