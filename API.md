# API Documentation

## WebSocket Service API

The WebSocket service (`src/services/websocket.js`) provides a clean interface for connecting to the Massive.com WebSocket API.

## Import

```javascript
import websocket from './services/websocket';
```

## Methods

### connect()

Establishes a WebSocket connection and authenticates with the Massive.com API.

**Returns:** `Promise<void>`

**Example:**
```javascript
try {
  await websocket.connect();
  console.log('Connected successfully');
} catch (error) {
  console.error('Connection failed:', error);
}
```

**Events:**
- Resolves when authentication is successful
- Rejects on connection or authentication failure
- Automatically attempts reconnection on disconnect

---

### disconnect()

Closes the WebSocket connection and prevents automatic reconnection.

**Returns:** `void`

**Example:**
```javascript
websocket.disconnect();
```

---

### subscribe(symbols)

Subscribes to real-time data for one or more stock symbols.

**Parameters:**
- `symbols` (Array<string>): Array of ticker symbols to subscribe to

**Returns:** `void`

**Throws:** Error if not authenticated

**Example:**
```javascript
// Subscribe to single ticker
websocket.subscribe(['AAPL']);

// Subscribe to multiple tickers
websocket.subscribe(['AAPL', 'MSFT', 'GOOGL']);
```

**Note:** Currently subscribes to Aggregate Minute (AM) data. The service automatically formats the subscription message.

---

### unsubscribe(symbols)

Unsubscribes from real-time data for one or more stock symbols.

**Parameters:**
- `symbols` (Array<string>): Array of ticker symbols to unsubscribe from

**Returns:** `void`

**Example:**
```javascript
websocket.unsubscribe(['AAPL']);
```

---

### addMessageHandler(id, handler)

Registers a callback function to handle incoming WebSocket messages.

**Parameters:**
- `id` (string): Unique identifier for the handler
- `handler` (Function): Callback function that receives message data

**Returns:** `void`

**Example:**
```javascript
const handleMarketData = (messages) => {
  messages.forEach(msg => {
    if (msg.ev === 'AM') {
      console.log(`${msg.sym}: $${msg.c}`);
    }
  });
};

websocket.addMessageHandler('my-handler', handleMarketData);
```

**Handler Signature:**
```typescript
(messages: Array<Message>) => void
```

---

### removeMessageHandler(id)

Removes a previously registered message handler.

**Parameters:**
- `id` (string): Identifier of the handler to remove

**Returns:** `void`

**Example:**
```javascript
websocket.removeMessageHandler('my-handler');
```

---

### onConnectionStateChange(handler)

Registers a callback to be notified of connection state changes.

**Parameters:**
- `handler` (Function): Callback function that receives the new state

**Returns:** `void`

**Example:**
```javascript
websocket.onConnectionStateChange((state) => {
  console.log('Connection state:', state);
  
  switch (state) {
    case 'connected':
      // Ready to subscribe
      break;
    case 'disconnected':
      // Connection lost
      break;
    case 'error':
      // Connection error
      break;
    case 'failed':
      // Max reconnection attempts reached
      break;
  }
});
```

**States:**
- `'connected'`: Successfully connected and authenticated
- `'disconnected'`: Connection closed
- `'error'`: Connection error occurred
- `'failed'`: Max reconnection attempts reached

---

### isConnected()

Checks if the WebSocket is currently connected and authenticated.

**Returns:** `boolean`

**Example:**
```javascript
if (websocket.isConnected()) {
  websocket.subscribe(['AAPL']);
}
```

---

## Message Types

### Aggregate Minute (AM)

Real-time minute-level candlestick data.

**Structure:**
```javascript
{
  ev: 'AM',           // Event type
  sym: 'AAPL',        // Stock symbol
  v: 1000000,         // Volume
  o: 150.00,          // Open price
  c: 150.50,          // Close price
  h: 150.75,          // High price
  l: 149.90,          // Low price
  a: 150.25,          // VWAP (Volume Weighted Average Price)
  s: 1234567890000,   // Start timestamp (Unix milliseconds)
  e: 1234567950000    // End timestamp (Unix milliseconds)
}
```

### Status Messages

Connection and authentication status updates.

**Structure:**
```javascript
{
  ev: 'status',
  status: 'auth_success', // or 'auth_failed'
  message: 'authenticated'
}
```

---

## Usage Examples

### Basic Usage

```javascript
import { useEffect, useState } from 'react';
import websocket from './services/websocket';

function App() {
  const [price, setPrice] = useState(null);
  const [status, setStatus] = useState('disconnected');

  useEffect(() => {
    // Connect
    const init = async () => {
      try {
        await websocket.connect();
        setStatus('connected');
      } catch (error) {
        setStatus('error');
      }
    };

    init();

    // Listen for connection changes
    websocket.onConnectionStateChange(setStatus);

    // Cleanup
    return () => {
      websocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (status === 'connected') {
      // Handle messages
      const handler = (messages) => {
        messages.forEach(msg => {
          if (msg.ev === 'AM' && msg.sym === 'AAPL') {
            setPrice(msg.c);
          }
        });
      };

      websocket.addMessageHandler('price-handler', handler);
      websocket.subscribe(['AAPL']);

      return () => {
        websocket.unsubscribe(['AAPL']);
        websocket.removeMessageHandler('price-handler');
      };
    }
  }, [status]);

  return (
    <div>
      <p>Status: {status}</p>
      <p>AAPL Price: ${price}</p>
    </div>
  );
}
```

### Multiple Tickers

```javascript
const [prices, setPrices] = useState({});

useEffect(() => {
  if (status === 'connected') {
    const tickers = ['AAPL', 'MSFT', 'GOOGL'];
    
    const handler = (messages) => {
      messages.forEach(msg => {
        if (msg.ev === 'AM') {
          setPrices(prev => ({
            ...prev,
            [msg.sym]: msg.c
          }));
        }
      });
    };

    websocket.addMessageHandler('multi-ticker', handler);
    websocket.subscribe(tickers);

    return () => {
      websocket.unsubscribe(tickers);
      websocket.removeMessageHandler('multi-ticker');
    };
  }
}, [status]);
```

### Error Handling

```javascript
useEffect(() => {
  const init = async () => {
    try {
      await websocket.connect();
    } catch (error) {
      if (error.message === 'Authentication failed') {
        console.error('Invalid API key');
      } else if (error.message === 'Authentication timeout') {
        console.error('Connection timeout');
      } else {
        console.error('Connection error:', error);
      }
    }
  };

  init();
}, []);
```

---

## Configuration

### Changing API Key

Edit `src/services/websocket.js`:

```javascript
const API_KEY = 'your_api_key_here';
```

Or use environment variables:

```javascript
const API_KEY = import.meta.env.VITE_MASSIVE_API_KEY;
```

### Changing WebSocket URL

```javascript
const WS_URL_REALTIME = 'wss://socket.massive.com/stocks';
```

### Reconnection Settings

```javascript
this.maxReconnectAttempts = 5;  // Max reconnection attempts
this.reconnectDelay = 2000;      // Base delay in milliseconds
```

The actual delay increases with each attempt:
- Attempt 1: 2 seconds
- Attempt 2: 4 seconds
- Attempt 3: 6 seconds
- etc.

---

## Best Practices

### 1. Always Clean Up

```javascript
useEffect(() => {
  websocket.addMessageHandler('id', handler);
  websocket.subscribe(['AAPL']);

  return () => {
    websocket.unsubscribe(['AAPL']);
    websocket.removeMessageHandler('id');
  };
}, []);
```

### 2. Check Connection Before Subscribing

```javascript
if (websocket.isConnected()) {
  websocket.subscribe(['AAPL']);
}
```

### 3. Handle Connection State Changes

```javascript
websocket.onConnectionStateChange((state) => {
  if (state === 'connected') {
    // Resubscribe to tickers
  } else if (state === 'failed') {
    // Show error to user
  }
});
```

### 4. Use Unique Handler IDs

```javascript
// Good
websocket.addMessageHandler('chart-data', handler);
websocket.addMessageHandler('price-ticker', handler2);

// Bad - will overwrite
websocket.addMessageHandler('handler', handler);
websocket.addMessageHandler('handler', handler2);
```

### 5. Limit Subscriptions

```javascript
// Don't subscribe to too many tickers at once
// This can overwhelm the connection and UI
const MAX_TICKERS = 10;
```

---

## Troubleshooting

### Connection Fails

1. Check internet connection
2. Verify API key is correct
3. Check browser console for errors
4. Ensure WebSocket is not blocked by firewall

### No Data Received

1. Verify ticker symbol is valid
2. Check if market is open
3. Wait at least 1 minute for data
4. Check subscription was successful

### Frequent Disconnections

1. Check network stability
2. Avoid VPNs if possible
3. Use wired connection
4. Check for rate limiting

---

## Advanced Usage

### Custom Message Filtering

```javascript
const handler = (messages) => {
  const filtered = messages.filter(msg => 
    msg.ev === 'AM' && 
    msg.v > 1000000 && // High volume
    Math.abs(msg.c - msg.o) / msg.o > 0.01 // 1% price change
  );
  
  filtered.forEach(msg => {
    console.log(`Alert: ${msg.sym} moved ${((msg.c - msg.o) / msg.o * 100).toFixed(2)}%`);
  });
};
```

### Data Aggregation

```javascript
const priceHistory = new Map();

const handler = (messages) => {
  messages.forEach(msg => {
    if (msg.ev === 'AM') {
      if (!priceHistory.has(msg.sym)) {
        priceHistory.set(msg.sym, []);
      }
      priceHistory.get(msg.sym).push({
        time: msg.s,
        price: msg.c
      });
    }
  });
};
```

