import { useEffect, useRef, useState } from 'react';
import * as LightweightCharts from 'lightweight-charts';

const TradingChart = ({ data, symbol }) => {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const candlestickSeriesRef = useRef(null);
  const [chartReady, setChartReady] = useState(false);

  // TradingChart renders with the provided OHLC data

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) {
      // Chart container ref not ready; skip initialization until it exists
      return;
    }


    try {
      const chart = LightweightCharts.createChart(chartContainerRef.current, {
        layout: {
          background: { color: '#0a0a0a' },
          textColor: '#d1d4dc',
          fontSize: 12,
        },
        grid: {
          vertLines: {
            color: '#1a1a1a',
            style: 1, // Solid line
            visible: true,
          },
          horzLines: {
            color: '#1a1a1a',
            style: 1,
            visible: true,
          },
        },
        crosshair: {
          mode: 1, // Normal crosshair
          vertLine: {
            width: 1,
            color: '#758696',
            style: 3, // Dashed
            labelBackgroundColor: '#4c525e',
          },
          horzLine: {
            width: 1,
            color: '#758696',
            style: 3,
            labelBackgroundColor: '#4c525e',
          },
        },
        rightPriceScale: {
          borderColor: '#2a2a2a',
          scaleMargins: {
            top: 0.1,
            bottom: 0.1,
          },
          borderVisible: true,
        },
        timeScale: {
          borderColor: '#2a2a2a',
          timeVisible: true,
          secondsVisible: false,
          borderVisible: true,
          rightOffset: 5,
          barSpacing: 8, // Space between bars (default is 6)
          minBarSpacing: 2,
          fixLeftEdge: false,
          fixRightEdge: false,
        },
        width: chartContainerRef.current.clientWidth,
        height: chartContainerRef.current.clientHeight,
        handleScroll: {
          mouseWheel: true, // Enable mouse wheel zoom
          pressedMouseMove: true, // Enable drag to pan
          horzTouchDrag: true,
          vertTouchDrag: true,
        },
        handleScale: {
          axisPressedMouseMove: true,
          mouseWheel: true, // Enable mouse wheel zoom
          pinch: true, // Enable pinch zoom on touch devices
        },
      });


      const candlestickSeries = chart.addCandlestickSeries({
        upColor: '#26a69a', // Teal green for bullish candles
        downColor: '#ef5350', // Red for bearish candles
        borderVisible: true,
        borderUpColor: '#26a69a',
        borderDownColor: '#ef5350',
        wickVisible: true,
        wickUpColor: '#26a69a',
        wickDownColor: '#ef5350',
        wickWidth: 1,
        priceFormat: {
          type: 'price',
          precision: 2,
          minMove: 0.01,
        },
      });


      // Configure price scale for candlesticks to use full height
      candlestickSeries.priceScale().applyOptions({
        scaleMargins: {
          top: 0.1,    // 10% padding at top
          bottom: 0.1, // 10% padding at bottom - no volume section
        },
      });

      chartRef.current = chart;
      candlestickSeriesRef.current = candlestickSeries;
      setChartReady(true);

      // Set initial visible range to show last 100 candles
      // This will be updated when data is loaded
      const timeScale = chart.timeScale();

      // Enable time scale options for better zoom control with CST timezone
      timeScale.applyOptions({
        rightOffset: 10,
        barSpacing: 10,
        minBarSpacing: 2,
        fixLeftEdge: false,
        fixRightEdge: false,
        timeVisible: true,
        secondsVisible: false,
      });

      // Configure localization for CST timezone
      chart.applyOptions({
        localization: {
          timeFormatter: (time) => {
            // Convert Unix timestamp to CST
            const date = new Date(time * 1000);
            return date.toLocaleTimeString('en-US', {
              timeZone: 'America/Chicago',
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            });
          },
        },
      });

      // Handle resize
      const handleResize = () => {
        if (chartContainerRef.current && chartRef.current) {
          chartRef.current.applyOptions({
            width: chartContainerRef.current.clientWidth,
            height: chartContainerRef.current.clientHeight,
          });
        }
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (chartRef.current) {
          // Clean up chart instance when component unmounts
          chartRef.current.remove();
        }
      };
    } catch (error) {
      console.error('❌ Error initializing chart:', error);
    }
  }, []);

  // Update chart data
  useEffect(() => {
    if (!chartReady || !candlestickSeriesRef.current || !data || data.length === 0) {
      return;
    }

    try {
      // Validate data format
      const invalidCandles = data.filter(d =>
        typeof d.time !== 'number' ||
        typeof d.open !== 'number' ||
        typeof d.high !== 'number' ||
        typeof d.low !== 'number' ||
        typeof d.close !== 'number'
      );

      if (invalidCandles.length > 0) {
        console.error('❌ Invalid candle data found:', invalidCandles.slice(0, 3));
        return;
      }

      // Prepare candlestick data (OHLC only)
      const candlestickData = data.map(d => ({
        time: d.time,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      }));

      // Update candlestick series only (no volume)
      candlestickSeriesRef.current.setData(candlestickData);

      // Set visible range to show last 100 candles for better visibility
      const timeScale = chartRef.current.timeScale();

      if (data.length > 100) {
        // Show last 100 candles
        const lastCandle = data[data.length - 1];
        const startCandle = data[data.length - 100];

        timeScale.setVisibleRange({
          from: startCandle.time,
          to: lastCandle.time,
        });
      } else {
        // If less than 100 candles, fit all content
        timeScale.fitContent();
      }

    } catch (error) {
      console.error('❌ Error updating chart:', error, error.stack);
    }
  }, [data, chartReady]);



  // Zoom control functions
  const handleZoomIn = () => {
    if (chartRef.current) {
      const timeScale = chartRef.current.timeScale();
      const visibleRange = timeScale.getVisibleRange();
      if (visibleRange) {
        const range = visibleRange.to - visibleRange.from;
        const newRange = range * 0.7; // Zoom in by 30%
        const center = (visibleRange.from + visibleRange.to) / 2;
        timeScale.setVisibleRange({
          from: center - newRange / 2,
          to: center + newRange / 2,
        });
        setTimeout(() => drawVolumeLabels(), 50);
      }
    }
  };

  const handleZoomOut = () => {
    if (chartRef.current) {
      const timeScale = chartRef.current.timeScale();
      const visibleRange = timeScale.getVisibleRange();
      if (visibleRange) {
        const range = visibleRange.to - visibleRange.from;
        const newRange = range * 1.3; // Zoom out by 30%
        const center = (visibleRange.from + visibleRange.to) / 2;
        timeScale.setVisibleRange({
          from: center - newRange / 2,
          to: center + newRange / 2,
        });
      }
    }
  };

  const handleResetZoom = () => {
    if (chartRef.current && data && data.length > 0) {
      const timeScale = chartRef.current.timeScale();
      if (data.length > 100) {
        const lastCandle = data[data.length - 1];
        const startCandle = data[data.length - 100];
        timeScale.setVisibleRange({
          from: startCandle.time,
          to: lastCandle.time,
        });
      } else {
        timeScale.fitContent();
      }
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Zoom Controls */}
      {chartReady && data && data.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          zIndex: 10,
          display: 'flex',
          gap: '5px',
          background: 'rgba(0, 0, 0, 0.7)',
          padding: '5px',
          borderRadius: '6px',
          border: '1px solid #333',
        }}>
          <button
            onClick={handleZoomIn}
            style={{
              background: '#2a2a2a',
              border: '1px solid #444',
              color: '#fff',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
            }}
            title="Zoom In"
          >
            🔍+
          </button>
          <button
            onClick={handleZoomOut}
            style={{
              background: '#2a2a2a',
              border: '1px solid #444',
              color: '#fff',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
            }}
            title="Zoom Out"
          >
            🔍-
          </button>
          <button
            onClick={handleResetZoom}
            style={{
              background: '#2a2a2a',
              border: '1px solid #444',
              color: '#fff',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
            }}
            title="Reset Zoom (Last 100 candles)"
          >
            ↺
          </button>
        </div>
      )}

      {/* Chart Container */}
      <div
        ref={chartContainerRef}
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          minHeight: '400px'
        }}
      >
        {!chartReady && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#666',
            fontSize: '14px'
          }}>
            Initializing chart...
          </div>
        )}
        {chartReady && (!data || data.length === 0) && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#666',
            fontSize: '14px'
          }}>
            Waiting for data...
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingChart;

