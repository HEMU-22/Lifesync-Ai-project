const API_URL = "http://localhost:5000/api/chat";

const chatBox = document.getElementById("chatBox");
const input = document.getElementById("userInput");

function addMessage(sender, text) {

    const message = document.createElement("div");

    message.className = sender === "user" ? "user" : "bot";

    message.innerHTML = `<b>${sender === "user" ? "👤 You" : "🤖 LifeSync AI"}</b><br>${text}`;

    chatBox.appendChild(message);

    chatBox.scrollTop = chatBox.scrollHeight;

}

async function sendMessage() {

    const message = input.value.trim();

    if (message === "") return;

    addMessage("user", message);

    input.value = "";

    // Thinking message
    const thinking = document.createElement("div");
    thinking.className = "bot";
    thinking.innerHTML = "<b>🤖 LifeSync AI</b><br>⏳ Thinking...";
    chatBox.appendChild(thinking);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        thinking.remove();

        addMessage("bot", data.reply);

    } catch (error) {

        thinking.remove();

        addMessage("bot", "❌ Unable to connect to backend.");

        console.error(error);

    }

}

input.addEventListener("keypress", function(e) {

    if (e.key === "Enter") {

        sendMessage();

    }

});