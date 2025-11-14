import { useEffect, useMemo, useState } from 'react';
import './OptionsStream.css';

const WS_URL_OPTIONS = 'wss://socket.polygon.io/options';
const API_KEY = 'kaQhIDrA2SmzP1CRKun9uVtr2zepPiwp';
const VOLUME_THRESHOLD = 20;

// Helper: get Friday of current week
const getFridayOfCurrentWeek = () => {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sun ... 5 = Fri
  const daysUntilFriday = (5 - dayOfWeek + 7) % 7;
  const friday = new Date(today);
  friday.setDate(today.getDate() + daysUntilFriday);
  return friday;
};

// Helper: get Friday immediately after a given date
const getNextFriday = (date) => {
  const result = new Date(date);
  const dayOfWeek = result.getDay();
  const daysUntilFriday = (5 - dayOfWeek + 7) % 7 || 7;
  result.setDate(result.getDate() + daysUntilFriday);
  return result;
};

// Format expiry date to YYMMDD for option symbols
const formatToYYMMDD = (date) => {
  const year = String(date.getFullYear()).slice(2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
};

// Calculate 10 strikes above and below center price (21 total)
const calculateStrikePrices = (centerPrice) => {
  let price = centerPrice && centerPrice > 0 ? centerPrice : 25000;
  const rounded = Math.round(price / 10) * 10;
  const strikes = [];
  for (let i = -10; i <= 10; i++) {
    strikes.push(rounded + i * 10);
  }
  return strikes;
};

// Build AM.O:NDXP... symbols for this Friday and next Friday
const buildOptionSymbols = (centerPrice) => {
  const thisFriday = getFridayOfCurrentWeek();
  const nextFriday = getNextFriday(thisFriday);
  const dates = [thisFriday, nextFriday];
  const strikes = calculateStrikePrices(centerPrice);

  const symbols = [];
  dates.forEach((date) => {
    const baseDate = formatToYYMMDD(date); // e.g. 251114
    strikes.forEach((strike) => {
      const strikeStr = String(strike).padStart(5, '0');
      symbols.push(`AM.O:NDXP${baseDate}C${strikeStr}000`);
      symbols.push(`AM.O:NDXP${baseDate}P${strikeStr}000`);
    });
  });

  return symbols;
};

const OptionsStream = ({ currentPrice }) => {
  const [records, setRecords] = useState([]);
  const [status, setStatus] = useState('disconnected');

  // Capture initial center price once (fallback to 25000)
  const centerPrice = useMemo(() => {
    return currentPrice && currentPrice > 0 ? currentPrice : 25000;
  }, []); // intentionally empty: use value at mount time

  const optionSymbols = useMemo(() => buildOptionSymbols(centerPrice), [centerPrice]);

  useEffect(() => {
    let ws;

    const connect = () => {
      setStatus('connecting');
      ws = new WebSocket(WS_URL_OPTIONS);

      ws.onopen = () => {
        setStatus('authenticating');
        const authMessage = { action: 'auth', params: API_KEY };
        ws.send(JSON.stringify(authMessage));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const messages = Array.isArray(data) ? data : [data];

          messages.forEach((msg) => {
            if (msg.ev === 'status') {
              if (msg.status === 'auth_success') {
                setStatus('connected');
                const params = optionSymbols.join(',');
                const subMessage = { action: 'subscribe', params };
                ws.send(JSON.stringify(subMessage));
              }
              return;
            }

            // Only process aggregate minute option messages
            if (msg.ev !== 'AM') return;

            const symbol = msg.sym || msg.symbol || '';
            const volume = msg.v ?? msg.volume ?? 0;
            const close = msg.c ?? msg.close ?? 0;
            const accumulated = msg.av ?? msg.accumulated_volume ?? 0;
            const high = msg.h ?? msg.high ?? 0;
            const low = msg.l ?? msg.low ?? 0;
            const openPrice = msg.o ?? msg.open ?? 0;
            const vwap = msg.vw ?? msg.vwap ?? 0;

            if (!symbol.includes('NDXP')) return;
            if (volume <= VOLUME_THRESHOLD) return;

            // Parse option type and strike from symbol string
            let optionType = 'UNK';
            let strikePrice = 0;

            if (symbol.includes('C') && symbol.split('C').length === 2) {
              optionType = 'CALL';
              const strikePart = symbol.split('C')[1] || '';
              if (strikePart.length >= 5) {
                strikePrice = parseInt(strikePart.slice(0, 5), 10);
              }
            } else if (symbol.includes('P')) {
              const parts = symbol.split('P');
              if (parts.length >= 2) {
                optionType = 'PUT';
                const strikePart = parts[parts.length - 1] || '';
                if (strikePart.length >= 5) {
                  strikePrice = parseInt(strikePart.slice(0, 5), 10);
                }
              }
            }

            const timestamp = new Date().toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });

            const row = {
              id: `${symbol}-${Date.now()}-${volume}`,
              timestamp,
              symbol,
              optionType,
              strikePrice,
              close,
              volume,
              accumulated,
              high,
              low,
              openPrice,
              vwap,
            };

            setRecords((prev) => {
              const next = [...prev, row];
              return next.slice(-10); // keep last 10 records
            });
          });
        } catch (error) {
          console.error('Error processing options stream message:', error);
        }
      };

      ws.onerror = () => {
        setStatus('error');
      };

      ws.onclose = () => {
        setStatus('disconnected');
      };
    };

    connect();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [optionSymbols]);

  return (
    <div className="options-stream">
      <div className="options-stream-header">
        <h2>NDXP Options Stream</h2>
        <div className="options-stream-status">
          <span>Status: {status}</span>
          {currentPrice && (
            <span className="options-stream-price">
              Underlying approx: ${currentPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>

      <div className="options-stream-table-container">
        <table className="options-stream-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Symbol</th>
              <th>Type</th>
              <th>Strike</th>
              <th>Last</th>
              <th>Vol</th>
              <th>Acc Vol</th>
              <th>High</th>
              <th>Low</th>
              <th>Open</th>
              <th>VWAP</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan="11">Waiting for NDXP trades (Vol &gt; 20)...</td>
              </tr>
            ) : (
              records.map((row) => (
                <tr key={row.id} className={row.optionType === 'CALL' ? 'call-row' : row.optionType === 'PUT' ? 'put-row' : ''}>
                  <td>{row.timestamp}</td>
                  <td>{row.symbol}</td>
                  <td>{row.optionType}</td>
                  <td>${row.strikePrice.toLocaleString()}</td>
                  <td>{row.close.toFixed(2)}</td>
                  <td className="volume-cell">{row.volume}</td>
                  <td>{row.accumulated}</td>
                  <td>{row.high}</td>
                  <td>{row.low}</td>
                  <td>{row.openPrice}</td>
                  <td>{row.vwap}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OptionsStream;

