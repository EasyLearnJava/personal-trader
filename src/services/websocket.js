/**
 * WebSocket Service for Polygon.io Real-Time Market Data
 * Based on working implementation from connectioninfo.md
 *
 * Your API key has access to:
 * - ✅ INDICES WebSocket feed (real-time) - USING THIS!
 * - ✅ OPTIONS WebSocket feed (real-time)
 * - ❌ STOCKS WebSocket feed (NOT included in plan)
 */

const WS_URL_INDICES = 'wss://socket.polygon.io/indices';
const API_KEY = import.meta.env.VITE_POLYGON_API_KEY;

class MassiveWebSocket {
  constructor() {
    this.ws = null;
    this.isAuthenticated = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 2000;
    this.messageHandlers = new Map();
    this.connectionStateHandlers = [];
  }

  connect() {
    return new Promise((resolve, reject) => {
      try {

        this.notifyConnectionState('connecting');
        this.ws = new WebSocket(WS_URL_INDICES);

        this.ws.onopen = () => {
          // Immediately send authentication (as per working implementation)
          const authMessage = {
            action: 'auth',
            params: API_KEY
          };

          this.ws.send(JSON.stringify(authMessage));
        };

        this.ws.onmessage = (event) => {
          try {
            const messages = JSON.parse(event.data);
            const msgArray = Array.isArray(messages) ? messages : [messages];

            for (const msg of msgArray) {

              // Handle status messages (as per working implementation)
              if (msg.ev === 'status') {
                if (msg.status === 'connected') {
                } else if (msg.status === 'auth_success') {
                  this.isAuthenticated = true;
                  this.reconnectAttempts = 0;
                  this.notifyConnectionState('connected');
                  resolve();
                } else if (msg.status === 'auth_failed') {
                  console.error('❌ Authentication failed:', msg.message);
                  this.notifyConnectionState('failed');
                  reject(new Error('Authentication failed: ' + msg.message));
                }
              } else {
                // This is a data message (V, AM, etc.)
                if (msg.ev === 'V') {
                  // Value update event (V)
                } else if (msg.ev === 'AM') {
                  // Aggregate minute event (AM)
                } else {
                  // Other data events
                }
              }
            }

            // Notify all message handlers with the full array (outside the loop)
            this.messageHandlers.forEach((handler) => {
              try {
                handler(msgArray);
              } catch (error) {
                console.error('Error in message handler:', error);
              }
            });
          } catch (error) {
            console.error('❌ Parse error:', error);
          }
        };

        this.ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          this.notifyConnectionState('error');
        };

        this.ws.onclose = (event) => {
          this.isAuthenticated = false;
          this.notifyConnectionState('disconnected');
          this.attemptReconnect();
        };
      } catch (error) {
        console.error('❌ Failed to create WebSocket:', error);
        this.notifyConnectionState('failed');
        reject(error);
      }
    });
  }

  subscribe(symbols) {
    if (!this.isAuthenticated) {
      console.error('Cannot subscribe: not authenticated');
      return;
    }

    // For indices: Use V.I:TICKER format (Value updates) and AM.I:TICKER (Aggregate Minute)
    // Subscribe to both value updates and aggregate minute data
    const valueParams = symbols.map(sym => `V.I:${sym}`).join(',');
    const aggParams = symbols.map(sym => `AM.I:${sym}`).join(',');
    const params = `${valueParams},${aggParams}`;

    const subscribeMessage = {
      action: 'subscribe',
      params: params
    };

    this.ws.send(JSON.stringify(subscribeMessage));
  }

  unsubscribe(symbols) {
    if (!this.isAuthenticated) {
      return;
    }

    const valueParams = symbols.map(sym => `V.I:${sym}`).join(',');
    const aggParams = symbols.map(sym => `AM.I:${sym}`).join(',');
    const params = `${valueParams},${aggParams}`;

    const unsubscribeMessage = {
      action: 'unsubscribe',
      params: params
    };

    this.ws.send(JSON.stringify(unsubscribeMessage));
  }

  addMessageHandler(id, handler) {
    this.messageHandlers.set(id, handler);
  }

  removeMessageHandler(id) {
    this.messageHandlers.delete(id);
  }

  onConnectionStateChange(handler) {
    this.connectionStateHandlers.push(handler);
  }

  notifyConnectionState(state) {
    this.connectionStateHandlers.forEach((handler) => handler(state));
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      // Attempt reconnection with exponential backoff

      setTimeout(() => {
        this.connect().catch((error) => {
          console.error('Reconnection failed:', error);
        });
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
      this.notifyConnectionState('failed');
    }
  }

  disconnect() {
    if (this.ws) {
      this.reconnectAttempts = this.maxReconnectAttempts; // Prevent auto-reconnect
      this.ws.close();
      this.ws = null;
      this.isAuthenticated = false;
    }
  }

  isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN && this.isAuthenticated;
  }
}

export default new MassiveWebSocket();

