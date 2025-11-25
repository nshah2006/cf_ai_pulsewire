// Durable Object for chat memory
// This file defines the Durable Object class that manages conversation state and history

export class ChatMemory {
	constructor(state, env) {
		this.state = state;
		this.env = env;
	}

	async fetch(request) {
		const url = new URL(request.url);
		const path = url.pathname;

		try {
			// POST /append - Append a message to the history
			if (request.method === 'POST' && path === '/append') {
				const body = await request.json();
				
				// Validate request body
				if (!body.role || !body.content) {
					return new Response(
						JSON.stringify({ error: 'Missing required fields: role and content' }),
						{
							status: 400,
							headers: { 'Content-Type': 'application/json' }
						}
					);
				}

				// Get current history or initialize empty array
				let history = await this.state.storage.get('history') || [];

				// Append new message
				history.push({
					role: body.role,
					content: body.content
				});

				// Save updated history
				await this.state.storage.put('history', history);

				// Return full history
				return new Response(
					JSON.stringify(history),
					{
						status: 200,
						headers: { 'Content-Type': 'application/json' }
					}
				);
			}

			// GET /history - Return the full history
			if (request.method === 'GET' && path === '/history') {
				const history = await this.state.storage.get('history') || [];
				
				return new Response(
					JSON.stringify(history),
					{
						status: 200,
						headers: { 'Content-Type': 'application/json' }
					}
				);
			}

			// 404 for invalid routes
			return new Response(
				JSON.stringify({ error: 'Not found' }),
				{
					status: 404,
					headers: { 'Content-Type': 'application/json' }
				}
			);
		} catch (error) {
			// Handle any errors gracefully
			return new Response(
				JSON.stringify({ error: 'Internal server error', message: error.message }),
				{
					status: 500,
					headers: { 'Content-Type': 'application/json' }
				}
			);
		}
	}
}
