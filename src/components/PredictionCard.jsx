import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Brain, Calendar, Target, AlertCircle } from 'lucide-react';
import { getPrediction } from '../services/predictionApi';

const PredictionCard = ({ stockData, onPredictionComplete }) => {
  const [isPredicting, setIsPredicting] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState(null);

  const handlePredict = async () => {
    if (!stockData || !stockData.historicalData) {
      setError('Please select a stock first');
      return;
    }

    setIsPredicting(true);
    setError(null);

    try {
      const result = await getPrediction(stockData.symbol, stockData.historicalData);
      setPrediction(result);
      if (onPredictionComplete) {
        onPredictionComplete(result);
      }
    } catch (err) {
      setError('Failed to generate prediction. Please try again.');
      console.error(err);
    } finally {
      setIsPredicting(false);
    }
  };

  const currentPrice = stockData ? parseFloat(stockData.currentPrice) : 0;
  const predictedPrice = prediction ? parseFloat(prediction.predictedPrice) : 0;
  const priceDiff = predictedPrice - currentPrice;
  const percentChange = currentPrice > 0 ? (priceDiff / currentPrice) * 100 : 0;
  const isPositive = priceDiff >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 md:p-8"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI Price Prediction</h2>
          <p className="text-sm text-gray-600">LSTM Neural Network Model</p>
        </div>
      </div>

      {!stockData ? (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Search and select a stock to get AI predictions</p>
        </div>
      ) : (
        <>
          {/* Current Stock Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {stockData.symbol.replace('.NS', '').replace('.BO', '')}
                </h3>
                <p className="text-sm text-gray-600">{stockData.name}</p>
              </div>
              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                {stockData.exchange}
              </span>
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold text-gray-900">
                ₹{stockData.currentPrice}
              </span>
              <span className={`text-sm font-medium ${
                parseFloat(stockData.change) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {parseFloat(stockData.change) >= 0 ? '+' : ''}
                {stockData.change} ({stockData.changePercent}%)
              </span>
            </div>
          </div>

          {/* Predict Button */}
          {!prediction && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePredict}
              disabled={isPredicting}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white 
                       font-semibold rounded-lg shadow-md hover:shadow-lg transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isPredicting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Analyzing with LSTM...</span>
                </>
              ) : (
                <>
                  <Target className="w-5 h-5" />
                  <span>Predict Next Day Price</span>
                </>
              )}
            </motion.button>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2"
            >
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </motion.div>
          )}

          {/* Prediction Results */}
          {prediction && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              {/* Predicted Price */}
              <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Predicted Price</span>
                  <Calendar className="w-4 h-4 text-gray-500" />
                </div>
                <div className="flex items-baseline space-x-3">
                  <span className="text-4xl font-bold text-gray-900">
                    ₹{prediction.predictedPrice}
                  </span>
                  <div className={`flex items-center space-x-1 ${
                    isPositive ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {isPositive ? (
                      <TrendingUp className="w-5 h-5" />
                    ) : (
                      <TrendingDown className="w-5 h-5" />
                    )}
                    <span className="text-lg font-semibold">
                      {isPositive ? '+' : ''}{priceDiff.toFixed(2)}
                    </span>
                    <span className="text-sm">
                      ({isPositive ? '+' : ''}{percentChange.toFixed(2)}%)
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  for {prediction.predictionDate}
                </p>
              </div>

              {/* Confidence & Model Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600 mb-1">Model Confidence</p>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all"
                        style={{ width: `${prediction.confidence * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {(prediction.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600 mb-1">AI Model</p>
                  <p className="text-sm font-semibold text-gray-900">{prediction.model}</p>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800">
                  <strong>Disclaimer:</strong> This prediction is generated by an AI model and should not be 
                  considered as financial advice. Always do your own research and consult with financial 
                  advisors before making investment decisions.
                </p>
              </div>

              {/* Predict Again Button */}
              <button
                onClick={() => {
                  setPrediction(null);
                  setError(null);
                }}
                className="w-full py-3 border-2 border-blue-500 text-blue-600 font-semibold 
                         rounded-lg hover:bg-blue-50 transition-colors"
              >
                Predict Again
              </button>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
};

export default PredictionCard;
