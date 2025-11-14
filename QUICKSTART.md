# Quick Start Guide

Get your real-time trading chart up and running in 5 minutes!

## Prerequisites

- Node.js 16 or higher
- npm (comes with Node.js)
- A modern web browser

## Installation

1. **Navigate to the project directory:**
```bash
cd NWS
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm run dev
```

4. **Open your browser:**
Navigate to `http://localhost:5173`

That's it! You should see the trading chart application running.

## First Steps

1. **Check Connection Status:**
   - Look at the top-right corner for the status indicator
   - It should show "Live" with a green dot when connected

2. **Load a Stock:**
   - The default ticker is AAPL (Apple Inc.)
   - Click "Load" to start streaming data
   - Wait a few seconds for data to appear

3. **Try Different Stocks:**
   - Enter a ticker symbol (e.g., MSFT, GOOGL, TSLA, AMZN)
   - Click "Load" to switch to that stock
   - The chart will update with real-time data

## Understanding the Interface

### Header
- **Title:** Application name
- **Status Indicator:** Shows connection status (Live/Connecting/Error)

### Ticker Input
- Enter any valid US stock ticker symbol
- Click "Load" to start streaming
- Input is disabled while connecting

### Price Information
- **Ticker Symbol:** Current stock being displayed
- **Current Price:** Latest price in USD
- **Price Change:** Percentage change (green = up, red = down)
- **Volume:** Trading volume for the current candle
- **Updated:** Last update timestamp

### Chart
- **Candlestick Chart:** Shows OHLC (Open, High, Low, Close) data
- **Green Candles:** Price went up
- **Red Candles:** Price went down
- **Time Scale:** Bottom axis shows time
- **Price Scale:** Right axis shows price
- **Zoom:** Scroll to zoom in/out
- **Pan:** Click and drag to move around

## Mobile Usage

The app is fully mobile-responsive:

1. **Open on your phone:**
   - Use the Network URL shown in the terminal
   - Example: `http://10.19.2.137:5173/`
   - Make sure your phone is on the same WiFi network

2. **Touch Controls:**
   - Tap to select
   - Pinch to zoom on chart
   - Swipe to pan the chart

3. **Add to Home Screen:**
   - iOS: Tap Share → Add to Home Screen
   - Android: Tap Menu → Add to Home Screen

## Common Issues

### "Waiting for market data..."

**Possible causes:**
- Market is closed (US markets: 9:30 AM - 4:00 PM ET)
- No recent trading activity for the ticker
- Invalid ticker symbol

**Solutions:**
- Try a more actively traded stock (AAPL, MSFT, SPY)
- Wait a minute for data to arrive
- Check if the ticker symbol is correct

### Connection Status Shows "Error"

**Possible causes:**
- No internet connection
- WebSocket connection blocked by firewall
- API key issue

**Solutions:**
- Check your internet connection
- Try refreshing the page
- Check browser console for error messages

### Chart Not Displaying

**Possible causes:**
- No data received yet
- Browser compatibility issue

**Solutions:**
- Wait for at least one minute of data
- Try a different browser (Chrome, Firefox, Safari)
- Check browser console for errors

## Tips for Best Experience

1. **Use Popular Tickers:**
   - AAPL, MSFT, GOOGL, AMZN, TSLA
   - These have high trading volume and frequent updates

2. **Trading Hours:**
   - Best during US market hours (9:30 AM - 4:00 PM ET)
   - Pre-market: 4:00 AM - 9:30 AM ET
   - After-hours: 4:00 PM - 8:00 PM ET

3. **Performance:**
   - Close other browser tabs for better performance
   - Use a wired connection for lowest latency
   - Avoid VPNs for better connection stability

4. **Mobile:**
   - Use landscape mode for better chart viewing
   - Ensure stable WiFi connection
   - Close background apps for better performance

## Data Information

- **Data Source:** Massive.com WebSocket API
- **Update Frequency:** Real-time (as trades occur)
- **Candle Interval:** 1 minute aggregates
- **Historical Data:** Last 100 candles displayed
- **Market Coverage:** US stocks

## Next Steps

1. **Customize the App:**
   - Edit `src/App.jsx` to change functionality
   - Modify `src/App.css` to change styling
   - Update `src/services/websocket.js` for WebSocket behavior

2. **Add Features:**
   - Multiple timeframes (5m, 15m, 1h)
   - Technical indicators (MA, RSI, MACD)
   - Watchlist functionality
   - Price alerts

3. **Deploy:**
   - See `DEPLOYMENT.md` for deployment options
   - Deploy to Vercel, Netlify, or AWS
   - Make it accessible from anywhere

## Support

If you encounter issues:

1. Check the browser console (F12) for error messages
2. Review the terminal output for server errors
3. Ensure you're using a supported browser
4. Try clearing browser cache and reloading

## Resources

- [Massive.com Documentation](https://massive.com/docs/websocket/quickstart)
- [Lightweight Charts Documentation](https://tradingview.github.io/lightweight-charts/)
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Install new dependencies
npm install <package-name>
```

Enjoy your real-time trading chart! 📈

