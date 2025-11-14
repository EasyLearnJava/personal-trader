import { useEffect, useRef } from 'react';
import * as LightweightCharts from 'lightweight-charts';

/**
 * Simple Test Chart with Dummy Data
 * This will help us verify if the chart library is working
 */
const TestChart = () => {
  const chartContainerRef = useRef(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    console.log('🧪 TEST CHART: Initializing...');
    console.log('🧪 Lightweight Charts imported:', LightweightCharts);
    console.log('🧪 Available methods:', Object.keys(LightweightCharts));
    console.log('🧪 Container dimensions:', {
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight
    });

    // Create chart
    const chart = LightweightCharts.createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#1a1a1a' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: '#2a2a2a' },
        horzLines: { color: '#2a2a2a' },
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
    });

    console.log('🧪 Chart created');

    // Add candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    console.log('🧪 Candlestick series added');

    // Generate dummy data - 100 candles
    const dummyData = [];
    let basePrice = 25500;
    let currentTime = Math.floor(Date.now() / 1000) - (100 * 60); // Start 100 minutes ago

    for (let i = 0; i < 100; i++) {
      // Random price movement
      const change = (Math.random() - 0.5) * 50;
      const open = basePrice;
      const close = basePrice + change;
      const high = Math.max(open, close) + Math.random() * 20;
      const low = Math.min(open, close) - Math.random() * 20;

      dummyData.push({
        time: currentTime,
        open: open,
        high: high,
        low: low,
        close: close,
      });

      basePrice = close;
      currentTime += 60; // Add 1 minute
    }

    console.log('🧪 Generated', dummyData.length, 'dummy candles');
    console.log('🧪 First candle:', dummyData[0]);
    console.log('🧪 Last candle:', dummyData[dummyData.length - 1]);

    // Set data
    candlestickSeries.setData(dummyData);
    console.log('🧪 Data set on series');

    // Fit content
    chart.timeScale().fitContent();
    console.log('🧪 Chart fitted to content');

    console.log('✅ TEST CHART: Initialization complete!');

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#fff', marginBottom: '10px' }}>
        🧪 Test Chart with Dummy Data
      </h2>
      <p style={{ color: '#999', marginBottom: '20px' }}>
        This chart uses 100 randomly generated candles to test if the chart library is working.
      </p>
      <div
        ref={chartContainerRef}
        style={{
          width: '100%',
          height: '500px',
          background: '#1a1a1a',
          border: '2px solid #00ff88',
          borderRadius: '8px',
        }}
      />
    </div>
  );
};

export default TestChart;

