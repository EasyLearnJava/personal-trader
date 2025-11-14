import { useState, useMemo, useEffect, useCallback } from 'react';
import './OptionsChain.css';

const OptionsChain = ({ symbol, currentPrice }) => {
  // Function to get the next Friday from a given date
  const getNextFriday = (date) => {
    const result = new Date(date);
    const dayOfWeek = result.getDay();
    const daysUntilFriday = (5 - dayOfWeek + 7) % 7 || 7; // 5 = Friday
    result.setDate(result.getDate() + daysUntilFriday);
    return result;
  };

  // Function to get Friday of current week
  const getFridayOfCurrentWeek = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilFriday = (5 - dayOfWeek + 7) % 7;

    const friday = new Date(today);
    friday.setDate(today.getDate() + daysUntilFriday);

    return friday;
  };

  // Generate next 3 months of Fridays dynamically
  const expiryDates = useMemo(() => {
    const fridays = [];
    const currentFriday = getFridayOfCurrentWeek();

    // Start from current week's Friday
    let nextFriday = new Date(currentFriday);

    // Get Fridays for the next 3 months (~13 weeks)
    for (let i = 0; i < 13; i++) {
      fridays.push(nextFriday.toISOString().split('T')[0]);
      nextFriday = getNextFriday(nextFriday);
    }

    return fridays;
  }, []); // Empty dependency array means this only calculates once on mount

  // Default to current week's Friday
  const defaultExpiry = useMemo(() => {
    return getFridayOfCurrentWeek().toISOString().split('T')[0];
  }, []);

  const [selectedExpiry, setSelectedExpiry] = useState(defaultExpiry);
  const [optionsData, setOptionsData] = useState([]);
  const [dataKey, setDataKey] = useState(0); // Used to track when to regenerate data
  const [loadedSymbol, setLoadedSymbol] = useState(null); // Track which symbol's data is currently loaded
  const [loadedPrice, setLoadedPrice] = useState(null); // Track the price used for current strikes

  // Format date for display (e.g., "Jan 17, 2025")
  const formatDateForDisplay = (dateString) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Function to calculate strike prices centered around current price
  const calculateStrikePrices = useCallback((centerPrice) => {
    if (!centerPrice || centerPrice <= 0) {
      // Default to 25000 if no price available
      centerPrice = 25000;
    }

    // Round to nearest 10
    const roundedPrice = Math.round(centerPrice / 10) * 10;

    // Generate 10 strikes above and 10 strikes below (21 total including center)
    const strikes = [];
    for (let i = -10; i <= 10; i++) {
      strikes.push(roundedPrice + (i * 10));
    }

    return strikes;
  }, []);

  // Function to generate options data
  const generateOptionsData = useCallback((expiryDate, symbolName, centerPrice) => {
    const strikes = calculateStrikePrices(centerPrice);
    const atmStrike = strikes[10]; // Middle strike (index 10 of 21)

    return strikes.map((strike, i) => {
      const distanceFromATM = i - 10; // Negative = below ATM, Positive = above ATM

      // Calls: More valuable when strike < current price (ITM)
      // Puts: More valuable when strike > current price (ITM)
      let callPrice, putPrice;

      if (distanceFromATM < 0) {
        // Below ATM: Calls are ITM (expensive), Puts are OTM (cheap)
        callPrice = Math.max(50, 500 + (distanceFromATM * -30));
        putPrice = Math.max(5, 10 + (distanceFromATM * -2));
      } else if (distanceFromATM > 0) {
        // Above ATM: Calls are OTM (cheap), Puts are ITM (expensive)
        callPrice = Math.max(5, 500 - (distanceFromATM * 30));
        putPrice = Math.max(50, 10 + (distanceFromATM * 30));
      } else {
        // At ATM: Both have similar extrinsic value
        callPrice = 250;
        putPrice = 250;
      }

      const isATM = i === 10;

      return {
        strike,
        isATM,
        callVolume: Math.floor(Math.random() * 500) + 50,
        callChange: (Math.random() * 150 - 75).toFixed(2),
        callLast: (callPrice + Math.random() * 20 - 10).toFixed(2),
        callAsk: (callPrice + Math.random() * 5).toFixed(2),
        callBid: (callPrice - Math.random() * 5).toFixed(2),
        putBid: (putPrice - Math.random() * 5).toFixed(2),
        putAsk: (putPrice + Math.random() * 5).toFixed(2),
        putLast: (putPrice + Math.random() * 20 - 10).toFixed(2),
        putChange: (Math.random() * 800 - 100).toFixed(2),
        putVolume: Math.floor(Math.random() * 500) + 50,
      };
    });
  }, [calculateStrikePrices]);

  // Load data only when component mounts
  useEffect(() => {
    setOptionsData(generateOptionsData(selectedExpiry, symbol, currentPrice));
    setLoadedSymbol(symbol);
    setLoadedPrice(currentPrice);
  }, []); // Empty dependency - only runs once on mount

  // Watch for symbol changes ONLY (not price changes)
  useEffect(() => {
    if (symbol && symbol !== loadedSymbol) {
      setOptionsData(generateOptionsData(selectedExpiry, symbol, currentPrice));
      setLoadedSymbol(symbol);
      setLoadedPrice(currentPrice);
      setDataKey(prev => prev + 1); // Increment key to force re-render
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol]); // ONLY watch symbol changes, NOT currentPrice

  // Handle expiry date change - regenerate data with current symbol and price
  const handleExpiryChange = (newExpiry) => {
    setSelectedExpiry(newExpiry);
    setOptionsData(generateOptionsData(newExpiry, symbol, currentPrice));
    setLoadedPrice(currentPrice);
    setDataKey(prev => prev + 1); // Increment key to force re-render
  };

  return (
    <div className="options-chain" key={dataKey}>
      <div className="options-header-compact">
        <div className="options-title-section">
          <h2 className="options-title">Options Chain - {symbol}</h2>
          <div className="options-subtitle">
            {currentPrice && (
              <span className="current-price-display">
                Current Price: <strong>${currentPrice.toFixed(2)}</strong>
              </span>
            )}
            <span className="data-timestamp">
              Data loaded: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>
        <div className="expiry-selector-compact">
          <label>Expiry Date:</label>
          <select
            value={selectedExpiry}
            onChange={(e) => handleExpiryChange(e.target.value)}
            className="expiry-dropdown-compact"
          >
            {expiryDates.map(date => (
              <option key={date} value={date}>
                {formatDateForDisplay(date)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="options-table-container">
        <table className="options-table">
          <thead>
            <tr>
              <th colSpan="5" className="calls-header">Calls</th>
              <th className="strike-header">Strike</th>
              <th colSpan="5" className="puts-header">Puts</th>
            </tr>
            <tr className="column-headers">
              <th>Volume</th>
              <th>% Change</th>
              <th>Last</th>
              <th>Ask</th>
              <th>Bid</th>
              <th className="strike-column">Price</th>
              <th>Bid</th>
              <th>Ask</th>
              <th>Last</th>
              <th>% Change</th>
              <th>Volume</th>
            </tr>
          </thead>
          <tbody>
            {optionsData.length > 0 ? (
              optionsData.map((option, index) => (
                <tr
                  key={`${selectedExpiry}-${index}`}
                  className={`option-row ${option.isATM ? 'atm-row' : ''}`}
                >
                  <td className="call-volume">{option.callVolume}</td>
                  <td className={`call-change ${parseFloat(option.callChange) >= 0 ? 'positive' : 'negative'}`}>
                    {parseFloat(option.callChange) >= 0 ? '+' : ''}{option.callChange}%
                  </td>
                  <td className="call-last">{option.callLast}</td>
                  <td className="call-ask">{option.callAsk}</td>
                  <td className="call-bid">{option.callBid}</td>
                  <td className="strike-price">
                    {option.strike.toLocaleString()}
                    {option.isATM && <span className="atm-badge">ATM</span>}
                  </td>
                  <td className="put-bid">{option.putBid}</td>
                  <td className="put-ask">{option.putAsk}</td>
                  <td className="put-last">{option.putLast}</td>
                  <td className={`put-change ${parseFloat(option.putChange) >= 0 ? 'positive' : 'negative'}`}>
                    {parseFloat(option.putChange) >= 0 ? '+' : ''}{option.putChange}%
                  </td>
                  <td className="put-volume">{option.putVolume}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="11" className="loading-message">Loading options data...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OptionsChain;

