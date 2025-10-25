import axios from 'axios';

/**
 * RapidAPI Yahoo Finance Integration
 * Provides real-time stock data and news for global markets
 */

const RAPIDAPI_HOST = 'yahoo-finance166.p.rapidapi.com';
const RAPIDAPI_KEY = process.env.REACT_APP_RAPIDAPI_KEY || '9526e165eemsh9589439c5afd773p1b0299jsn898ac82c608c';
const BASE_URL = 'https://yahoo-finance166.p.rapidapi.com/api';

const rapidApiHeaders = {
  'x-rapidapi-host': RAPIDAPI_HOST,
  'x-rapidapi-key': RAPIDAPI_KEY,
};

/**
 * Fetch real-time stock quote from RapidAPI Yahoo Finance
 */
export const fetchRapidApiQuote = async (symbol) => {
  try {
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    
    const response = await axios.get(`${BASE_URL}/stock/get-detail`, {
      params: {
        symbol: formattedSymbol,
        region: 'IN',
      },
      headers: rapidApiHeaders,
    });

    const data = response.data;
    const price = data.price;
    const summaryDetail = data.summaryDetail;
    
    console.log('🔴 RapidAPI Raw Response:', {
      currentPrice: price?.regularMarketPrice?.raw,
      previousClose: price?.regularMarketPreviousClose?.raw,
      symbol: formattedSymbol,
    });
    
    const result = {
      symbol: formattedSymbol,
      name: data.quoteType?.longName || data.quoteType?.shortName || formattedSymbol,
      exchange: data.quoteType?.exchange || 'NSE',
      currency: price?.currency || 'INR',
      currentPrice: parseFloat(price?.regularMarketPrice?.raw || price?.regularMarketPrice?.fmt || 0),
      previousClose: parseFloat(price?.regularMarketPreviousClose?.raw || price?.regularMarketPreviousClose?.fmt || 0),
      open: parseFloat(price?.regularMarketOpen?.raw || price?.regularMarketOpen?.fmt || 0),
      high: parseFloat(price?.regularMarketDayHigh?.raw || price?.regularMarketDayHigh?.fmt || 0),
      low: parseFloat(price?.regularMarketDayLow?.raw || price?.regularMarketDayLow?.fmt || 0),
      volume: parseInt(price?.regularMarketVolume?.raw || price?.regularMarketVolume?.fmt || 0),
      change: parseFloat(price?.regularMarketChange?.raw || price?.regularMarketChange?.fmt || 0),
      changePercent: parseFloat(price?.regularMarketChangePercent?.raw || price?.regularMarketChangePercent?.fmt || 0),
      marketCap: parseInt(summaryDetail?.marketCap?.raw || 0),
      fiftyTwoWeekHigh: parseFloat(summaryDetail?.fiftyTwoWeekHigh?.raw || 0),
      fiftyTwoWeekLow: parseFloat(summaryDetail?.fiftyTwoWeekLow?.raw || 0),
      marketState: price?.marketState || 'CLOSED',
      timestamp: new Date().toISOString(),
      dataSource: 'RapidAPI Yahoo Finance',
    };
    
    console.log('✅ RapidAPI Processed Data:', {
      currentPrice: result.currentPrice,
      previousClose: result.previousClose,
      change: result.change,
    });
    
    return result;
  } catch (error) {
    console.error('RapidAPI Quote error:', error);
    throw error;
  }
};

/**
 * Fetch stock news from RapidAPI
 */
export const fetchStockNews = async (symbols, region = 'IN', snippetCount = 10) => {
  try {
    // Format symbols for API (remove .NS/.BO suffix)
    const formattedSymbols = Array.isArray(symbols)
      ? symbols.map(s => s.replace('.NS', '').replace('.BO', '')).join(',')
      : symbols.replace('.NS', '').replace('.BO', '');

    const response = await axios.get(`${BASE_URL}/news/list-by-symbol`, {
      params: {
        s: formattedSymbols,
        region: region,
        snippetCount: snippetCount,
      },
      headers: rapidApiHeaders,
    });

    const news = response.data.body || [];
    
    return news.map(item => ({
      id: item.id,
      title: item.title,
      summary: item.summary,
      publisher: item.publisher,
      link: item.link,
      thumbnail: item.thumbnail?.resolutions?.[0]?.url || null,
      publishedAt: new Date(item.published_at * 1000).toISOString(),
      type: item.type,
      relatedTickers: item.related_tickers || [],
    }));
  } catch (error) {
    console.error('RapidAPI News error:', error);
    return [];
  }
};

/**
 * Fetch historical chart data
 */
export const fetchRapidApiChart = async (symbol, range = '1mo', interval = '1d') => {
  try {
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    
    const response = await axios.get(`${BASE_URL}/stock/get-chart`, {
      params: {
        symbol: formattedSymbol,
        region: 'IN',
        range: range,
        interval: interval,
      },
      headers: rapidApiHeaders,
    });

    const chart = response.data.chart.result[0];
    const timestamps = chart.timestamp;
    const quotes = chart.indicators.quote[0];
    
    const historicalData = timestamps.map((timestamp, index) => ({
      date: new Date(timestamp * 1000).toLocaleDateString('en-IN'),
      timestamp: timestamp * 1000,
      open: quotes.open[index]?.toFixed(2) || null,
      high: quotes.high[index]?.toFixed(2) || null,
      low: quotes.low[index]?.toFixed(2) || null,
      close: quotes.close[index]?.toFixed(2) || null,
      volume: quotes.volume[index] || null,
    })).filter(item => item.close !== null);

    return historicalData;
  } catch (error) {
    console.error('RapidAPI Chart error:', error);
    throw error;
  }
};

/**
 * Search stocks by query
 */
export const searchRapidApiStocks = async (query, region = 'IN') => {
  try {
    const response = await axios.get(`${BASE_URL}/auto-complete`, {
      params: {
        q: query,
        region: region,
      },
      headers: rapidApiHeaders,
    });

    const quotes = response.data.quotes || [];
    
    return quotes
      .filter(quote => quote.isYahooFinance)
      .map(quote => ({
        symbol: quote.symbol,
        name: quote.longname || quote.shortname,
        exchange: quote.exchDisp,
        type: quote.quoteType,
        score: quote.score,
      }))
      .slice(0, 10);
  } catch (error) {
    console.error('RapidAPI Search error:', error);
    return [];
  }
};

/**
 * Get market summary
 */
export const fetchMarketSummary = async (region = 'IN') => {
  try {
    const response = await axios.get(`${BASE_URL}/market/get-summary`, {
      params: {
        region: region,
      },
      headers: rapidApiHeaders,
    });

    return response.data.marketSummaryResponse?.result || [];
  } catch (error) {
    console.error('RapidAPI Market Summary error:', error);
    return [];
  }
};

/**
 * Get trending stocks
 */
export const fetchTrendingStocks = async (region = 'IN') => {
  try {
    const response = await axios.get(`${BASE_URL}/market/get-trending-tickers`, {
      params: {
        region: region,
      },
      headers: rapidApiHeaders,
    });

    const quotes = response.data.finance?.result?.[0]?.quotes || [];
    
    return quotes.map(quote => ({
      symbol: quote.symbol,
      name: quote.longName || quote.shortName,
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange,
      changePercent: quote.regularMarketChangePercent,
    }));
  } catch (error) {
    console.error('RapidAPI Trending error:', error);
    return [];
  }
};

/**
 * Get company profile/info
 */
export const fetchCompanyProfile = async (symbol) => {
  try {
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    
    const response = await axios.get(`${BASE_URL}/stock/get-profile`, {
      params: {
        symbol: formattedSymbol,
        region: 'IN',
      },
      headers: rapidApiHeaders,
    });

    const profile = response.data.assetProfile;
    
    return {
      address: profile.address1,
      city: profile.city,
      state: profile.state,
      country: profile.country,
      phone: profile.phone,
      website: profile.website,
      industry: profile.industry,
      sector: profile.sector,
      description: profile.longBusinessSummary,
      employees: profile.fullTimeEmployees,
    };
  } catch (error) {
    console.error('RapidAPI Profile error:', error);
    return null;
  }
};

export default {
  fetchRapidApiQuote,
  fetchStockNews,
  fetchRapidApiChart,
  searchRapidApiStocks,
  fetchMarketSummary,
  fetchTrendingStocks,
  fetchCompanyProfile,
};
