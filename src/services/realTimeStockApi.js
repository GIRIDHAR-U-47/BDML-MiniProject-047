import axios from 'axios';

/**
 * Real-time Stock Market Data API Integration
 * Supports multiple data sources for Indian markets (NSE/BSE)
 */

// API Configuration
const API_SOURCES = {
  YAHOO_FINANCE: 'https://query1.finance.yahoo.com/v8/finance/chart/',
  TWELVE_DATA: 'https://api.twelvedata.com',
  ALPHA_VANTAGE: 'https://www.alphavantage.co/query',
  FINNHUB: 'https://finnhub.io/api/v1',
  NSE_INDIA: 'https://www.nseindia.com/api',
};

// API Keys from environment variables
const API_KEYS = {
  TWELVE_DATA: process.env.REACT_APP_TWELVE_DATA_KEY,
  ALPHA_VANTAGE: process.env.REACT_APP_ALPHA_VANTAGE_KEY,
  FINNHUB: process.env.REACT_APP_FINNHUB_KEY,
};

/**
 * Fetch real-time stock quote from Yahoo Finance (Free, No API Key)
 */
export const fetchYahooFinanceRealTime = async (symbol) => {
  try {
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    const url = `${API_SOURCES.YAHOO_FINANCE}${formattedSymbol}?interval=1m&range=1d`;
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    const result = response.data.chart.result[0];
    const meta = result.meta;
    const quotes = result.indicators.quote[0];
    const timestamps = result.timestamp;

    // Get latest data point
    const latestIndex = timestamps.length - 1;
    
    return {
      symbol: formattedSymbol,
      name: meta.longName || meta.shortName,
      exchange: meta.exchangeName,
      currency: meta.currency,
      currentPrice: meta.regularMarketPrice,
      previousClose: meta.chartPreviousClose,
      open: quotes.open[latestIndex],
      high: meta.regularMarketDayHigh,
      low: meta.regularMarketDayLow,
      volume: meta.regularMarketVolume,
      change: meta.regularMarketPrice - meta.chartPreviousClose,
      changePercent: ((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose * 100),
      timestamp: new Date().toISOString(),
      marketState: meta.marketState, // PRE, REGULAR, POST, CLOSED
    };
  } catch (error) {
    console.error('Yahoo Finance API error:', error);
    throw error;
  }
};

/**
 * Fetch real-time data from Twelve Data API (Requires API Key)
 * Free tier: 800 requests/day
 * Sign up: https://twelvedata.com/
 */
export const fetchTwelveDataRealTime = async (symbol) => {
  if (!API_KEYS.TWELVE_DATA) {
    throw new Error('Twelve Data API key not configured');
  }

  try {
    const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '');
    const url = `${API_SOURCES.TWELVE_DATA}/quote`;
    
    const response = await axios.get(url, {
      params: {
        symbol: cleanSymbol,
        apikey: API_KEYS.TWELVE_DATA,
        exchange: 'NSE',
      },
    });

    const data = response.data;
    
    return {
      symbol: `${cleanSymbol}.NS`,
      name: data.name,
      exchange: 'NSE',
      currency: 'INR',
      currentPrice: parseFloat(data.close),
      previousClose: parseFloat(data.previous_close),
      open: parseFloat(data.open),
      high: parseFloat(data.high),
      low: parseFloat(data.low),
      volume: parseInt(data.volume),
      change: parseFloat(data.change),
      changePercent: parseFloat(data.percent_change),
      timestamp: data.datetime,
      marketState: data.is_market_open ? 'REGULAR' : 'CLOSED',
    };
  } catch (error) {
    console.error('Twelve Data API error:', error);
    throw error;
  }
};

/**
 * Fetch real-time data from Alpha Vantage (Requires API Key)
 * Free tier: 25 requests/day
 * Sign up: https://www.alphavantage.co/support/#api-key
 */
export const fetchAlphaVantageRealTime = async (symbol) => {
  if (!API_KEYS.ALPHA_VANTAGE) {
    throw new Error('Alpha Vantage API key not configured');
  }

  try {
    const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '');
    const url = API_SOURCES.ALPHA_VANTAGE;
    
    const response = await axios.get(url, {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: `${cleanSymbol}.BSE`, // Use BSE for Alpha Vantage
        apikey: API_KEYS.ALPHA_VANTAGE,
      },
    });

    const quote = response.data['Global Quote'];
    
    return {
      symbol: `${cleanSymbol}.NS`,
      name: cleanSymbol,
      exchange: 'NSE',
      currency: 'INR',
      currentPrice: parseFloat(quote['05. price']),
      previousClose: parseFloat(quote['08. previous close']),
      open: parseFloat(quote['02. open']),
      high: parseFloat(quote['03. high']),
      low: parseFloat(quote['04. low']),
      volume: parseInt(quote['06. volume']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      timestamp: quote['07. latest trading day'],
      marketState: 'REGULAR',
    };
  } catch (error) {
    console.error('Alpha Vantage API error:', error);
    throw error;
  }
};

/**
 * Fetch real-time data from Finnhub (Requires API Key)
 * Free tier: 60 requests/minute
 * Sign up: https://finnhub.io/register
 */
export const fetchFinnhubRealTime = async (symbol) => {
  if (!API_KEYS.FINNHUB) {
    throw new Error('Finnhub API key not configured');
  }

  try {
    const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '');
    const url = `${API_SOURCES.FINNHUB}/quote`;
    
    const response = await axios.get(url, {
      params: {
        symbol: `${cleanSymbol}.NS`,
        token: API_KEYS.FINNHUB,
      },
    });

    const data = response.data;
    
    return {
      symbol: `${cleanSymbol}.NS`,
      name: cleanSymbol,
      exchange: 'NSE',
      currency: 'INR',
      currentPrice: data.c, // Current price
      previousClose: data.pc, // Previous close
      open: data.o, // Open
      high: data.h, // High
      low: data.l, // Low
      change: data.d, // Change
      changePercent: data.dp, // Change percent
      timestamp: new Date(data.t * 1000).toISOString(),
      marketState: 'REGULAR',
    };
  } catch (error) {
    console.error('Finnhub API error:', error);
    throw error;
  }
};

/**
 * Fetch real-time data from NSE India (Free, No API Key, but requires headers)
 */
export const fetchNSEIndiaRealTime = async (symbol) => {
  try {
    const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '');
    
    // NSE requires specific headers to prevent blocking
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept': 'application/json',
      'Accept-Language': 'en-US,en;q=0.9',
      'Referer': 'https://www.nseindia.com/',
    };

    // First, get cookies by visiting the main page
    await axios.get('https://www.nseindia.com', { headers });

    // Then fetch the quote
    const url = `${API_SOURCES.NSE_INDIA}/quote-equity?symbol=${cleanSymbol}`;
    const response = await axios.get(url, { headers });

    const data = response.data;
    const priceInfo = data.priceInfo;
    
    return {
      symbol: `${cleanSymbol}.NS`,
      name: data.info.companyName,
      exchange: 'NSE',
      currency: 'INR',
      currentPrice: priceInfo.lastPrice,
      previousClose: priceInfo.previousClose,
      open: priceInfo.open,
      high: priceInfo.intraDayHighLow.max,
      low: priceInfo.intraDayHighLow.min,
      volume: data.preOpenMarket?.totalTradedVolume || 0,
      change: priceInfo.change,
      changePercent: priceInfo.pChange,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
    };
  } catch (error) {
    console.error('NSE India API error:', error);
    throw error;
  }
};

/**
 * Smart fetch - tries multiple sources with fallback
 */
export const fetchRealTimeStockData = async (symbol) => {
  const sources = [
    { name: 'Yahoo Finance', fn: fetchYahooFinanceRealTime },
    { name: 'NSE India', fn: fetchNSEIndiaRealTime },
  ];

  // Add API key sources if configured
  if (API_KEYS.TWELVE_DATA) {
    sources.push({ name: 'Twelve Data', fn: fetchTwelveDataRealTime });
  }
  if (API_KEYS.FINNHUB) {
    sources.push({ name: 'Finnhub', fn: fetchFinnhubRealTime });
  }
  if (API_KEYS.ALPHA_VANTAGE) {
    sources.push({ name: 'Alpha Vantage', fn: fetchAlphaVantageRealTime });
  }

  // Try each source until one succeeds
  for (const source of sources) {
    try {
      console.log(`Trying ${source.name}...`);
      const data = await source.fn(symbol);
      console.log(`✓ ${source.name} succeeded`);
      return {
        ...data,
        dataSource: source.name,
      };
    } catch (error) {
      console.warn(`✗ ${source.name} failed:`, error.message);
      continue;
    }
  }

  throw new Error('All data sources failed. Please check your internet connection.');
};

/**
 * WebSocket connection for real-time updates (Finnhub)
 */
export class RealTimeStockStream {
  constructor(apiKey) {
    this.apiKey = apiKey || API_KEYS.FINNHUB;
    this.ws = null;
    this.subscribers = new Map();
  }

  connect() {
    if (!this.apiKey) {
      throw new Error('Finnhub API key required for WebSocket');
    }

    this.ws = new WebSocket(`wss://ws.finnhub.io?token=${this.apiKey}`);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
    };

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'trade') {
        data.data.forEach((trade) => {
          const callback = this.subscribers.get(trade.s);
          if (callback) {
            callback({
              symbol: trade.s,
              price: trade.p,
              volume: trade.v,
              timestamp: trade.t,
            });
          }
        });
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
    };
  }

  subscribe(symbol, callback) {
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    this.subscribers.set(formattedSymbol, callback);
    
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'subscribe',
        symbol: formattedSymbol,
      }));
    }
  }

  unsubscribe(symbol) {
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    this.subscribers.delete(formattedSymbol);
    
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'unsubscribe',
        symbol: formattedSymbol,
      }));
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscribers.clear();
  }
}

export default {
  fetchRealTimeStockData,
  fetchYahooFinanceRealTime,
  fetchTwelveDataRealTime,
  fetchAlphaVantageRealTime,
  fetchFinnhubRealTime,
  fetchNSEIndiaRealTime,
  RealTimeStockStream,
};
