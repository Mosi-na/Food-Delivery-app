document.addEventListener('DOMContentLoaded', () => {
    fetchMenu();
    setupChat();
});

async function fetchMenu() {
    const container = document.getElementById('menu-container');
    try {
        const response = await fetch('/api/menu');
        const menuItems = await response.json();
        
        container.innerHTML = ''; // Clear loading
        
        if (menuItems.length === 0) {
            container.innerHTML = '<p>No items found.</p>';
            return;
        }

        menuItems.forEach(item => {
            const card = document.createElement('div');
            card.className = 'menu-card';
            card.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="card-img">
                <div class="card-content">
                    <div class="card-header">
                        <h3 class="card-title">${item.name}</h3>
                        <span class="card-price">$${item.price.toFixed(2)}</span>
                    </div>
                    <p class="card-desc">${item.description}</p>
                    <button class="order-btn">Add to Cart</button>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error("Error fetching menu:", error);
        container.innerHTML = '<p class="error">Failed to load menu. Please make sure the server is running.</p>';
    }
}

function setupChat() {
    const toggleBtn = document.getElementById('chat-toggle');
    const closeBtn = document.getElementById('chat-close');
    const chatWindow = document.querySelector('.chat-window');
    const sendBtn = document.getElementById('chat-send');
    const input = document.getElementById('chat-input');
    const messagesContainer = document.getElementById('chat-messages');

    // Toggle Chat
    toggleBtn.addEventListener('click', () => {
        chatWindow.classList.remove('hidden');
        toggleBtn.style.opacity = '0'; // Hide toggle when open
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.add('hidden');
        toggleBtn.style.opacity = '1';
    });

    // Send Message
    async function sendMessage() {
        const text = input.value.trim();
        if (!text) return;

        // Add User Message
        addMessage(text, 'user');
        input.value = '';
        input.focus();

        // Add Loading Indicator
        const loadingId = addMessage('...', 'bot', true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: text })
            });
            const data = await response.json();
            
            // Remove loading
            removeMessage(loadingId);
            
            // Add Bot Response (Simple Markdown parsing for bold and newlines)
            const formattedResponse = formatResponse(data.response);
            addMessage(formattedResponse, 'bot');

        } catch (error) {
            console.error("Chat error:", error);
            removeMessage(loadingId);
            addMessage("Sorry, I'm having trouble connecting to the concierge.", 'bot');
        }
    }

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

function addMessage(text, type, isLoading = false) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `message ${type}`;
    if (isLoading) div.id = 'loading-msg';
    
    // Allow innerHTML for bot to support bolding
    if (type === 'bot') {
        div.innerHTML = text;
    } else {
        div.textContent = text;
    }
    
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div.id;
}

function removeMessage(id) {
    const el = document.getElementById('loading-msg'); // Simple selection for now
    if (el) el.remove();
}

function formatResponse(text) {
    // Convert newlines to <br>
    let formatted = text.replace(/\n/g, '<br>');
    // Convert **text** to <strong>text</strong>
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    return formatted;
}
