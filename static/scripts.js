let chatSessions = [];
let currentChatIndex = -1;

async function sendMessage() {
    const userInput = document.getElementById("user-input").value;
    if (userInput.trim() === "") return;

    // Display user message
    const chatHistory = document.getElementById("chat-history");
    const userMessage = document.createElement("div");
    userMessage.className = "chat-message user";
    userMessage.textContent = `You: ${userInput}`;
    chatHistory.appendChild(userMessage);

    // Clear input field
    document.getElementById("user-input").value = "";

    // Show processing animation
    const processing = document.getElementById("processing");
    processing.classList.add("show");

    try {
        // Send message to the backend
        const response = await fetch("http://localhost:8000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ user_input: userInput })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const botResponse = document.createElement("div");
        botResponse.className = "chat-message bot";
        botResponse.textContent = `Bot: ${data.response || data.error}`;
        chatHistory.appendChild(botResponse);

        // Scroll to the bottom of the chat history
        chatHistory.scrollTop = chatHistory.scrollHeight;

        // Update chat history in sidebar
        updateChatHistory(userInput, data.response || data.error);
    } catch (error) {
        console.error("Error:", error);
        const errorMessage = document.createElement("div");
        errorMessage.className = "chat-message bot";
        errorMessage.textContent = `Error: ${error.message}`;
        chatHistory.appendChild(errorMessage);
    } finally {
        // Hide processing animation
        processing.classList.remove("show");
    }
}

function newChat() {
    if (currentChatIndex !== -1) {
        saveCurrentChat();
    }
    currentChatIndex = chatSessions.length;
    chatSessions.push([]);
    document.getElementById("chat-history").innerHTML = "";
    document.getElementById("user-input").value = "";
    updateSidebar();
}

function saveCurrentChat() {
    const chatHistory = document.getElementById("chat-history").innerHTML;
    chatSessions[currentChatIndex] = chatHistory;
}

function updateChatHistory(userMessage, botMessage) {
    const chatHistory = document.getElementById("chat-history").innerHTML;
    chatSessions[currentChatIndex] = chatHistory;
    updateSidebar();
}

function updateSidebar() {
    const history = document.getElementById("history");
    history.innerHTML = "";
    chatSessions.forEach((session, index) => {
        const historyItem = document.createElement("div");
        historyItem.className = "history-item";
        historyItem.innerHTML = `Chat ${index + 1}`;
        historyItem.onclick = () => loadChat(index);
        if (index === currentChatIndex) {
            historyItem.classList.add("active");
        }
        history.appendChild(historyItem);
    });
}

function loadChat(index) {
    saveCurrentChat();
    currentChatIndex = index;
    document.getElementById("chat-history").innerHTML = chatSessions[index];
    updateSidebar();
}

document.addEventListener("DOMContentLoaded", () => {
    newChat();
});