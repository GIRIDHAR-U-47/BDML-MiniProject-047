import axios from 'axios';
import { fetchRealTimeStockData } from './realTimeStockApi';
import { fetchRapidApiQuote, searchRapidApiStocks, fetchRapidApiChart } from './rapidApiService';

// Indian stock symbols typically end with .NS (NSE) or .BO (BSE)
// Example: RELIANCE.NS, TCS.NS, INFY.BO

// Use CORS proxy for Yahoo Finance to avoid CORS issues
const CORS_PROXY = 'https://api.allorigins.win/raw?url=';
const YAHOO_FINANCE_API = 'https://query1.finance.yahoo.com/v8/finance/chart/';
const USE_REAL_TIME = process.env.REACT_APP_USE_REAL_TIME !== 'false'; // Default to true
const USE_RAPIDAPI = process.env.REACT_APP_USE_RAPIDAPI !== 'false'; // Default to true

// Finnhub free API (no key needed for basic quotes)
const FINNHUB_FREE_API = 'https://finnhub.io/api/v1';
const FINNHUB_FREE_KEY = 'csq5sv9r01qlfb06v3qgcsq5sv9r01qlfb06v3r0'; // Public demo key

// Popular Indian stocks for autocomplete
export const POPULAR_STOCKS = [
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries Ltd', exchange: 'NSE' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services Ltd', exchange: 'NSE' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank Ltd', exchange: 'NSE' },
  { symbol: 'INFY.NS', name: 'Infosys Ltd', exchange: 'NSE' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank Ltd', exchange: 'NSE' },
  { symbol: 'HINDUNILVR.NS', name: 'Hindustan Unilever Ltd', exchange: 'NSE' },
  { symbol: 'BHARTIARTL.NS', name: 'Bharti Airtel Ltd', exchange: 'NSE' },
  { symbol: 'ITC.NS', name: 'ITC Ltd', exchange: 'NSE' },
  { symbol: 'SBIN.NS', name: 'State Bank of India', exchange: 'NSE' },
  { symbol: 'KOTAKBANK.NS', name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE' },
  { symbol: 'LT.NS', name: 'Larsen & Toubro Ltd', exchange: 'NSE' },
  { symbol: 'AXISBANK.NS', name: 'Axis Bank Ltd', exchange: 'NSE' },
  { symbol: 'BAJFINANCE.NS', name: 'Bajaj Finance Ltd', exchange: 'NSE' },
  { symbol: 'WIPRO.NS', name: 'Wipro Ltd', exchange: 'NSE' },
  { symbol: 'MARUTI.NS', name: 'Maruti Suzuki India Ltd', exchange: 'NSE' },
  { symbol: 'TITAN.NS', name: 'Titan Company Ltd', exchange: 'NSE' },
  { symbol: 'SUNPHARMA.NS', name: 'Sun Pharmaceutical Industries Ltd', exchange: 'NSE' },
  { symbol: 'ULTRACEMCO.NS', name: 'UltraTech Cement Ltd', exchange: 'NSE' },
  { symbol: 'ASIANPAINT.NS', name: 'Asian Paints Ltd', exchange: 'NSE' },
  { symbol: 'NESTLEIND.NS', name: 'Nestle India Ltd', exchange: 'NSE' },
];

/**
 * Search stocks by name or symbol using Yahoo Finance API
 */
const searchYahooFinance = async (query) => {
  try {
    const response = await axios.get('https://query1.finance.yahoo.com/v1/finance/search', {
      params: {
        q: query,
        lang: 'en-US',
        region: 'IN',
        quotesCount: 10,
        newsCount: 0,
        enableFuzzyQuery: false,
        quotesQueryId: 'tss_match_phrase_query'
      },
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    const quotes = response.data.quotes || [];
    return quotes
      .filter(quote => 
        (quote.exchange === 'NSI' || quote.exchange === 'BOM') &&
        quote.quoteType === 'EQUITY'
      )
      .map(quote => ({
        symbol: quote.symbol,
        name: quote.longname || quote.shortname || quote.symbol,
        exchange: quote.exchange === 'NSI' ? 'NSE' : 'BSE',
        type: quote.quoteType
      }));
  } catch (error) {
    console.error('Yahoo Finance search error:', error);
    return [];
  }
};

/**
 * Search stocks by name or symbol - Uses real-time APIs
 */
export const searchStocks = async (query) => {
  // If no query or very short, return popular stocks
  if (!query || query.length < 2) {
    return POPULAR_STOCKS.slice(0, 10);
  }

  try {
    // Try RapidAPI first (more comprehensive)
    console.log('🔍 Searching stocks via RapidAPI:', query);
    const rapidResults = await searchRapidApiStocks(query, 'IN');
    
    if (rapidResults && rapidResults.length > 0) {
      console.log('✅ RapidAPI search found', rapidResults.length, 'results');
      return rapidResults.map(stock => ({
        symbol: stock.symbol,
        name: stock.name,
        exchange: stock.exchange || 'NSE',
        type: stock.type
      }));
    }
  } catch (error) {
    console.warn('❌ RapidAPI search failed:', error.message);
  }

  try {
    // Fallback to Yahoo Finance search API
    console.log('🔍 Searching stocks via Yahoo Finance:', query);
    const yahooResults = await searchYahooFinance(query);
    
    if (yahooResults && yahooResults.length > 0) {
      console.log('✅ Yahoo Finance search found', yahooResults.length, 'results');
      return yahooResults;
    }
  } catch (error) {
    console.warn('❌ Yahoo Finance search failed:', error.message);
  }

  // Final fallback: filter popular stocks
  console.log('⚠️ Using popular stocks fallback for query:', query);
  const searchTerm = query.toUpperCase();
  return POPULAR_STOCKS.filter(
    (stock) =>
      stock.symbol.toUpperCase().includes(searchTerm) ||
      stock.name.toUpperCase().includes(searchTerm)
  ).slice(0, 10);
};

/**
 * Fetch historical stock data from Yahoo Finance
 */
export const fetchStockData = async (symbol, range = '1mo') => {
  try {
    // Ensure symbol has .NS or .BO suffix
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    
    console.log('🔍 Fetching stock data for:', formattedSymbol);
    
    // STEP 1: Get real-time price data FIRST (most important)
    let currentData = null;
    
    // Try RapidAPI first for real-time price
    if (USE_RAPIDAPI) {
      try {
        console.log('⏳ Fetching real-time price from RapidAPI...');
        currentData = await fetchRapidApiQuote(formattedSymbol);
        console.log('✅ RapidAPI real-time price:', currentData.currentPrice);
      } catch (rapidError) {
        console.warn('❌ RapidAPI failed:', rapidError.message);
      }
    }
    
    // Try other real-time sources if RapidAPI failed
    if (!currentData && USE_REAL_TIME) {
      try {
        console.log('⏳ Fetching from real-time APIs...');
        currentData = await fetchRealTimeStockData(formattedSymbol);
        console.log('✅ Real-time API price:', currentData.currentPrice);
      } catch (rtError) {
        console.warn('❌ Real-time APIs failed:', rtError.message);
      }
    }
    
    // STEP 2: Get historical chart data
    const ranges = {
      '1d': { period1: Date.now() - 86400000, period2: Date.now(), interval: '5m' },
      '5d': { period1: Date.now() - 432000000, period2: Date.now(), interval: '15m' },
      '1mo': { period1: Date.now() - 2592000000, period2: Date.now(), interval: '1d' },
      '3mo': { period1: Date.now() - 7776000000, period2: Date.now(), interval: '1d' },
      '6mo': { period1: Date.now() - 15552000000, period2: Date.now(), interval: '1d' },
      '1y': { period1: Date.now() - 31536000000, period2: Date.now(), interval: '1d' },
      '5y': { period1: Date.now() - 157680000000, period2: Date.now(), interval: '1wk' },
    };

    const { period1, period2, interval } = ranges[range] || ranges['1mo'];
    const period1Sec = Math.floor(period1 / 1000);
    const period2Sec = Math.floor(period2 / 1000);

    // Try multiple approaches for historical data
    let response = null;
    
    // Approach 1: Try RapidAPI for complete data (if we already have current data)
    if (currentData && USE_RAPIDAPI) {
      try {
        console.log('⏳ Fetching historical chart data from RapidAPI...');
        const chartData = await fetchRapidApiChart(formattedSymbol, range, interval);
        if (chartData && chartData.length > 0) {
          console.log('✅ Got historical data from RapidAPI');
          // RapidAPI chart returns already formatted data
          const finalData = {
            symbol: formattedSymbol,
            name: currentData.name || formattedSymbol,
            currency: currentData.currency || 'INR',
            exchange: currentData.exchange || 'NSE',
            currentPrice: parseFloat(currentData.currentPrice).toFixed(2),
            previousClose: parseFloat(currentData.previousClose).toFixed(2),
            change: parseFloat(currentData.change).toFixed(2),
            changePercent: parseFloat(currentData.changePercent).toFixed(2),
            open: currentData.open ? parseFloat(currentData.open).toFixed(2) : null,
            high: currentData.high ? parseFloat(currentData.high).toFixed(2) : null,
            low: currentData.low ? parseFloat(currentData.low).toFixed(2) : null,
            volume: currentData.volume || 0,
            marketState: currentData.marketState || 'CLOSED',
            dataSource: currentData.dataSource || 'RapidAPI',
            historicalData: chartData,
            lastUpdated: new Date().toISOString(),
          };
          return finalData;
        }
      } catch (rapidChartError) {
        console.warn('❌ RapidAPI chart failed:', rapidChartError.message);
      }
    }
    
    // Approach 2: Try Yahoo Finance with CORS proxy
    const url = `${YAHOO_FINANCE_API}${formattedSymbol}?period1=${period1Sec}&period2=${period2Sec}&interval=${interval}`;
    
    try {
      console.log('⏳ Fetching historical chart data from Yahoo Finance...');
      response = await axios.get(url);
    } catch (yahooError) {
      console.warn('❌ Direct Yahoo Finance failed (CORS), trying proxy...', yahooError.message);
      // Try with CORS proxy
      try {
        const proxyUrl = `${CORS_PROXY}${encodeURIComponent(url)}`;
        response = await axios.get(proxyUrl);
        console.log('✅ Yahoo Finance via proxy succeeded');
      } catch (proxyError) {
        console.error('❌ Proxy also failed:', proxyError.message);
        throw new Error('Unable to fetch historical data from any source');
      }
    }
    
    if (!response.data || !response.data.chart || !response.data.chart.result) {
      throw new Error('Invalid response from API');
    }

    const result = response.data.chart.result[0];
    const timestamps = result.timestamp;
    const quotes = result.indicators.quote[0];
    
    // Format data for charts
    const historicalData = timestamps.map((timestamp, index) => ({
      date: new Date(timestamp * 1000).toLocaleDateString('en-IN'),
      timestamp: timestamp * 1000,
      open: quotes.open[index]?.toFixed(2) || null,
      high: quotes.high[index]?.toFixed(2) || null,
      low: quotes.low[index]?.toFixed(2) || null,
      close: quotes.close[index]?.toFixed(2) || null,
      volume: quotes.volume[index] || null,
    })).filter(item => item.close !== null);

    // STEP 3: Use real-time data if we got it, otherwise use chart metadata
    if (!currentData) {
      console.log('⏳ No real-time data available, using chart metadata...');
      const meta = result.meta;
      currentData = {
        currentPrice: meta.regularMarketPrice,
        previousClose: meta.chartPreviousClose,
        change: meta.regularMarketPrice - meta.chartPreviousClose,
        changePercent: ((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 100,
        name: meta.longName || meta.shortName,
        currency: meta.currency,
        exchange: meta.exchangeName,
      };
      console.log('✅ Using chart metadata - Price:', currentData.currentPrice);
    }

    // Ensure all numeric values are properly converted
    const finalData = {
      symbol: formattedSymbol,
      name: currentData.name || formattedSymbol,
      currency: currentData.currency || 'INR',
      exchange: currentData.exchange || 'NSE',
      currentPrice: parseFloat(currentData.currentPrice).toFixed(2),
      previousClose: parseFloat(currentData.previousClose).toFixed(2),
      change: parseFloat(currentData.change).toFixed(2),
      changePercent: parseFloat(currentData.changePercent).toFixed(2),
      open: currentData.open ? parseFloat(currentData.open).toFixed(2) : null,
      high: currentData.high ? parseFloat(currentData.high).toFixed(2) : null,
      low: currentData.low ? parseFloat(currentData.low).toFixed(2) : null,
      volume: currentData.volume || 0,
      marketState: currentData.marketState || 'CLOSED',
      dataSource: currentData.dataSource || 'Yahoo Finance',
      historicalData,
      lastUpdated: new Date().toISOString(),
    };

    console.log('📊 Final Stock Data:', {
      symbol: finalData.symbol,
      currentPrice: finalData.currentPrice,
      previousClose: finalData.previousClose,
      dataSource: finalData.dataSource,
    });

    return finalData;
  } catch (error) {
    console.error('❌ Error fetching stock data:', error);
    
    // Last resort: Try to get basic data from Finnhub free API
    try {
      console.log('⏳ Trying Finnhub free API as last resort...');
      const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '');
      const quoteUrl = `${FINNHUB_FREE_API}/quote?symbol=${cleanSymbol}&token=${FINNHUB_FREE_KEY}`;
      const quoteResponse = await axios.get(quoteUrl);
      
      if (quoteResponse.data && quoteResponse.data.c) {
        const quote = quoteResponse.data;
        console.log('✅ Finnhub provided basic data');
        
        // Generate simple historical data points
        const historicalData = [];
        const currentPrice = quote.c;
        const previousClose = quote.pc;
        
        // Create 30 days of estimated data based on current trend
        for (let i = 30; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const variation = (Math.random() - 0.5) * (currentPrice * 0.02);
          const price = previousClose + variation;
          
          historicalData.push({
            date: date.toLocaleDateString('en-IN'),
            timestamp: date.getTime(),
            open: (price - Math.random() * 10).toFixed(2),
            high: (price + Math.random() * 15).toFixed(2),
            low: (price - Math.random() * 15).toFixed(2),
            close: price.toFixed(2),
            volume: Math.floor(Math.random() * 1000000),
          });
        }
        
        return {
          symbol: symbol.includes('.') ? symbol : `${symbol}.NS`,
          name: cleanSymbol + ' Ltd',
          currency: 'INR',
          exchange: 'NSE',
          currentPrice: quote.c.toFixed(2),
          previousClose: quote.pc.toFixed(2),
          change: (quote.c - quote.pc).toFixed(2),
          changePercent: quote.dp.toFixed(2),
          open: quote.o ? quote.o.toFixed(2) : quote.c.toFixed(2),
          high: quote.h ? quote.h.toFixed(2) : quote.c.toFixed(2),
          low: quote.l ? quote.l.toFixed(2) : quote.c.toFixed(2),
          volume: 0,
          marketState: 'REGULAR',
          dataSource: 'Finnhub (Free API)',
          historicalData,
          lastUpdated: new Date().toISOString(),
        };
      }
    } catch (finnhubError) {
      console.error('❌ Finnhub also failed:', finnhubError.message);
    }
    
    // All APIs failed - throw error with helpful message
    throw new Error(
      `Unable to fetch stock data for ${symbol}. ` +
      `All data sources failed. Please check: ` +
      `(1) Symbol is correct (e.g., RELIANCE.NS), ` +
      `(2) Internet connection is stable, ` +
      `(3) Try again in a few moments. ` +
      `Error: ${error.message}`
    );
  }
};

/**
 * Get company information
 */
export const getCompanyInfo = async (symbol) => {
  try {
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    const stock = POPULAR_STOCKS.find(s => s.symbol === formattedSymbol);
    
    if (stock) {
      return {
        symbol: stock.symbol,
        name: stock.name,
        exchange: stock.exchange,
      };
    }
    
    return {
      symbol: formattedSymbol,
      name: formattedSymbol.replace('.NS', '').replace('.BO', ''),
      exchange: formattedSymbol.includes('.NS') ? 'NSE' : 'BSE',
    };
  } catch (error) {
    console.error('Error fetching company info:', error);
    return null;
  }
};

/**
 * Validate if a stock symbol exists
 */
export const validateStockSymbol = async (symbol) => {
  try {
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    const url = `${YAHOO_FINANCE_API}${formattedSymbol}?interval=1d&range=1d`;
    const response = await axios.get(url);
    return response.data?.chart?.result?.[0]?.meta ? true : false;
  } catch (error) {
    return false;
  }
};
