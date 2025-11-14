/**
 * Polygon.io REST API Service for Indices
 * Used to fetch historical data when market is closed or for initial chart population
 */

const API_KEY = import.meta.env.VITE_POLYGON_API_KEY;
const BASE_URL = 'https://api.polygon.io/v2';

class IndicesApiService {
  /**
   * Fetch aggregate (OHLCV) data for an index
   * @param {string} symbol - Index symbol (e.g., 'NDXP', 'SPX')
   * @param {number} days - Number of days of history to fetch (default: 1)
   */
  async fetchAggregateData(symbol, days = 1) {
    try {
      // Get date range
      const toDate = new Date();
      const fromDate = new Date(toDate);
      fromDate.setDate(fromDate.getDate() - days);

      // Format dates as YYYY-MM-DD
      const from = this.formatDate(fromDate);
      const to = this.formatDate(toDate);

      // Fetch aggregate bars (1 minute timespan)
      const url = `${BASE_URL}/aggs/ticker/I:${symbol}/range/1/minute/${from}/${to}?adjusted=true&sort=asc&limit=5000&apiKey=${API_KEY}`;
      

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results && data.results.length > 0) {

        // Convert to our format (matching WebSocket format)
        const formattedData = data.results.map(bar => ({
          ev: 'AM', // Aggregate Minute
          sym: `I:${symbol}`,
          o: bar.o,
          h: bar.h,
          l: bar.l,
          c: bar.c,
          v: bar.v,
          vw: bar.vw,
          s: bar.t,
          e: bar.t + 60000 // End time is start + 1 minute
        }));

        return formattedData;
      } else {
        console.warn(`⚠️ No aggregate data available for I:${symbol}:`, data);
        return [];
      }
    } catch (error) {
      console.error('❌ Error fetching aggregate data:', error);
      return [];
    }
  }

  /**
   * Fetch previous close data as fallback
   * @param {string} symbol - Index symbol
   */
  async fetchPreviousClose(symbol) {
    try {
      const url = `${BASE_URL}/aggs/ticker/I:${symbol}/prev?adjusted=true&apiKey=${API_KEY}`;
      

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        const bar = data.results[0];
        return [{
          ev: 'AM',
          sym: `I:${symbol}`,
          o: bar.o,
          h: bar.h,
          l: bar.l,
          c: bar.c,
          v: bar.v,
          vw: bar.vw,
          s: bar.t,
          e: bar.t + 86400000 // End time is start + 1 day
        }];
      }
      return [];
    } catch (error) {
      console.error('❌ Error fetching previous close:', error);
      return [];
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
   * Get current snapshot for an index
   */
  async getCurrentSnapshot(symbol) {
    try {
      const url = `${BASE_URL}/snapshot/indices/I:${symbol}?apiKey=${API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.ticker) {
        return {
          value: data.ticker.value,
          lastUpdated: data.ticker.updated
        };
      }
    } catch (error) {
      console.error('❌ Error fetching snapshot:', error);
    }
    return null;
  }
}

export default new IndicesApiService();

