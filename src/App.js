import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PredictionCard from './components/PredictionCard';
import StockChart from './components/StockChart';
import StockNews from './components/StockNews';
import { fetchStockData } from './services/stockApi';
import { Loader2 } from 'lucide-react';

function App() {
  const [selectedStock, setSelectedStock] = useState(null);
  const [stockData, setStockData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedStock) {
      loadStockData(selectedStock.symbol);
    }
  }, [selectedStock]);

  const loadStockData = async (symbol) => {
    setIsLoading(true);
    setError(null);
    setPrediction(null);

    try {
      console.log('🔄 Loading stock data for:', symbol);
      const data = await fetchStockData(symbol);
      console.log('✅ Stock data loaded:', {
        symbol: data.symbol,
        currentPrice: data.currentPrice,
        dataSource: data.dataSource,
      });
      setStockData(data);
    } catch (err) {
      const errorMessage = err.message || 'Failed to load stock data. Please try again.';
      setError(errorMessage);
      console.error('❌ Error loading stock data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStockSelect = (stock) => {
    setSelectedStock(stock);
    // Scroll to prediction section
    setTimeout(() => {
      const element = document.getElementById('prediction-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handlePredictionComplete = (predictionResult) => {
    setPrediction(predictionResult);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onStockSelect={handleStockSelect} />
      
      {/* Hero Section */}
      {!selectedStock && <Hero />}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
              <p className="text-gray-600">Loading stock data...</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-red-50 border border-red-200 rounded-lg p-6"
            >
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-3 flex-1">
                  <h3 className="text-sm font-medium text-red-800 mb-2">
                    Unable to fetch stock data
                  </h3>
                  <p className="text-sm text-red-700 mb-3">{error}</p>
                  <div className="text-xs text-red-600 mb-4">
                    <p className="mb-1">This could be due to:</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>Invalid stock symbol or not listed on NSE/BSE</li>
                      <li>Internet connection issues</li>
                      <li>Market data not available</li>
                      <li>API rate limits reached</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => selectedStock && loadStockData(selectedStock.symbol)}
                    className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </motion.div>
          ) : stockData ? (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Stock Info Header */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <h1 className="text-3xl font-bold text-gray-900">
                        {stockData.symbol.replace('.NS', '').replace('.BO', '')}
                      </h1>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                        {stockData.exchange}
                      </span>
                    </div>
                    <p className="text-lg text-gray-600">{stockData.name}</p>
                  </div>
                  <div className="mt-4 md:mt-0 text-left md:text-right">
                    <div className="text-4xl font-bold text-gray-900 mb-1">
                      ₹{stockData.currentPrice}
                    </div>
                    <div className={`text-lg font-semibold ${
                      parseFloat(stockData.change) >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {parseFloat(stockData.change) >= 0 ? '+' : ''}
                      {stockData.change} ({stockData.changePercent}%)
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(stockData.lastUpdated).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Chart Section */}
              <div id="chart">
                <StockChart stockData={stockData} prediction={prediction} />
              </div>

              {/* Prediction Section */}
              <div id="prediction-section">
                <PredictionCard
                  stockData={stockData}
                  onPredictionComplete={handlePredictionComplete}
                />
              </div>

              {/* News Section */}
              <StockNews symbol={stockData.symbol} />

              {/* Company Info Section */}
              {prediction && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl shadow-lg border border-gray-200 p-6"
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Company Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InfoItem label="Company Name" value={stockData.name} />
                    <InfoItem label="Stock Symbol" value={stockData.symbol} />
                    <InfoItem label="Exchange" value={stockData.exchange} />
                    <InfoItem label="Currency" value={stockData.currency} />
                    <InfoItem label="Current Price" value={`₹${stockData.currentPrice}`} />
                    <InfoItem label="Previous Close" value={`₹${stockData.previousClose}`} />
                    <InfoItem 
                      label="Predicted Price" 
                      value={`₹${prediction.predictedPrice}`}
                      highlight
                    />
                    <InfoItem 
                      label="Prediction Date" 
                      value={prediction.predictionDate}
                      highlight
                    />
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}

const InfoItem = ({ label, value, highlight }) => (
  <div className={`p-4 rounded-lg ${highlight ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}>
    <p className="text-sm text-gray-600 mb-1">{label}</p>
    <p className={`text-lg font-semibold ${highlight ? 'text-blue-700' : 'text-gray-900'}`}>
      {value}
    </p>
  </div>
);

export default App;
