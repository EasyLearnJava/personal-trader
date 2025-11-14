# Real-Time Trading Chart Application

A lightweight, mobile-friendly real-time trading chart application built with React, Vite, and the Massive.com WebSocket API.

## Features

- 📊 **Real-time candlestick charts** using TradingView's lightweight-charts library
- 🔄 **Live WebSocket streaming** from Massive.com market data feed
- 📱 **Mobile-responsive design** with touch-friendly controls
- ⚡ **Lightning-fast** with Vite for optimal performance
- 🎨 **Modern dark theme** optimized for trading
- 🔌 **Auto-reconnection** with connection status indicator
- 📈 **Live price updates** with volume and percentage change

## Technology Stack

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **Lightweight Charts** - Professional charting library by TradingView
- **Native WebSocket API** - Real-time data streaming
- **CSS3** - Responsive styling with mobile-first approach

## Getting Started

### Prerequisites

- Node.js 16+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The optimized production build will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## Usage

1. Enter a stock ticker symbol (e.g., AAPL, MSFT, GOOGL) in the input field
2. Click "Load" to start streaming real-time data
3. Watch the candlestick chart update with live market data
4. View current price, volume, and percentage change in real-time

## WebSocket API

This application uses the Massive.com WebSocket API for real-time market data:

- **Endpoint**: `wss://socket.massive.com/stocks`
- **Data Type**: Aggregate Minute (AM) candlestick data
- **Features**: Real-time streaming with automatic authentication

## Mobile Support

The application is fully responsive and optimized for:
- iOS Safari
- Android Chrome
- Desktop browsers
- Tablets and mobile devices

Touch-friendly controls with minimum 48px tap targets for accessibility.

## Architecture

```
src/
├── components/
│   └── TradingChart.jsx    # Chart component with lightweight-charts
├── services/
│   └── websocket.js        # WebSocket service for Massive.com API
├── App.jsx                 # Main application component
├── App.css                 # Application styles
├── index.css               # Global styles
└── main.jsx                # Application entry point
```

## Future Enhancements

- [ ] Multiple timeframe support (1m, 5m, 15m, 1h, 1d)
- [ ] Technical indicators (MA, RSI, MACD)
- [ ] Multiple chart types (line, area, bar)
- [ ] Watchlist functionality
- [ ] Price alerts
- [ ] Historical data loading
- [ ] Dark/Light theme toggle
- [ ] Export chart as image
- [ ] Mobile app with React Native

## Performance

- Lightweight bundle size (~200KB gzipped)
- 60 FPS chart rendering
- Efficient WebSocket connection management
- Optimized for low-latency data streaming

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- iOS Safari 14+
- Android Chrome 90+

## License

ISC

## Acknowledgments

- [Massive.com](https://massive.com) for the WebSocket API
- [TradingView](https://www.tradingview.com/) for the lightweight-charts library
- [Vite](https://vitejs.dev/) for the amazing build tool

