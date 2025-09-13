// Load data from JSON files
let schedulesData, eventsData, facilitiesData, queriesData;

async function loadData() {
    try {
        const [schedulesRes, eventsRes, facilitiesRes, queriesRes] = await Promise.all([
            fetch('data/schedules.json'),
            fetch('data/events.json'),
            fetch('data/facilities.json'),
            fetch('data/queries.json')
        ]);
        schedulesData = await schedulesRes.json();
        eventsData = await eventsRes.json();
        facilitiesData = await facilitiesRes.json();
        queriesData = await queriesRes.json();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Display information based on module
function displayInfo(data, type) {
    const infoDisplay = document.getElementById('info-display');
    let content = `<h2>${data.description}</h2>`;
    if (type === 'schedules') {
        content += '<ul>';
        for (const [day, classes] of Object.entries(data.data)) {
            content += `<li><strong>${day.charAt(0).toUpperCase() + day.slice(1)}:</strong> ${classes.join(', ')}</li>`;
        }
        content += '</ul>';
    } else if (type === 'events') {
        content += '<ul>';
        data.data.forEach(event => {
            content += `<li><strong>${event.name}</strong> - ${event.date} at ${event.time}, ${event.location}</li>`;
        });
        content += '</ul>';
    } else if (type === 'facilities') {
        content += '<ul>';
        for (const [facility, timing] of Object.entries(data.data)) {
            content += `<li><strong>${facility.replace('_', ' ').toUpperCase()}:</strong> ${timing}</li>`;
        }
        content += '</ul>';
    } else if (type === 'queries') {
        content += '<ul>';
        for (const [query, answer] of Object.entries(data.data)) {
            content += `<li><strong>${query.charAt(0).toUpperCase() + query.slice(1)}:</strong> ${answer}</li>`;
        }
        content += '</ul>';
    }
    infoDisplay.innerHTML = content;
}

// Event listeners for navigation buttons
document.getElementById('schedules-btn').addEventListener('click', () => displayInfo(schedulesData, 'schedules'));
document.getElementById('facilities-btn').addEventListener('click', () => displayInfo(facilitiesData, 'facilities'));
document.getElementById('events-btn').addEventListener('click', () => displayInfo(eventsData, 'events'));
document.getElementById('dining-btn').addEventListener('click', () => {
    const diningInfo = { description: 'Dining Services', data: { dining: queriesData.data.dining } };
    displayInfo(diningInfo, 'queries');
});
document.getElementById('library-btn').addEventListener('click', () => {
    const libraryInfo = { description: 'Library Resources', data: { library: queriesData.data.library } };
    displayInfo(libraryInfo, 'queries');
});
document.getElementById('admin-btn').addEventListener('click', () => {
    const adminInfo = { description: 'Administrative Procedures', data: { admin: queriesData.data.admin } };
    displayInfo(adminInfo, 'queries');
});

// Chatbot functionality
function addMessage(message, isUser = false) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = isUser ? 'user-message' : 'bot-message';
    messageDiv.textContent = message;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function processQuery(query) {
    const lowerQuery = query.toLowerCase();
    let response = "I'm sorry, I didn't understand that. Please try asking about schedules, events, facilities, or common services.";

    // Simple keyword matching
    if (lowerQuery.includes('schedule') || lowerQuery.includes('class')) {
        response = "Here are the academic schedules: " + Object.entries(schedulesData.data).map(([day, classes]) => `${day}: ${classes.join(', ')}`).join('; ');
    } else if (lowerQuery.includes('event')) {
        response = "Upcoming campus events: " + eventsData.data.map(event => `${event.name} on ${event.date}`).join(', ');
    } else if (lowerQuery.includes('facility') || lowerQuery.includes('timing')) {
        response = "Facility timings: " + Object.entries(facilitiesData.data).map(([facility, timing]) => `${facility}: ${timing}`).join(', ');
    } else if (lowerQuery.includes('dining') || lowerQuery.includes('food')) {
        response = queriesData.data.dining;
    } else if (lowerQuery.includes('library') || lowerQuery.includes('book')) {
        response = queriesData.data.library;
    } else if (lowerQuery.includes('admin') || lowerQuery.includes('procedure')) {
        response = queriesData.data.admin;
    } else if (lowerQuery.includes('parking')) {
        response = queriesData.data.parking;
    } else if (lowerQuery.includes('health')) {
        response = queriesData.data.health;
    }

    return response;
}

document.getElementById('send-btn').addEventListener('click', () => {
    const input = document.getElementById('chat-input');
    const query = input.value.trim();
    if (query) {
        addMessage(query, true);
        const response = processQuery(query);
        setTimeout(() => addMessage(response), 500); // Simulate typing delay
        input.value = '';
    }
});

document.getElementById('chat-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('send-btn').click();
    }
});

// Initialize
loadData();
