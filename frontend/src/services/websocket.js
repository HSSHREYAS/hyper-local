class WebSocketService {
    constructor() {
        this.socket = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 3000;
        this.messageHandlers = [];
        this.statusHandlers = [];
    }

    connect(requestId, token) {
        const wsUrl = `ws://localhost:8000/api/chat/ws/${requestId}?token=${token}`;

        this.socket = new WebSocket(wsUrl);

        this.socket.onopen = () => {
            console.log('WebSocket connected');
            this.reconnectAttempts = 0;
        };

        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === 'status_update') {
                // Handle status updates
                this.statusHandlers.forEach(handler => handler(data));
            } else {
                // Handle chat messages
                this.messageHandlers.forEach(handler => handler(data));
            }
        };

        this.socket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        this.socket.onclose = () => {
            console.log('WebSocket disconnected');
            this.attemptReconnect(requestId, token);
        };
    }

    attemptReconnect(requestId, token) {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            setTimeout(() => {
                console.log(`Reconnecting... Attempt ${this.reconnectAttempts + 1}`);
                this.reconnectAttempts++;
                this.connect(requestId, token);
            }, this.reconnectDelay);
        }
    }

    sendMessage(content) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify({ content }));
        } else {
            console.error('WebSocket is not connected');
        }
    }

    onMessage(handler) {
        this.messageHandlers.push(handler);
    }

    onStatus(handler) {
        this.statusHandlers.push(handler);
    }

    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
            this.messageHandlers = [];
            this.statusHandlers = [];
        }
    }
}

export default WebSocketService;
