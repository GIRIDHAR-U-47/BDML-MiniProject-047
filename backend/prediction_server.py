"""
LSTM Stock Price Prediction API Server
This is a sample Flask server for stock price predictions.
You'll need to train your own LSTM model and save it as 'lstm_model.h5'
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import yfinance as yf

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Uncomment when you have a trained model
# from tensorflow.keras.models import load_model
# model = load_model('lstm_model.h5')

def preprocess_data(data, lookback=60):
    """
    Preprocess stock data for LSTM model
    """
    # Normalize data
    from sklearn.preprocessing import MinMaxScaler
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaled_data = scaler.fit_transform(data.reshape(-1, 1))
    
    # Create sequences
    X = []
    for i in range(lookback, len(scaled_data)):
        X.append(scaled_data[i-lookback:i, 0])
    
    X = np.array(X)
    X = np.reshape(X, (X.shape[0], X.shape[1], 1))
    
    return X, scaler

def simple_prediction(prices):
    """
    Simple prediction algorithm (replace with LSTM model)
    This uses moving average and trend analysis as a placeholder
    """
    # Calculate moving averages
    ma_5 = np.mean(prices[-5:])
    ma_10 = np.mean(prices[-10:])
    ma_20 = np.mean(prices[-20:])
    
    # Calculate trend
    recent_trend = (prices[-1] - prices[-10]) / prices[-10]
    
    # Simple prediction formula (replace with your LSTM model)
    prediction = (ma_5 * 0.5 + ma_10 * 0.3 + ma_20 * 0.2) * (1 + recent_trend * 0.3)
    
    # Calculate confidence based on volatility
    volatility = np.std(prices[-20:]) / np.mean(prices[-20:])
    confidence = max(0.6, min(0.95, 1 - volatility * 2))
    
    return prediction, confidence

@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict next day's closing price for a given stock
    """
    try:
        data = request.json
        symbol = data.get('symbol')
        days = data.get('days', 1)
        
        if not symbol:
            return jsonify({'error': 'Stock symbol is required'}), 400
        
        # Fetch historical data
        stock = yf.Ticker(symbol)
        hist = stock.history(period='3mo')
        
        if hist.empty:
            return jsonify({'error': 'Unable to fetch stock data'}), 404
        
        # Get closing prices
        prices = hist['Close'].values
        
        # Make prediction using simple algorithm (replace with LSTM)
        predicted_price, confidence = simple_prediction(prices)
        
        # If you have a trained LSTM model, use this instead:
        # X, scaler = preprocess_data(prices)
        # prediction_scaled = model.predict(X[-1:])
        # predicted_price = scaler.inverse_transform(prediction_scaled)[0][0]
        
        # Calculate next trading day
        last_date = hist.index[-1]
        next_date = last_date + timedelta(days=1)
        
        # Skip weekends
        while next_date.weekday() >= 5:  # 5 = Saturday, 6 = Sunday
            next_date += timedelta(days=1)
        
        response = {
            'prediction': float(predicted_price),
            'confidence': float(confidence),
            'predictionDate': next_date.strftime('%A, %B %d, %Y'),
            'model': 'LSTM (Demo)',
            'currentPrice': float(prices[-1]),
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(response), 200
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/', methods=['GET'])
def home():
    """
    Root endpoint - API information
    """
    return jsonify({
        'name': 'LSTM Stock Price Prediction API',
        'version': '1.0.0',
        'status': 'running',
        'endpoints': {
            'health': '/api/health',
            'predict': '/api/predict (POST)',
            'batch_predict': '/api/batch-predict (POST)',
            'docs': '/docs'
        },
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/docs', methods=['GET'])
def docs():
    """
    API Documentation endpoint
    """
    return jsonify({
        'api': 'LSTM Stock Price Prediction API',
        'version': '1.0.0',
        'endpoints': [
            {
                'path': '/api/health',
                'method': 'GET',
                'description': 'Health check endpoint'
            },
            {
                'path': '/api/predict',
                'method': 'POST',
                'description': 'Predict next day closing price for a stock',
                'body': {
                    'symbol': 'Stock symbol (e.g., AAPL)',
                    'days': 'Number of days to predict (optional, default: 1)'
                },
                'response': {
                    'prediction': 'Predicted price',
                    'confidence': 'Confidence score (0-1)',
                    'predictionDate': 'Date of prediction',
                    'currentPrice': 'Current stock price'
                }
            },
            {
                'path': '/api/batch-predict',
                'method': 'POST',
                'description': 'Batch prediction for multiple stocks',
                'body': {
                    'symbols': 'Array of stock symbols (e.g., ["AAPL", "GOOGL"])'
                },
                'response': {
                    'predictions': 'Array of prediction objects'
                }
            }
        ]
    }), 200

@app.route('/api/health', methods=['GET'])
def health():
    """
    Health check endpoint
    """
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/api/batch-predict', methods=['POST'])
def batch_predict():
    """
    Batch prediction for multiple stocks
    """
    try:
        data = request.json
        symbols = data.get('symbols', [])
        
        if not symbols:
            return jsonify({'error': 'Symbols array is required'}), 400
        
        predictions = []
        for symbol in symbols:
            try:
                stock = yf.Ticker(symbol)
                hist = stock.history(period='3mo')
                prices = hist['Close'].values
                predicted_price, confidence = simple_prediction(prices)
                
                predictions.append({
                    'symbol': symbol,
                    'prediction': float(predicted_price),
                    'confidence': float(confidence),
                    'currentPrice': float(prices[-1])
                })
            except Exception as e:
                predictions.append({
                    'symbol': symbol,
                    'error': str(e)
                })
        
        return jsonify({'predictions': predictions}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("🚀 Stock Prediction API Server Starting...")
    print("📊 Endpoints:")
    print("   - GET  /")
    print("   - GET  /docs")
    print("   - GET  /api/health")
    print("   - POST /api/predict")
    print("   - POST /api/batch-predict")
    print("\n⚠️  Note: Using simple prediction algorithm. Train and load LSTM model for better accuracy.")
    print("\n🌐 Server running on http://localhost:5000")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
