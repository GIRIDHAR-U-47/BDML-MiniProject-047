# 📈 GIRAM - Stock Market Predictions

<div align="center">

![GIRAM](https://img.shields.io/badge/GIRAM-Stock%20Market%20Predictions-1e3a8a?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css)
![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python)

**AI-Powered Stock Price Predictions for Indian Markets (NSE/BSE)**

**[📖 Read Complete Documentation](COMPLETE_DOCUMENTATION.md)**

</div>

---

## 🌟 Overview

**GIRAM** is a production-ready AI-powered stock analysis platform for Indian markets (NSE/BSE). It combines real-time data from multiple sources with LSTM neural networks for next-day price predictions.

### ✨ Key Features

- 🔍 **Live Stock Search** - Search ANY stock listed on NSE/BSE with real-time suggestions
- 📊 **Interactive Charts** - Beautiful, responsive charts with Recharts
- 🤖 **LSTM Predictions** - AI-powered next-day closing price predictions
- 📈 **Real-time Data** - Live stock prices from multiple data sources (RapidAPI, Yahoo Finance)
- 🎨 **Modern UI/UX** - Clean design with smooth Framer Motion animations
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile
- ⚡ **Fast & Lightweight** - Optimized performance with React 18
- 🚫 **No Mock Data** - 100% real market data with intelligent fallbacks

---

## 🚀 Quick Start

### Option 1: 🐳 Docker (Recommended for Production)

Run both frontend and backend with one command:

```bash
docker-compose up --build
```

- **Frontend**: http://localhost
- **Backend API**: http://localhost:5000

See [Docker Quick Start](DOCKER_QUICKSTART.md) or [Docker Guide](DOCKER_GUIDE.md) for more details.

### Option 2: One-Click Start (Windows)

Simply double-click `start.bat` in the project folder!

### Option 3: Manual Start

```bash
# Install dependencies
npm install

# Start the app
npm start
```

The app will open at `http://localhost:3000` 🎉

**That's it!** The app works with demo predictions out of the box.

### Optional: Setup Backend API

For real LSTM predictions, see [Backend Setup Guide](backend/README.md)

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python prediction_server.py
```

---

## 🎯 Features

### 1. 🔍 Live Stock Search
- Real-time search across ALL NSE/BSE listed stocks
- Intelligent autocomplete with multiple API sources
- Search by company name or symbol
- Fuzzy matching for spelling variations
- Keyboard navigation support
- Popular stocks shown when no query

### 2. 📊 Interactive Charts
- Multiple time ranges (1D, 5D, 1M, 3M, 6M, 1Y, 5Y)
- Area and Line chart views
- Interactive tooltips
- Responsive design

### 3. 🤖 AI Predictions
- LSTM-based price predictions
- Confidence score display
- Next trading day calculation
- Visual price comparison

### 4. 📈 Company Information
- Real-time stock prices
- Price change indicators
- Exchange information
- Historical data analysis

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization
- **Framer Motion** - Smooth animations
- **Axios** - HTTP client
- **Lucide React** - Beautiful icons

### Backend
- **Flask** - Python web framework
- **TensorFlow/Keras** - LSTM model
- **yfinance** - Stock market data
- **NumPy/Pandas** - Data processing

---

## 📁 Project Structure

```
StockPredict AI/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          # Top navigation with search
│   │   ├── SearchBar.jsx       # Autocomplete search
│   │   ├── Hero.jsx            # Landing page
│   │   ├── PredictionCard.jsx  # AI prediction interface
│   │   ├── StockChart.jsx      # Interactive charts
│   │   └── Footer.jsx          # Footer with links
│   ├── services/
│   │   ├── stockApi.js         # Stock data API
│   │   └── predictionApi.js    # Prediction API
│   ├── App.js                  # Main component
│   └── index.js                # Entry point
├── backend/
│   ├── prediction_server.py    # Flask API server
│   ├── train_lstm_model.py     # Model training
│   └── requirements.txt        # Python dependencies
├── public/
│   └── index.html              # HTML template
├── package.json                # Node dependencies
├── tailwind.config.js          # Tailwind configuration
└── README.md                   # This file
```

---

## 🔌 API Integration

### Stock Data APIs

#### Primary: RapidAPI Yahoo Finance
**Endpoint**: `https://yahoo-finance166.p.rapidapi.com/api`

**Features**:
- ✅ Real-time stock quotes
- ✅ Comprehensive search (all listed stocks)
- ✅ Historical data (1D to 5Y)
- ✅ Company profiles
- ✅ Pre-configured API key included

#### Fallback: Yahoo Finance Direct
**Endpoint**: `https://query1.finance.yahoo.com/v8/finance/chart/{SYMBOL}`

**Features**:
- ✅ No API key required
- ✅ Real-time data
- ✅ Historical data
- ✅ NSE (.NS) and BSE (.BO) support

#### Search API
**Endpoint**: `https://query1.finance.yahoo.com/v1/finance/search`

**Features**:
- ✅ Search all NSE/BSE stocks
- ✅ Fuzzy matching
- ✅ No API key required

**Example Symbols**:
- `RELIANCE.NS` - Reliance Industries
- `TCS.NS` - Tata Consultancy Services
- `INFY.NS` - Infosys
- `HDFCBANK.NS` - HDFC Bank
- Any NSE/BSE listed stock!

### Prediction API (Custom Backend)

**Endpoint**: `POST /api/predict`

**Request**:
```json
{
  "symbol": "RELIANCE.NS",
  "days": 1
}
```

**Response**:
```json
{
  "prediction": 2450.50,
  "confidence": 0.85,
  "predictionDate": "Monday, January 15, 2024",
  "model": "LSTM"
}
```

---

## 📚 Documentation

📖 **[Complete Documentation](COMPLETE_DOCUMENTATION.md)** - Everything in one place!

This comprehensive guide includes:
- Quick start & installation
- Feature explanations
- Real-time stock search guide
- API configuration
- Troubleshooting
- Deployment guide
- Technical details

Also available:
- 🐳 **[Docker Quick Start](DOCKER_QUICKSTART.md)** - Run with Docker in 1 command
- 🐳 **[Docker Guide](DOCKER_GUIDE.md)** - Comprehensive Docker documentation
- **[Backend Documentation](backend/README.md)** - API server setup and LSTM training

---

## 🎨 Design

### Inspired By
- **Screener.in** - Clean, minimal navigation and layout
- **ChatGPT** - Modern, conversational UI
- **Financial platforms** - Professional, data-focused design

### Color Palette
- Primary Blue: `#3b82f6`
- Background: `#f8fafc`
- Success Green: `#10b981`
- Error Red: `#ef4444`

### Typography
- Font: Inter (Google Fonts)
- Clean, readable, businesslike

---

## 📸 Screenshots

### Homepage
Clean hero section with feature highlights

### Stock Search
Autocomplete search with popular stocks

### Price Chart
Interactive chart with multiple time ranges

### AI Prediction
LSTM-based price prediction with confidence score

### Company Info
Detailed stock information after prediction

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file (copy from `.env.example`):

```env
# RapidAPI Configuration (Pre-configured, ready to use!)
REACT_APP_USE_RAPIDAPI=true
REACT_APP_RAPIDAPI_KEY=9526e165eemsh9589439c5afd773p1b0299jsn898ac82c608c

# Real-Time Data (Enabled by default)
REACT_APP_USE_REAL_TIME=true

# Optional: Additional API Keys for more reliability
REACT_APP_TWELVE_DATA_KEY=your_key_here
REACT_APP_FINNHUB_KEY=your_key_here
REACT_APP_ALPHA_VANTAGE_KEY=your_key_here

# Prediction API URL (if using backend)
REACT_APP_PREDICTION_API_URL=http://localhost:5000/api/predict
```

**Note**: The app comes with a working RapidAPI key! Just start using it.

### Customization

**Change Colors**: Edit `tailwind.config.js`
```javascript
colors: {
  primary: {
    500: '#your-color',
  }
}
```

**Add Popular Stocks**: Edit `src/services/stockApi.js`
```javascript
// Add to POPULAR_STOCKS array (shown when no search query)
POPULAR_STOCKS.push({
  symbol: 'NEWSTOCK.NS',
  name: 'New Company Ltd',
  exchange: 'NSE'
});
```

**Note**: You can now search for ANY listed stock - popular stocks list is just for quick access!

---

## 🧪 Testing

### Manual Testing
```bash
npm start
```

Test checklist:
- [ ] Search for stocks
- [ ] View historical charts
- [ ] Get predictions
- [ ] Check mobile responsiveness
- [ ] Test different time ranges

### Build for Production
```bash
npm run build
```

---

## 🚀 Deployment

### Option 1: Docker (Recommended)

Deploy with Docker Compose on any cloud platform:
```bash
docker-compose up -d
```

**Popular platforms**:
- AWS ECS
- Google Cloud Run
- DigitalOcean App Platform
- Azure Container Instances

See [Docker Guide](DOCKER_GUIDE.md) for detailed instructions.

### Option 2: Traditional Deployment

**Frontend (Vercel/Netlify)**:
```bash
npm run build
# Deploy the 'build' folder
```

**Backend (Heroku/Railway)**:
```bash
cd backend
# Follow platform-specific deployment guide
```

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

MIT License - Free to use for personal and commercial projects.

---

## 🙏 Acknowledgments

- **Yahoo Finance** - Stock market data
- **Screener.in** - Design inspiration
- **React Team** - Amazing framework
- **Tailwind CSS** - Beautiful styling
- **Indian Stock Market** - NSE & BSE

---

## 📞 Support

Need help? Check these resources:

1. **[Complete Documentation](COMPLETE_DOCUMENTATION.md)** - Comprehensive guide with troubleshooting
2. **Browser Console** - Check for errors (F12)
3. **Terminal Output** - Look for error messages
4. **API Status** - Verify endpoints are accessible

---

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [LSTM Networks](https://colah.github.io/posts/2015-08-Understanding-LSTMs/)
- [Stock Market Basics](https://www.nseindia.com)
- [Python Flask](https://flask.palletsprojects.com)

---

<div align="center">

**Built with ❤️ for Indian Stock Market Enthusiasts**

⭐ Star this repo if you find it helpful!

[Report Bug](https://github.com/yourusername/stockpredict-ai/issues) • [Request Feature](https://github.com/yourusername/stockpredict-ai/issues)

</div>
