// Main Worker entry point
// This file handles incoming HTTP requests and routes them to appropriate handlers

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
				const userInput = body.user_input;

				// Validate user input
				if (!userInput || typeof userInput !== 'string' || userInput.trim() === '') {
					return new Response(
						JSON.stringify({ error: 'Missing or empty user_input' }),
						{
							status: 400,
							headers: {
								'Content-Type': 'application/json',
								'Access-Control-Allow-Origin': '*',
							},
						}
					);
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

				const history = await historyResponse.json();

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
				return new Response(
					JSON.stringify({ content: assistantText }),
					{
						status: 200,
						headers: {
							'Content-Type': 'application/json',
							'Access-Control-Allow-Origin': '*',
						},
					}
				);
			} catch (error) {
				// Handle errors gracefully
				console.error('Error processing chat request:', error);
				return new Response(
					JSON.stringify({ error: 'Internal server error', message: error.message }),
					{
						status: 500,
						headers: {
							'Content-Type': 'application/json',
							'Access-Control-Allow-Origin': '*',
						},
					}
				);
			}
		}

		// Return 404 for all other routes
		return new Response(
			JSON.stringify({ error: 'Not found' }),
			{
				status: 404,
				headers: {
					'Content-Type': 'application/json',
					'Access-Control-Allow-Origin': '*',
				},
			}
		);
	},
};
