"""
Sample LSTM Model Training Script
This script demonstrates how to train an LSTM model for stock price prediction
"""

import numpy as np
import pandas as pd
import yfinance as yf
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
import matplotlib.pyplot as plt

# Uncomment when ready to train
# from tensorflow.keras.models import Sequential
# from tensorflow.keras.layers import LSTM, Dense, Dropout
# from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint

def fetch_stock_data(symbol, period='5y'):
    """
    Fetch historical stock data
    """
    print(f"Fetching data for {symbol}...")
    stock = yf.Ticker(symbol)
    data = stock.history(period=period)
    return data['Close'].values

def create_sequences(data, lookback=60):
    """
    Create sequences for LSTM training
    """
    X, y = [], []
    for i in range(lookback, len(data)):
        X.append(data[i-lookback:i])
        y.append(data[i])
    return np.array(X), np.array(y)

def prepare_data(symbol, lookback=60):
    """
    Prepare data for LSTM model
    """
    # Fetch data
    prices = fetch_stock_data(symbol)
    
    # Normalize data
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaled_data = scaler.fit_transform(prices.reshape(-1, 1))
    
    # Create sequences
    X, y = create_sequences(scaled_data, lookback)
    
    # Reshape for LSTM [samples, time steps, features]
    X = np.reshape(X, (X.shape[0], X.shape[1], 1))
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, shuffle=False
    )
    
    return X_train, X_test, y_train, y_test, scaler

def build_lstm_model(input_shape):
    """
    Build LSTM model architecture
    """
    # Uncomment to build model
    """
    model = Sequential([
        LSTM(100, return_sequences=True, input_shape=input_shape),
        Dropout(0.2),
        LSTM(100, return_sequences=True),
        Dropout(0.2),
        LSTM(50, return_sequences=False),
        Dropout(0.2),
        Dense(25),
        Dense(1)
    ])
    
    model.compile(
        optimizer='adam',
        loss='mean_squared_error',
        metrics=['mae']
    )
    
    return model
    """
    pass

def train_model(symbol='RELIANCE.NS', epochs=50, batch_size=32):
    """
    Train LSTM model
    """
    print("=" * 50)
    print("LSTM Stock Price Prediction Model Training")
    print("=" * 50)
    
    # Prepare data
    print("\n1. Preparing data...")
    X_train, X_test, y_train, y_test, scaler = prepare_data(symbol)
    print(f"   Training samples: {len(X_train)}")
    print(f"   Testing samples: {len(X_test)}")
    
    # Build model
    print("\n2. Building LSTM model...")
    # Uncomment to build and train
    """
    model = build_lstm_model((X_train.shape[1], 1))
    model.summary()
    
    # Callbacks
    early_stop = EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True)
    checkpoint = ModelCheckpoint('lstm_model.h5', save_best_only=True, monitor='val_loss')
    
    # Train model
    print("\n3. Training model...")
    history = model.fit(
        X_train, y_train,
        batch_size=batch_size,
        epochs=epochs,
        validation_data=(X_test, y_test),
        callbacks=[early_stop, checkpoint],
        verbose=1
    )
    
    # Evaluate model
    print("\n4. Evaluating model...")
    train_loss, train_mae = model.evaluate(X_train, y_train, verbose=0)
    test_loss, test_mae = model.evaluate(X_test, y_test, verbose=0)
    
    print(f"   Training Loss: {train_loss:.4f}, MAE: {train_mae:.4f}")
    print(f"   Testing Loss: {test_loss:.4f}, MAE: {test_mae:.4f}")
    
    # Plot training history
    plt.figure(figsize=(12, 4))
    
    plt.subplot(1, 2, 1)
    plt.plot(history.history['loss'], label='Training Loss')
    plt.plot(history.history['val_loss'], label='Validation Loss')
    plt.title('Model Loss')
    plt.xlabel('Epoch')
    plt.ylabel('Loss')
    plt.legend()
    
    plt.subplot(1, 2, 2)
    plt.plot(history.history['mae'], label='Training MAE')
    plt.plot(history.history['val_mae'], label='Validation MAE')
    plt.title('Model MAE')
    plt.xlabel('Epoch')
    plt.ylabel('MAE')
    plt.legend()
    
    plt.tight_layout()
    plt.savefig('training_history.png')
    print("\n5. Training history saved to 'training_history.png'")
    
    # Save model
    model.save('lstm_model.h5')
    print("6. Model saved to 'lstm_model.h5'")
    
    return model, scaler
    """
    
    print("\n⚠️  To train the model:")
    print("   1. Uncomment TensorFlow imports at the top")
    print("   2. Uncomment model building and training code")
    print("   3. Install TensorFlow: pip install tensorflow")
    print("   4. Run: python train_lstm_model.py")

if __name__ == '__main__':
    # Train model for multiple stocks
    symbols = ['RELIANCE.NS', 'TCS.NS', 'INFY.NS']
    
    print("Stock Price Prediction - LSTM Model Training")
    print("\nThis script will train an LSTM model for stock price prediction.")
    print("Make sure you have TensorFlow installed and uncomment the code.")
    
    # Uncomment to train
    # for symbol in symbols:
    #     print(f"\n\nTraining model for {symbol}...")
    #     train_model(symbol, epochs=50, batch_size=32)
    
    train_model()
