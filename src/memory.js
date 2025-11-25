export class ChatMemory {
	constructor(state, env) {
		this.state = state;
		this.storage = state.storage;
	}

	async fetch(request) {
		const url = new URL(request.url);
		const pathname = url.pathname;

		if (pathname === "/append" && request.method === "POST") {
			const body = await request.json();
			const history = await this.storage.get("history") || [];
			history.push(body);
			await this.storage.put("history", history);
			return new Response(JSON.stringify(history), {
				headers: { "Content-Type": "application/json" },
			});
		}

		if (pathname === "/history" && request.method === "GET") {
			const history = await this.storage.get("history") || [];
			return new Response(JSON.stringify(history), {
				headers: { "Content-Type": "application/json" },
			});
		}

		return new Response("Not found", { status: 404 });
	}
}
