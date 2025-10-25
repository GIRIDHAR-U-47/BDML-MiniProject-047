import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TrendingUp, Calendar } from 'lucide-react';

const StockChart = ({ stockData, prediction }) => {
  const [timeRange, setTimeRange] = useState('1mo');
  const [chartType, setChartType] = useState('area');

  if (!stockData || !stockData.historicalData) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center">
        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">Select a stock to view historical data</p>
      </div>
    );
  }

  // Prepare chart data
  const chartData = stockData.historicalData.map((item) => ({
    date: item.date,
    price: parseFloat(item.close),
    volume: item.volume,
  }));

  // Add prediction point if available
  if (prediction) {
    const lastDate = new Date(chartData[chartData.length - 1].date);
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + 1);
    
    chartData.push({
      date: nextDate.toLocaleDateString('en-IN'),
      price: null,
      predictedPrice: parseFloat(prediction.predictedPrice),
      isPrediction: true,
    });
  }

  const timeRanges = [
    { value: '1d', label: '1D' },
    { value: '5d', label: '5D' },
    { value: '1mo', label: '1M' },
    { value: '3mo', label: '3M' },
    { value: '6mo', label: '6M' },
    { value: '1y', label: '1Y' },
    { value: '5y', label: '5Y' },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="text-sm font-semibold text-gray-900 mb-1">{data.date}</p>
          {data.isPrediction ? (
            <p className="text-sm text-blue-600 font-semibold">
              Predicted: ₹{data.predictedPrice?.toFixed(2)}
            </p>
          ) : (
            <p className="text-sm text-gray-700">
              Price: ₹{data.price?.toFixed(2)}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg border border-gray-200 p-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-blue-500" />
            <span>Price Chart</span>
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Historical data for {stockData.name}
          </p>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
          {timeRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => setTimeRange(range.value)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                timeRange === range.value
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Type Toggle */}
      <div className="flex items-center space-x-2 mb-4">
        <button
          onClick={() => setChartType('area')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            chartType === 'area'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Area Chart
        </button>
        <button
          onClick={() => setChartType('line')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            chartType === 'line'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Line Chart
        </button>
      </div>

      {/* Chart */}
      <div className="w-full h-96">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'area' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPrediction" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
                }}
              />
              <YAxis
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                domain={['auto', 'auto']}
                tickFormatter={(value) => `₹${value.toFixed(0)}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area
                type="monotone"
                dataKey="price"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#colorPrice)"
                name="Actual Price"
                connectNulls
              />
              {prediction && (
                <Area
                  type="monotone"
                  dataKey="predictedPrice"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#colorPrediction)"
                  name="Predicted Price"
                  connectNulls
                />
              )}
            </AreaChart>
          ) : (
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
                }}
              />
              <YAxis
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                domain={['auto', 'auto']}
                tickFormatter={(value) => `₹${value.toFixed(0)}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                name="Actual Price"
                connectNulls
              />
              {prediction && (
                <Line
                  type="monotone"
                  dataKey="predictedPrice"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: '#10b981', r: 6 }}
                  name="Predicted Price"
                  connectNulls
                />
              )}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
        <StatCard label="Current Price" value={`₹${stockData.currentPrice}`} />
        <StatCard label="Previous Close" value={`₹${stockData.previousClose}`} />
        <StatCard
          label="Change"
          value={`${parseFloat(stockData.change) >= 0 ? '+' : ''}${stockData.change}`}
          isChange
          isPositive={parseFloat(stockData.change) >= 0}
        />
        <StatCard
          label="Change %"
          value={`${parseFloat(stockData.changePercent) >= 0 ? '+' : ''}${stockData.changePercent}%`}
          isChange
          isPositive={parseFloat(stockData.changePercent) >= 0}
        />
      </div>
    </motion.div>
  );
};

const StatCard = ({ label, value, isChange, isPositive }) => (
  <div className="p-3 bg-gray-50 rounded-lg">
    <p className="text-xs text-gray-600 mb-1">{label}</p>
    <p
      className={`text-lg font-semibold ${
        isChange
          ? isPositive
            ? 'text-green-600'
            : 'text-red-600'
          : 'text-gray-900'
      }`}
    >
      {value}
    </p>
  </div>
);

export default StockChart;
