/**
 * Polygon.io REST API Service for Stocks
 * Since WebSocket access for stocks is not included in the plan,
 * we'll use REST API with polling to get stock data
 */

const API_KEY = import.meta.env.VITE_POLYGON_API_KEY;
const BASE_URL = 'https://api.polygon.io/v2';

class StocksApiService {
  constructor() {
    this.pollingInterval = null;
    this.currentSymbol = null;
    this.dataCallback = null;
    this.isPolling = false;
  }

  /**
   * Start polling for stock data
   * @param {string} symbol - Stock symbol (e.g., 'AAPL')
   * @param {function} callback - Callback function to receive data
   * @param {number} intervalMs - Polling interval in milliseconds (default: 60000 = 1 minute)
   */
  startPolling(symbol, callback, intervalMs = 60000) {
    this.stopPolling();
    
    this.currentSymbol = symbol;
    this.dataCallback = callback;
    this.isPolling = true;

    console.log(`📊 Starting to poll ${symbol} every ${intervalMs}ms`);

    // Fetch immediately
    this.fetchAggregateData();

    // Then poll at intervals
    this.pollingInterval = setInterval(() => {
      this.fetchAggregateData();
    }, intervalMs);
  }

  /**
   * Stop polling
   */
  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    this.isPolling = false;
    console.log('⏹️ Stopped polling');
  }

  /**
   * Fetch aggregate (OHLCV) data for the current symbol
   */
  async fetchAggregateData() {
    if (!this.currentSymbol) return;

    try {
      // Get today's date
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      // Format dates as YYYY-MM-DD
      const fromDate = this.formatDate(yesterday);
      const toDate = this.formatDate(today);

      // Fetch aggregate bars (1 minute timespan)
      const url = `${BASE_URL}/aggs/ticker/${this.currentSymbol}/range/1/minute/${fromDate}/${toDate}?adjusted=true&sort=desc&limit=100&apiKey=${API_KEY}`;
      
      console.log(`📡 Fetching data from: ${url.replace(API_KEY, 'API_KEY')}`);

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        console.log(`✅ Received ${data.results.length} bars for ${this.currentSymbol}`);
        
        // Convert to our format
        const formattedData = data.results.map(bar => ({
          ev: 'AM', // Aggregate Minute
          sym: this.currentSymbol,
          o: bar.o,
          h: bar.h,
          l: bar.l,
          c: bar.c,
          v: bar.v,
          vw: bar.vw,
          s: bar.t,
          e: bar.t + 60000 // End time is start + 1 minute
        }));

        // Call the callback with the data
        if (this.dataCallback) {
          this.dataCallback(formattedData);
        }
      } else {
        console.warn(`⚠️ No data available for ${this.currentSymbol}:`, data);
        
        // If market is closed, try to get the last available data
        if (data.status === 'ERROR' || !data.results) {
          await this.fetchPreviousClose();
        }
      }
    } catch (error) {
      console.error('❌ Error fetching aggregate data:', error);
    }
  }

  /**
   * Fetch previous close data as fallback
   */
  async fetchPreviousClose() {
    if (!this.currentSymbol) return;

    try {
      const url = `${BASE_URL}/aggs/ticker/${this.currentSymbol}/prev?adjusted=true&apiKey=${API_KEY}`;
      
      console.log(`📡 Fetching previous close for ${this.currentSymbol}`);

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        const bar = data.results[0];
        console.log(`✅ Got previous close for ${this.currentSymbol}`);
        
        const formattedData = [{
          ev: 'AM',
          sym: this.currentSymbol,
          o: bar.o,
          h: bar.h,
          l: bar.l,
          c: bar.c,
          v: bar.v,
          vw: bar.vw,
          s: bar.t,
          e: bar.t + 86400000 // End time is start + 1 day
        }];

        if (this.dataCallback) {
          this.dataCallback(formattedData);
        }
      }
    } catch (error) {
      console.error('❌ Error fetching previous close:', error);
    }
  }

  /**
   * Format date as YYYY-MM-DD
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Get current quote for a symbol
   */
  async getCurrentQuote(symbol) {
    try {
      const url = `${BASE_URL}/last/trade/${symbol}?apiKey=${API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results) {
        return {
          price: data.results.p,
          size: data.results.s,
          timestamp: data.results.t
        };
      }
    } catch (error) {
      console.error('❌ Error fetching quote:', error);
    }
    return null;
  }
}

export default new StocksApiService();

