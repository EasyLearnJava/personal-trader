# Architecture Documentation

## Overview

This is a modern, lightweight real-time trading chart application built with a focus on performance, mobile-friendliness, and extensibility.

## Technology Decisions

### Why Vite?
- **Lightning-fast HMR:** Instant feedback during development
- **Optimized builds:** Smaller bundle sizes with tree-shaking
- **Native ES modules:** Better performance in modern browsers
- **Zero config:** Works out of the box
- **Future-proof:** Built for modern web standards

### Why React?
- **Component-based:** Easy to maintain and extend
- **Large ecosystem:** Abundant libraries and tools
- **Mobile-ready:** Can be converted to React Native
- **Hooks:** Clean state management without classes
- **Virtual DOM:** Efficient updates

### Why Lightweight Charts?
- **Performance:** 60 FPS rendering even with large datasets
- **Small bundle:** ~50KB gzipped
- **Mobile-optimized:** Touch gestures built-in
- **Professional:** Used by TradingView
- **Customizable:** Extensive API for customization

### Why Native WebSocket?
- **No dependencies:** Reduces bundle size
- **Browser support:** Available in all modern browsers
- **Full control:** Custom reconnection logic
- **Performance:** Direct connection without overhead

## Project Structure

```
NWS/
├── src/
│   ├── components/          # React components
│   │   └── TradingChart.jsx # Chart component
│   ├── services/            # Business logic
│   │   └── websocket.js     # WebSocket service
│   ├── App.jsx              # Main application
│   ├── App.css              # Application styles
│   ├── index.css            # Global styles
│   └── main.jsx             # Entry point
├── public/                  # Static assets (future)
├── index.html               # HTML template
├── vite.config.js           # Vite configuration
├── package.json             # Dependencies
├── README.md                # Project overview
├── QUICKSTART.md            # Quick start guide
├── DEPLOYMENT.md            # Deployment guide
└── ARCHITECTURE.md          # This file
```

## Component Architecture

### App.jsx (Main Container)
**Responsibilities:**
- WebSocket connection management
- State management for ticker, price, and chart data
- User input handling
- Layout and composition

**State:**
- `ticker`: Current stock symbol
- `inputValue`: Input field value
- `connectionStatus`: WebSocket connection state
- `chartData`: Array of candlestick data
- `currentPrice`: Latest price
- `priceChange`: Percentage change
- `volume`: Trading volume
- `lastUpdate`: Last update timestamp
- `error`: Error message

**Lifecycle:**
1. Mount → Connect to WebSocket
2. Connected → Subscribe to ticker
3. Receive data → Update state
4. Unmount → Disconnect WebSocket

### TradingChart.jsx (Chart Component)
**Responsibilities:**
- Chart initialization and configuration
- Data rendering
- Responsive resizing
- Chart cleanup

**Props:**
- `data`: Array of candlestick objects
- `symbol`: Stock ticker symbol

**Features:**
- Dark theme optimized for trading
- Responsive to container size
- Touch-friendly on mobile
- Automatic time scale fitting

### websocket.js (WebSocket Service)
**Responsibilities:**
- WebSocket connection management
- Authentication with Massive.com API
- Message parsing and routing
- Automatic reconnection
- Subscription management

**API:**
- `connect()`: Establish connection and authenticate
- `disconnect()`: Close connection
- `subscribe(symbols)`: Subscribe to tickers
- `unsubscribe(symbols)`: Unsubscribe from tickers
- `addMessageHandler(id, handler)`: Add message listener
- `removeMessageHandler(id)`: Remove message listener
- `onConnectionStateChange(handler)`: Listen for connection changes
- `isConnected()`: Check connection status

**Connection Flow:**
1. Create WebSocket connection
2. Wait for 'open' event
3. Send authentication message
4. Wait for 'auth_success' status
5. Ready to subscribe

**Message Format:**
```javascript
// Subscription
{
  action: 'subscribe',
  params: 'AM.AAPL,AM.MSFT'
}

// Aggregate Minute Data
{
  ev: 'AM',      // Event type
  sym: 'AAPL',   // Symbol
  v: 1000000,    // Volume
  o: 150.00,     // Open
  c: 150.50,     // Close
  h: 150.75,     // High
  l: 149.90,     // Low
  s: 1234567890, // Start timestamp (ms)
  e: 1234567950  // End timestamp (ms)
}
```

## Data Flow

```
WebSocket Server (Massive.com)
    ↓
websocket.js (Service)
    ↓
Message Handlers
    ↓
App.jsx (State Update)
    ↓
TradingChart.jsx (Render)
```

## State Management

Currently using React's built-in `useState` and `useEffect` hooks:

**Advantages:**
- Simple and straightforward
- No additional dependencies
- Sufficient for current scope

**Future Considerations:**
If the app grows, consider:
- **Zustand:** Lightweight state management
- **Redux Toolkit:** For complex state logic
- **React Query:** For server state management

## Performance Optimizations

### Current Optimizations:
1. **Data Limiting:** Keep only last 100 candles
2. **Memoization:** Use `useCallback` for handlers
3. **Efficient Updates:** Update existing candles instead of adding duplicates
4. **Lazy Rendering:** Chart only renders when data changes
5. **Debounced Resize:** Window resize handled efficiently

### Future Optimizations:
1. **Web Workers:** Move data processing off main thread
2. **Virtual Scrolling:** For large datasets
3. **Code Splitting:** Lazy load components
4. **Service Worker:** Cache static assets
5. **IndexedDB:** Store historical data locally

## Mobile Considerations

### Current Features:
- Responsive layout with flexbox
- Touch-friendly controls (48px minimum)
- Mobile-first CSS
- Viewport meta tags
- No hover-dependent features

### Future Enhancements:
- Progressive Web App (PWA)
- Offline support
- Push notifications for price alerts
- Native app with React Native
- Haptic feedback

## Security

### Current Measures:
- API key in code (for demo purposes)
- HTTPS WebSocket connection (wss://)
- Input validation for ticker symbols

### Production Recommendations:
1. Move API key to environment variables
2. Implement rate limiting
3. Add CORS configuration
4. Use Content Security Policy
5. Sanitize all user inputs
6. Implement authentication if needed
7. Add request signing

## Extensibility

### Easy to Add:
1. **Multiple Timeframes:**
   - Add timeframe selector
   - Subscribe to different channels (AS for seconds, AM for minutes)
   - Update chart accordingly

2. **Technical Indicators:**
   - Add indicator calculations
   - Use lightweight-charts indicator API
   - Display on chart or separate panel

3. **Multiple Charts:**
   - Create chart grid layout
   - Manage multiple WebSocket subscriptions
   - Sync time scales

4. **Watchlist:**
   - Add list component
   - Subscribe to multiple tickers
   - Show mini charts or sparklines

5. **Price Alerts:**
   - Add alert configuration UI
   - Monitor price in WebSocket handler
   - Trigger notifications

## Testing Strategy

### Unit Tests:
- WebSocket service methods
- Data transformation functions
- Component rendering

### Integration Tests:
- WebSocket connection flow
- Data flow from service to chart
- User interactions

### E2E Tests:
- Full user journey
- Mobile responsiveness
- Error handling

### Tools:
- Vitest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests

## Deployment Architecture

### Static Hosting (Recommended):
```
User → CDN → Static Files (HTML, CSS, JS)
     ↓
WebSocket → Massive.com API
```

**Advantages:**
- Low cost
- High performance
- Easy scaling
- No server maintenance

### With Backend (Future):
```
User → CDN → Static Files
     ↓
     API Server → Database
     ↓
WebSocket → Massive.com API
```

**Use cases:**
- User authentication
- Saved watchlists
- Custom alerts
- Historical data caching

## Monitoring and Observability

### Metrics to Track:
1. **Performance:**
   - Page load time
   - Time to interactive
   - Chart render time
   - WebSocket latency

2. **Reliability:**
   - WebSocket connection success rate
   - Reconnection attempts
   - Error rates
   - Uptime

3. **Usage:**
   - Active users
   - Popular tickers
   - Session duration
   - Device types

### Tools:
- Google Analytics / Plausible
- Sentry for error tracking
- Web Vitals for performance
- Custom WebSocket metrics

## Future Roadmap

### Phase 1 (Current):
- ✅ Real-time candlestick chart
- ✅ WebSocket streaming
- ✅ Mobile-responsive design
- ✅ Connection management

### Phase 2:
- [ ] Multiple timeframes
- [ ] Technical indicators
- [ ] Chart customization
- [ ] Dark/Light theme toggle

### Phase 3:
- [ ] Watchlist functionality
- [ ] Price alerts
- [ ] Historical data loading
- [ ] Export capabilities

### Phase 4:
- [ ] User accounts
- [ ] Saved preferences
- [ ] Social features
- [ ] Advanced analytics

### Phase 5:
- [ ] Mobile app (React Native)
- [ ] Desktop app (Electron)
- [ ] API for third-party integrations
- [ ] Premium features

