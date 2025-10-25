# Stock Prediction API Backend

This is a Flask-based API server for stock price predictions using LSTM models.

## Setup

1. **Create a virtual environment**:
   ```bash
   python -m venv venv
   ```

2. **Activate virtual environment**:
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - Mac/Linux:
     ```bash
     source venv/bin/activate
     ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server**:
   ```bash
   python prediction_server.py
   ```

The server will start on `http://localhost:5000`

## API Endpoints

### 1. Predict Stock Price
**POST** `/api/predict`

Request:
```json
{
  "symbol": "RELIANCE.NS",
  "days": 1
}
```

Response:
```json
{
  "prediction": 2450.50,
  "confidence": 0.85,
  "predictionDate": "Monday, January 15, 2024",
  "model": "LSTM",
  "currentPrice": 2430.25,
  "timestamp": "2024-01-14T10:30:00"
}
```

### 2. Batch Predictions
**POST** `/api/batch-predict`

Request:
```json
{
  "symbols": ["RELIANCE.NS", "TCS.NS", "INFY.NS"]
}
```

### 3. Health Check
**GET** `/api/health`

## Training Your Own LSTM Model

To use a real LSTM model instead of the simple prediction algorithm:

1. **Collect historical data**:
   ```python
   import yfinance as yf
   data = yf.download('RELIANCE.NS', period='5y')
   ```

2. **Preprocess data**:
   - Normalize prices
   - Create sequences (e.g., 60-day windows)
   - Split into train/test sets

3. **Build LSTM model**:
   ```python
   from tensorflow.keras.models import Sequential
   from tensorflow.keras.layers import LSTM, Dense, Dropout
   
   model = Sequential([
       LSTM(50, return_sequences=True, input_shape=(60, 1)),
       Dropout(0.2),
       LSTM(50, return_sequences=False),
       Dropout(0.2),
       Dense(25),
       Dense(1)
   ])
   
   model.compile(optimizer='adam', loss='mean_squared_error')
   ```

4. **Train the model**:
   ```python
   model.fit(X_train, y_train, batch_size=32, epochs=50)
   model.save('lstm_model.h5')
   ```

5. **Update `prediction_server.py`**:
   - Uncomment the model loading line
   - Replace `simple_prediction()` with LSTM prediction

## Environment Variables

Create a `.env` file:
```
FLASK_ENV=development
FLASK_DEBUG=1
PORT=5000
```

## Deployment

### Heroku
```bash
heroku create your-app-name
git push heroku main
```

### Docker
```bash
docker build -t stock-prediction-api .
docker run -p 5000:5000 stock-prediction-api
```

## Notes

- The current implementation uses a simple moving average algorithm
- For production, train a proper LSTM model with historical data
- Consider implementing caching for frequently requested stocks
- Add rate limiting to prevent API abuse
- Use environment variables for configuration
