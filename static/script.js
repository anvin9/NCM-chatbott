// Chart storage for managing multiple charts
let charts = {};

// Modern color palette for different students
const colorPalette = [
    'rgba(99, 102, 241, 0.8)',    // Indigo
    'rgba(236, 72, 153, 0.8)',    // Pink
    'rgba(34, 197, 94, 0.8)',     // Green
    'rgba(59, 130, 246, 0.8)',    // Blue
    'rgba(249, 115, 22, 0.8)',    // Orange
    'rgba(168, 85, 247, 0.8)',    // Purple
    'rgba(14, 165, 233, 0.8)',    // Sky Blue
    'rgba(245, 158, 11, 0.8)',    // Amber
    'rgba(244, 63, 94, 0.8)',     // Strawberry
    'rgba(52, 211, 153, 0.8)',    // Emerald
];

const borderColors = [
    'rgba(99, 102, 241, 1)',
    'rgba(236, 72, 153, 1)',
    'rgba(34, 197, 94, 1)',
    'rgba(59, 130, 246, 1)',
    'rgba(249, 115, 22, 1)',
    'rgba(168, 85, 247, 1)',
    'rgba(14, 165, 233, 1)',
    'rgba(245, 158, 11, 1)',
    'rgba(244, 63, 94, 1)',
    'rgba(52, 211, 153, 1)',
];

function getColorForIndex(index) {
    return colorPalette[index % colorPalette.length];
}

function getBorderColorForIndex(index) {
    return borderColors[index % borderColors.length];
}

// Initialize and configure charts
function createChart(containerId, chartData) {
    // Destroy existing chart if it exists
    if (charts[containerId]) {
        charts[containerId].destroy();
    }

    const ctx = document.getElementById(containerId).getContext('2d');
    const isHorizontal = chartData.labels.length > 5;
    
    // Generate unique colors for each student
    const backgroundColor = chartData.labels.map((_, index) => getColorForIndex(index));
    const borderColor = chartData.labels.map((_, index) => getBorderColorForIndex(index));
    
    charts[containerId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: chartData.title,
                data: chartData.data,
                backgroundColor: backgroundColor,
                borderColor: borderColor,
                borderWidth: 2.5,
                borderRadius: 6,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: isHorizontal ? 'y' : 'x',
            plugins: {
                legend: {
                    display: false,
                },
                title: {
                    display: true,
                    text: chartData.title,
                    font: {
                        size: 16,
                        weight: 'bold',
                        family: "'Inter', sans-serif"
                    },
                    color: '#212529',
                    padding: {
                        bottom: 20,
                        top: 10
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 13,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 12
                    },
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    borderWidth: 1,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return 'Value: ' + context.parsed[isHorizontal ? 'x' : 'y'].toFixed(2);
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        font: {
                            size: isHorizontal ? 12 : 11,
                            weight: '500'
                        },
                        color: '#495057'
                    },
                    grid: {
                        color: 'rgba(200, 200, 200, 0.08)',
                        drawBorder: false
                    }
                },
                y: {
                    ticks: {
                        font: {
                            size: isHorizontal ? 12 : 11,
                            weight: '500'
                        },
                        color: '#495057',
                        callback: function(value) {
                            const label = this.getLabelForValue(value);
                            if (isHorizontal) {
                                // For horizontal charts, show full name with tooltip
                                return label;
                            } else {
                                // For vertical charts, truncate if needed
                                return label.length > 15 ? label.substring(0, 12) + '...' : label;
                            }
                        }
                    },
                    grid: {
                        color: 'rgba(200, 200, 200, 0.08)',
                        drawBorder: false
                    }
                }
            }
        }
    });
}

// Professional features
let isTyping = false;
let messageHistory = [];
let sessionStartTime = Date.now();

// Send message to chatbot
async function sendMessage() {
    const userInput = document.getElementById('user-input');
    const message = userInput.value.trim();

    if (!message) return;

    // Rate limiting check
    if (checkRateLimit()) {
        showError('Please wait a moment before sending another message.');
        return;
    }

    // Add user message to chat
    addMessage(message, 'user');
    messageHistory.push({type: 'user', message, timestamp: Date.now()});
    userInput.value = '';

    // Show typing indicator
    showTypingIndicator();

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message, sessionId: getSessionId() })
        });

        hideTypingIndicator();

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        // Handle different response types
        if (data.error) {
            showError(data.error);
            return;
        }

        // Handle student card first
        if (data.studentCard) {
            addStudentCard(data.studentCard);
            messageHistory.push({type: 'studentCard', data: data.studentCard, timestamp: Date.now()});
        }

        // Handle response text
        if (data.response) {
            addMessage(data.response, 'bot');
            messageHistory.push({type: 'bot', message: data.response, timestamp: Date.now()});
        }

        // Handle charts
        if (data.charts && data.charts.length > 0) {
            for (let i = 0; i < data.charts.length; i++) {
                const chartId = `chart-${Date.now()}-${i}`;
                addChart(chartId, data.charts[i]);
                messageHistory.push({type: 'chart', data: data.charts[i], timestamp: Date.now()});
            }
        }

        // Show success feedback for certain queries
        if (data.response && data.response.includes('found')) {
            showSuccess('Information retrieved successfully!');
        }

    } catch (error) {
        hideTypingIndicator();
        console.error('Error:', error);
        showError('Sorry, I encountered an error. Please try again.');
        messageHistory.push({type: 'error', message: error.message, timestamp: Date.now()});
    }
}

// Add message to chat UI
function addMessage(text, sender) {
    const chatbox = document.getElementById('chatbox');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = text;
    
    messageDiv.appendChild(bubble);
    chatbox.appendChild(messageDiv);
    chatbox.scrollTop = chatbox.scrollHeight;
}

// Add student card to chat UI
function addStudentCard(studentData) {
    const chatbox = document.getElementById('chatbox');
    const cardWrapper = document.createElement('div');
    cardWrapper.className = 'student-card-wrapper';
    
    const card = document.createElement('div');
    card.className = 'student-card';
    
    // Create card header with name
    const header = document.createElement('div');
    header.className = 'student-card-header';
    header.textContent = studentData.Name || 'Student Details';
    card.appendChild(header);
    
    // Create card content
    const content = document.createElement('div');
    content.className = 'student-card-content';
    
    let rowCount = 0;
    for (const [key, value] of Object.entries(studentData)) {
        if (key === 'Name') continue;
        
        const row = document.createElement('div');
        row.className = 'student-card-row';
        
        const label = document.createElement('span');
        label.className = 'student-card-label';
        label.textContent = key + ':';
        
        const val = document.createElement('span');
        val.className = 'student-card-value';
        val.textContent = value;
        
        row.appendChild(label);
        row.appendChild(val);
        content.appendChild(row);
        rowCount++;
        
        // Create 2-column layout
        if (rowCount % 2 === 0) {
            content.style.display = 'grid';
        }
    }
    
    card.appendChild(content);
    cardWrapper.appendChild(card);
    chatbox.appendChild(cardWrapper);
    chatbox.scrollTop = chatbox.scrollHeight;
}

// Add chart to chat UI
function addChart(chartId, chartData) {
    const chatbox = document.getElementById('chatbox');
    const chartWrapper = document.createElement('div');
    chartWrapper.className = 'chart-message';
    
    const chartContainer = document.createElement('div');
    chartContainer.className = 'chart-container';
    
    const canvas = document.createElement('canvas');
    canvas.id = chartId;
    canvas.style.position = 'relative';
    
    chartContainer.appendChild(canvas);
    chartWrapper.appendChild(chartContainer);
    chatbox.appendChild(chartWrapper);
    chatbox.scrollTop = chatbox.scrollHeight;
    
    // Small delay to ensure canvas is rendered
    setTimeout(() => {
        createChart(chartId, chartData);
    }, 100);
}

// Professional helper functions
function showTypingIndicator() {
    isTyping = true;
    const indicator = document.querySelector('.typing-indicator') || createTypingIndicator();
    indicator.style.display = 'block';
}

function hideTypingIndicator() {
    isTyping = false;
    const indicator = document.querySelector('.typing-indicator');
    if (indicator) {
        indicator.style.display = 'none';
    }
}

function createTypingIndicator() {
    const chatbox = document.getElementById('chatbox');
    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<span class="loading"></span> NCM Bot is typing...';
    chatbox.appendChild(indicator);
    return indicator;
}

function showError(message) {
    const chatbox = document.getElementById('chatbox');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `❌ ${message}`;
    chatbox.appendChild(errorDiv);
    chatbox.scrollTop = chatbox.scrollHeight;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

function showSuccess(message) {
    const chatbox = document.getElementById('chatbox');
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `✅ ${message}`;
    chatbox.appendChild(successDiv);
    chatbox.scrollTop = chatbox.scrollHeight;

    // Auto-hide after 3 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.remove();
        }
    }, 3000);
}

function checkRateLimit() {
    const now = Date.now();
    const recentMessages = messageHistory.filter(msg =>
        msg.timestamp > now - 1000 && msg.type === 'user'
    );
    return recentMessages.length >= 3; // Max 3 messages per second
}

function getSessionId() {
    let sessionId = localStorage.getItem('ncm_session_id');
    if (!sessionId) {
        sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('ncm_session_id', sessionId);
    }
    return sessionId;
}

// Show chat history
async function showHistory() {
    try {
        const response = await fetch('/api/history');
        if (!response.ok) {
            throw new Error('Failed to fetch history');
        }
        const data = await response.json();
        const history = data.history;

        if (history.length === 0) {
            addMessage('📜 No chat history available yet.', 'bot');
            return;
        }

        // Create a structured history display
        const chatbox = document.getElementById('chatbox');
        const historyContainer = document.createElement('div');
        historyContainer.className = 'history-container';

        const historyHeader = document.createElement('div');
        historyHeader.className = 'history-header';
        historyHeader.innerHTML = `
            <h3>📜 Chat History</h3>
            <span class="history-count">${history.length} conversations</span>
        `;
        historyContainer.appendChild(historyHeader);

        const historyList = document.createElement('div');
        historyList.className = 'history-list';

        history.forEach((entry, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';

            const timestamp = new Date(entry.timestamp).toLocaleString();
            const userMessage = entry.user.length > 50 ? entry.user.substring(0, 50) + '...' : entry.user;
            const botMessage = entry.bot.length > 100 ? entry.bot.substring(0, 100) + '...' : entry.bot;

            historyItem.innerHTML = `
                <div class="history-timestamp">${timestamp}</div>
                <div class="history-conversation">
                    <div class="history-user">
                        <span class="history-label">👤 You:</span>
                        <span class="history-text">${userMessage}</span>
                    </div>
                    <div class="history-bot">
                        <span class="history-label">🤖 Bot:</span>
                        <span class="history-text">${botMessage}</span>
                    </div>
                </div>
            `;

            historyList.appendChild(historyItem);
        });

        historyContainer.appendChild(historyList);

        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot';
        messageDiv.appendChild(historyContainer);
        chatbox.appendChild(messageDiv);
        chatbox.scrollTop = chatbox.scrollHeight;

    } catch (error) {
        console.error('Error fetching history:', error);
        showError('Failed to load chat history.');
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to send
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
    }

    // Escape to clear input
    if (e.key === 'Escape') {
        document.getElementById('user-input').value = '';
    }
});

// Form submission
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('chat-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        sendMessage();
    });

    // History button
    const historyBtn = document.getElementById('history-btn');
    historyBtn.addEventListener('click', showHistory);
});
