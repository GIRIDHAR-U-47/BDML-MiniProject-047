import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Newspaper, ExternalLink, Clock, TrendingUp } from 'lucide-react';
import { fetchStockNews } from '../services/rapidApiService';

const StockNews = ({ symbol }) => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (symbol) {
      loadNews();
    }
  }, [symbol]);

  const loadNews = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const newsData = await fetchStockNews(symbol, 'IN', 10);
      setNews(newsData);
    } catch (err) {
      setError('Failed to load news');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!symbol) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg border border-gray-200 p-6"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Newspaper className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Latest News</h2>
          <p className="text-sm text-gray-500">Market updates and analysis</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="text-center py-8 text-gray-500">
          <p>{error}</p>
        </div>
      ) : news.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Newspaper className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p>No news available</p>
        </div>
      ) : (
        <div className="space-y-4">
          {news.map((item, index) => (
            <NewsCard key={item.id || index} news={item} />
          ))}
        </div>
      )}
    </motion.div>
  );
};

const NewsCard = ({ news }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      return `${diffMins} minutes ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-IN');
    }
  };

  return (
    <motion.a
      href={news.link}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.01 }}
      className="block p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
    >
      <div className="flex space-x-4">
        {news.thumbnail && (
          <div className="flex-shrink-0">
            <img
              src={news.thumbnail}
              alt={news.title}
              className="w-24 h-24 object-cover rounded-lg"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-base font-semibold text-gray-900 line-clamp-2 pr-2">
              {news.title}
            </h3>
            <ExternalLink className="w-4 h-4 text-gray-400 flex-shrink-0" />
          </div>
          
          {news.summary && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
              {news.summary}
            </p>
          )}
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              <span className="font-medium text-blue-600">{news.publisher}</span>
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{formatTime(news.publishedAt)}</span>
              </div>
            </div>
            
            {news.relatedTickers && news.relatedTickers.length > 0 && (
              <div className="flex items-center space-x-1">
                <TrendingUp className="w-3 h-3" />
                <span className="text-gray-400">
                  {news.relatedTickers.slice(0, 2).join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.a>
  );
};

export default StockNews;
