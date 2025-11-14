import TestChart from './components/TestChart';

function TestPage() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#0a0a0a',
      padding: '20px'
    }}>
      <div style={{ 
        maxWidth: '1400px', 
        margin: '0 auto',
        background: '#151515',
        borderRadius: '12px',
        padding: '20px'
      }}>
        <h1 style={{ color: '#00ff88', marginBottom: '20px' }}>
          📊 Chart Library Test (v4.2.0)
        </h1>
        
        <div style={{ 
          background: '#1a1a1a', 
          padding: '20px', 
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #333'
        }}>
          <h3 style={{ color: '#fff', marginBottom: '10px' }}>
            Test Instructions:
          </h3>
          <ul style={{ color: '#999', lineHeight: '1.8' }}>
            <li>✅ If you see candlesticks below, the chart library is working</li>
            <li>❌ If you see a black box, there's an issue with the chart library</li>
            <li>🔍 Check the browser console (F12) for detailed logs</li>
          </ul>
        </div>

        <TestChart />

        <div style={{ 
          marginTop: '20px',
          padding: '15px',
          background: '#1a1a1a',
          borderRadius: '8px',
          border: '1px solid #333'
        }}>
          <h3 style={{ color: '#fff', marginBottom: '10px' }}>
            Expected Console Output:
          </h3>
          <pre style={{ 
            color: '#00ff88', 
            fontSize: '12px',
            overflow: 'auto',
            background: '#0a0a0a',
            padding: '10px',
            borderRadius: '4px'
          }}>
{`🧪 TEST CHART: Initializing...
🧪 Container dimensions: {width: 1360, height: 500}
🧪 Chart created
🧪 Candlestick series added
🧪 Generated 100 dummy candles
🧪 First candle: {time: 1699564800, open: 25500, high: 25520, low: 25480, close: 25510}
🧪 Last candle: {time: 1699570740, open: 25600, high: 25620, low: 25590, close: 25605}
🧪 Data set on series
🧪 Chart fitted to content
✅ TEST CHART: Initialization complete!`}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default TestPage;

