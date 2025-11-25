// Frontend logic
// Handles user interactions, API calls, and UI updates for the chat interface

const WORKER_URL = "https://YOUR_WORKER_URL/api/chat";

// DOM elements
const chatWindow = document.getElementById('chat');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// Helper function to create a message element
function createMessageElement(content, role) {
	const messageDiv = document.createElement('div');
	messageDiv.className = `message ${role}`;
	messageDiv.textContent = content;
	return messageDiv;
}

// Helper function to add message to chat
function addMessage(content, role) {
	const messageElement = createMessageElement(content, role);
	chatWindow.appendChild(messageElement);
	scrollToBottom();
}

// Helper function to create thinking placeholder
function createThinkingMessage() {
	const messageDiv = document.createElement('div');
	messageDiv.className = 'message thinking';
	messageDiv.id = 'thinking-message';
	
	const dotsDiv = document.createElement('div');
	dotsDiv.className = 'thinking-dots';
	
	for (let i = 0; i < 3; i++) {
		const dot = document.createElement('span');
		dotsDiv.appendChild(dot);
	}
	
	messageDiv.appendChild(dotsDiv);
	return messageDiv;
}

// Helper function to add thinking placeholder
function addThinkingMessage() {
	const thinkingElement = createThinkingMessage();
	chatWindow.appendChild(thinkingElement);
	scrollToBottom();
}

// Helper function to remove thinking placeholder
function removeThinkingMessage() {
	const thinkingMsg = document.getElementById('thinking-message');
	if (thinkingMsg) {
		thinkingMsg.remove();
	}
}

// Helper function to scroll to bottom
function scrollToBottom() {
	chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Helper function to set input state
function setInputState(disabled) {
	userInput.disabled = disabled;
	sendBtn.disabled = disabled;
	if (!disabled) {
		userInput.focus();
	}
}

// Helper function to clear input
function clearInput() {
	userInput.value = '';
}

// Main function to send message
async function sendMessage() {
	const message = userInput.value.trim();
	
	if (!message) {
		return;
	}
	
	// Add user message immediately
	addMessage(message, 'user');
	clearInput();
	setInputState(true);
	
	// Add thinking placeholder
	addThinkingMessage();
	
	try {
		// Call the Worker API
		const response = await fetch(WORKER_URL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				user_input: message,
			}),
		});
		
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		
		const data = await response.json();
		
		// Remove thinking placeholder
		removeThinkingMessage();
		
		// Add assistant response
		if (data.content) {
			addMessage(data.content, 'assistant');
		} else {
			throw new Error('No content in response');
		}
	} catch (error) {
		// Remove thinking placeholder
		removeThinkingMessage();
		
		// Show error message
		addMessage('Sorry, I encountered an error. Please try again.', 'assistant');
		console.error('Error sending message:', error);
	} finally {
		// Re-enable input
		setInputState(false);
	}
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keypress', (e) => {
	if (e.key === 'Enter' && !sendBtn.disabled) {
		sendMessage();
	}
});

// Focus input on load
userInput.focus();
