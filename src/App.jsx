import { useState, useEffect, useCallback } from 'react';
import TradingChart from './components/TradingChart';
import OptionsChain from './components/OptionsChain';
import OptionsStream from './components/OptionsStream';
import websocket from './services/websocket';
import indicesApi from './services/indicesApi';
import './App.css';

function App() {
  const [ticker, setTicker] = useState('NDX');
  const [inputValue, setInputValue] = useState('NDX');
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [chartData, setChartData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(null);
  const [priceChange, setPriceChange] = useState(null);
  const [volume, setVolume] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [error, setError] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeTab, setActiveTab] = useState('chart'); // 'chart' or 'options'

  // Initialize WebSocket connection
  useEffect(() => {
    const initConnection = async () => {
      try {
        setConnectionStatus('connecting');
        await websocket.connect();
        setConnectionStatus('connected');
        setError(null);
      } catch (err) {
        // Optional: surface connection errors in UI only; avoid noisy logs in production
        console.error('Connection error:', err);
        setError('Failed to connect to market data feed');
        setConnectionStatus('error');
      }
    };

    initConnection();

    // Listen for connection state changes
    websocket.onConnectionStateChange((state) => {
      setConnectionStatus(state);
      if (state === 'error' || state === 'failed') {
        setError('Connection lost. Attempting to reconnect...');
      }
    });

    return () => {
      websocket.disconnect();
    };
  }, []);

  // Handle incoming market data
  const handleMarketData = useCallback((messages) => {

    messages.forEach((msg) => {
      // V = Value update (real-time price for indices)
      // V events might not have 'sym' field, or might use different field name
      // Only process V events if streaming is enabled (real-time updates)
      if (msg.ev === 'V' && isStreaming) {

        // Update current price from value update
        setCurrentPrice(msg.val);
        setLastUpdate(new Date());

        // Create a candlestick from the current value
        const now = Math.floor(Date.now() / 1000);
        const candlestick = {
          time: now,
          open: msg.val,
          high: msg.val,
          low: msg.val,
          close: msg.val,
          volume: 0, // V events don't have volume, will be updated by AM events
        };

        setChartData((prevData) => {
          const newData = [...prevData];
          const existingIndex = newData.findIndex(d => d.time === candlestick.time);

          if (existingIndex >= 0) {
            // Update existing candle with new high/low
            const existing = newData[existingIndex];
            newData[existingIndex] = {
              ...existing,
              high: Math.max(existing.high, msg.val),
              low: Math.min(existing.low, msg.val),
              close: msg.val,
            };
          } else {
            // Add new candle
            newData.push(candlestick);
          }

          // Keep only last 500 candles for performance
          if (newData.length > 500) {
            newData.shift();
          }

          const sortedData = newData.sort((a, b) => a.time - b.time);
          return sortedData;
        });

        // Calculate price change
        if (chartData.length > 0) {
          const firstPrice = chartData[0].open;
          const change = ((msg.val - firstPrice) / firstPrice) * 100;
          setPriceChange(change);
        }
      }

      // AM = Aggregate Minute event (for indices)
      if (msg.ev === 'AM' && msg.sym === `I:${ticker}`) {
        const candlestick = {
          time: Math.floor(msg.s / 1000), // Convert to seconds
          open: msg.o,
          high: msg.h,
          low: msg.l,
          close: msg.c,
          volume: msg.v || 0, // Add volume data
        };


        setChartData((prevData) => {
          const newData = [...prevData];
          const existingIndex = newData.findIndex(d => d.time === candlestick.time);

          if (existingIndex >= 0) {
            // Update existing candle
            newData[existingIndex] = candlestick;
            // Updated AM candle at existing time bucket
          } else {
            // Add new candle
            newData.push(candlestick);
            // Added new AM candle at a new time bucket
          }

          // Keep only last 500 candles for performance
          if (newData.length > 500) {
            newData.shift();
          }

          const sortedData = newData.sort((a, b) => a.time - b.time);
          return sortedData;
        });

        // Update current price and stats
        setCurrentPrice(msg.c);
        setVolume(msg.v);
        setLastUpdate(new Date(msg.e));

        // Calculate price change
        if (chartData.length > 0) {
          const firstPrice = chartData[0].open;
          const change = ((msg.c - firstPrice) / firstPrice) * 100;
          setPriceChange(change);
        }
      }
    });
  }, [chartData, ticker, isStreaming]);

  // Subscribe to ticker when connected and fetch historical data
  useEffect(() => {
    if (connectionStatus === 'connected' && ticker) {
      // Set up data feed subscription for the active ticker

      // Add message handler
      websocket.addMessageHandler('market-data', handleMarketData);

      // Subscribe to ticker
      websocket.subscribe([ticker]);

      // Fetch historical data to populate the chart
      const fetchHistoricalData = async () => {
        const historicalData = await indicesApi.fetchAggregateData(ticker, 1);

        if (historicalData && historicalData.length > 0) {
          handleMarketData(historicalData);
          setIsStreaming(true);
        } else {
          const prevClose = await indicesApi.fetchPreviousClose(ticker);
          if (prevClose && prevClose.length > 0) {
            handleMarketData(prevClose);
            setIsStreaming(true);
          }
        }
      };

      fetchHistoricalData();

      return () => {
        // Unsubscribe and remove handler
        websocket.unsubscribe([ticker]);
        websocket.removeMessageHandler('market-data');
      };
    }
  }, [connectionStatus, ticker, handleMarketData]);

  const handleTickerSubmit = (e) => {
    e.preventDefault();
    const newTicker = inputValue.trim().toUpperCase();
    if (newTicker && newTicker !== ticker) {
      // Clear previous data
      setChartData([]);
      setCurrentPrice(null);
      setPriceChange(null);
      setVolume(null);
      setLastUpdate(null);
      
      // Update ticker
      setTicker(newTicker);
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return '#00ff88';
      case 'connecting': return '#ffaa00';
      case 'error':
      case 'failed':
      case 'disconnected': return '#ff4444';
      default: return '#a0a0a0';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Live';
      case 'connecting': return 'Connecting...';
      case 'error': return 'Error';
      case 'failed': return 'Failed';
      case 'disconnected': return 'Disconnected';
      default: return 'Unknown';
    }
  };

  return (
    <div className="app">
      {/* Compact Header */}
      <header className="header-compact">
        <div className="header-left">
          <h1 className="title-compact">Real-Time Indices</h1>
          <div className="status-indicator-compact">
            <div
              className="status-dot-compact"
              style={{ backgroundColor: getStatusColor() }}
            />
            <span className="status-text-compact">{getStatusText()}</span>
          </div>
        </div>

        <div className="header-center">
          <form onSubmit={handleTickerSubmit} className="ticker-form-compact">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value.toUpperCase())}
              placeholder="Symbol (e.g., NDX)"
              className="ticker-input-compact"
            />
            <button
              type="submit"
              className="ticker-button-compact"
              disabled={connectionStatus !== 'connected'}
            >
              Load
            </button>
          </form>
        </div>

        <div className="header-right">
          {currentPrice && (
            <div className="price-info-compact">
              <span className="ticker-symbol-compact">{ticker}</span>
              <span className="current-price-compact">${currentPrice.toFixed(2)}</span>
              {priceChange !== null && (
                <span
                  className="price-change-compact"
                  style={{ color: priceChange >= 0 ? '#00ff88' : '#ff4444' }}
                >
                  {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                </span>
              )}
              {lastUpdate && (
                <span className="update-time-compact">
                  {lastUpdate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Error Message */}
      {error && (
        <div className="error-message-compact">
          {error}
        </div>
      )}

      {/* Main Content */}
      <main className="main-content-compact">

        {/* Tabs */}
        <div className="tabs-container">
          <div className="tabs-header">
            <button
              className={`tab-button ${activeTab === 'chart' ? 'active' : ''}`}
              onClick={() => setActiveTab('chart')}
            >
              📈 Chart
            </button>
            <button
              className={`tab-button ${activeTab === 'options' ? 'active' : ''}`}
              onClick={() => setActiveTab('options')}
            >
              📊 Options Chain
            </button>
            <button
              className={`tab-button ${activeTab === 'stream' ? 'active' : ''}`}
              onClick={() => setActiveTab('stream')}
            >
              📥 Options Stream
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'chart' && (
              <div className="chart-container">
                {chartData.length > 0 ? (
                  <TradingChart data={chartData} symbol={ticker} />
                ) : (
                  <div className="chart-placeholder">
                    {connectionStatus === 'connected'
                      ? 'Waiting for market data...'
                      : 'Connect to start streaming data'}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'options' && (
              <div className="options-container">
                <OptionsChain symbol={ticker} currentPrice={currentPrice} />
              </div>
            )}

            {activeTab === 'stream' && (
              <div className="options-stream-container">
                <OptionsStream currentPrice={currentPrice} />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>Powered by Massive.com WebSocket API</p>
      </footer>
    </div>
  );
}

export default App;

