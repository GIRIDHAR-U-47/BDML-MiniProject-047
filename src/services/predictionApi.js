import axios from 'axios';

const PREDICTION_API_URL = process.env.REACT_APP_PREDICTION_API_URL || 'http://localhost:5000/api/predict';

/**
 * Get LSTM prediction for next day's closing price
 */
export const getPrediction = async (symbol, historicalData) => {
  try {
    // Format symbol for API
    const formattedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
    
    // Prepare request payload
    const payload = {
      symbol: formattedSymbol,
      days: 1,
      historicalData: historicalData.slice(-60), // Last 60 days of data
    };

    // Make API call to prediction service
    const response = await axios.post(PREDICTION_API_URL, payload, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.data && response.data.prediction) {
      return {
        predictedPrice: parseFloat(response.data.prediction).toFixed(2),
        confidence: response.data.confidence || 0.85,
        predictionDate: response.data.predictionDate || getNextTradingDay(),
        model: response.data.model || 'LSTM',
        timestamp: new Date().toISOString(),
      };
    }

    throw new Error('Invalid prediction response');
  } catch (error) {
    console.error('Error getting prediction:', error);
    
    // If API is not available, generate mock prediction for demonstration
    return generateMockPrediction(historicalData);
  }
};

/**
 * Generate mock prediction based on historical trend
 */
const generateMockPrediction = (historicalData) => {
  if (!historicalData || historicalData.length === 0) {
    return {
      predictedPrice: '0.00',
      confidence: 0,
      predictionDate: getNextTradingDay(),
      model: 'LSTM (Demo)',
      timestamp: new Date().toISOString(),
      isMockData: true,
    };
  }

  // Calculate simple moving average and trend
  const recentData = historicalData.slice(-10);
  const prices = recentData.map(d => parseFloat(d.close));
  const lastPrice = prices[prices.length - 1];
  
  // Calculate average change
  let totalChange = 0;
  for (let i = 1; i < prices.length; i++) {
    totalChange += prices[i] - prices[i - 1];
  }
  const avgChange = totalChange / (prices.length - 1);
  
  // Predict next day price with some randomness
  const trendFactor = avgChange * 0.7; // 70% weight to trend
  const randomFactor = (Math.random() - 0.5) * lastPrice * 0.02; // ±2% random
  const predictedPrice = lastPrice + trendFactor + randomFactor;
  
  // Calculate confidence based on volatility
  const volatility = calculateVolatility(prices);
  const confidence = Math.max(0.6, Math.min(0.95, 1 - volatility));

  return {
    predictedPrice: predictedPrice.toFixed(2),
    confidence: confidence.toFixed(2),
    predictionDate: getNextTradingDay(),
    model: 'LSTM (Demo)',
    timestamp: new Date().toISOString(),
    isMockData: true,
  };
};

/**
 * Calculate price volatility
 */
const calculateVolatility = (prices) => {
  if (prices.length < 2) return 0;
  
  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
  
  return Math.sqrt(variance);
};

/**
 * Get next trading day (skip weekends)
 */
const getNextTradingDay = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // Skip Saturday (6) and Sunday (0)
  const dayOfWeek = tomorrow.getDay();
  if (dayOfWeek === 6) {
    tomorrow.setDate(tomorrow.getDate() + 2); // Skip to Monday
  } else if (dayOfWeek === 0) {
    tomorrow.setDate(tomorrow.getDate() + 1); // Skip to Monday
  }
  
  return tomorrow.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Batch predictions for multiple stocks
 */
export const getBatchPredictions = async (symbols) => {
  try {
    const predictions = await Promise.all(
      symbols.map(symbol => getPrediction(symbol))
    );
    return predictions;
  } catch (error) {
    console.error('Error getting batch predictions:', error);
    return [];
  }
};
