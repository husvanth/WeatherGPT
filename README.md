# 🌦️ WeatherGPT – Conversational Weather Forecasting & Climate Intelligence

WeatherGPT is a weather intelligence platform that helps users access, understand, and compare weather information through an interactive dashboard and a bilingual conversational assistant.

Built for **Smart India Hackathon – SIH26068**.

## 🚀 Key Features

- **Real-Time Weather:** Get current weather conditions for searched locations.
- **5-Day Forecast:** View upcoming weather forecasts with interactive charts.
- **Weather Model Comparison:** Compare ECMWF and GFS forecast outputs.
- **Interactive Weather Map:** Explore location-based weather information on a map.
- **Bilingual Assistant:** Ask weather-related questions in English and Tamil.
- **Voice Input:** Ask questions using browser-supported speech recognition.
- **Weather Advisories:** Get automated advisories based on temperature, rainfall probability, and wind speed.
- **Climate Analysis:** Explore monthly historical climate summaries using ERA5 reanalysis data.
- **CSV Export:** Download weather reports for further analysis.
- **Responsive Design:** Access the platform on desktop and mobile devices.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Weather Data | Open-Meteo APIs |
| Historical Climate Data | ERA5 Reanalysis |
| Weather Map | Leaflet, React Leaflet, OpenStreetMap |
| Charts | Recharts |
| Voice Input | Web Speech API |
| Data Export | CSV |

## 🏗️ System Architecture

```text
          User
           |
           v
    React Frontend
           |
           v
      FastAPI Backend
           |
           v
      Open-Meteo APIs
           |
     +-----+------+
     |            |
 Current       Forecast
 Weather       & Climate
     |            |
     +-----+------+
           |
           v
   Weather Intelligence
           |
           v
 Dashboard, Maps,
 Charts and Chat Assistant
```

## 📂 Project Structure

```text
WeatherGPT/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── WeatherMap.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/husvanth/WeatherGPT.git
cd WeatherGPT
```

### 2. Set Up the Backend

Open a terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend API: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application:

`http://localhost:5173`

Keep both frontend and backend servers running while using the application.

## 🔌 API Endpoints

| Endpoint | Description |
|---|---|
| `/api/health` | Backend health check |
| `/api/weather` | Current weather information |
| `/api/forecast` | Five-day weather forecast |
| `/api/compare` | ECMWF and GFS comparison |
| `/api/alerts` | Official alert integration status |
| `/api/chat` | Conversational weather assistant |
| `/api/climate` | Historical climate analysis |

## 🌍 Data Sources

- **Open-Meteo:** Current weather, forecasts, model data and historical weather.
- **ERA5:** Historical climate reanalysis data.
- **OpenStreetMap:** Map tiles and geographic visualization.

## ⚠️ Current Limitations

- The conversational assistant currently uses bilingual rule-based logic; generative AI/LLM integration is not yet implemented.
- Direct official IMD alert API integration is pending authorized access.
- Weather advisories are automated recommendations and should not be treated as official IMD warnings.
- ECMWF and GFS comparison indicates forecast differences, not which model is more accurate.

## 🔮 Future Enhancements

- Integrate an LLM-powered conversational weather assistant.
- Add authorized real-time IMD alerts and early-warning notifications.
- Expand support for more Indian languages.
- Improve location-based weather intelligence.
- Explore additional numerical weather prediction models.

## 🎯 Project Objective

WeatherGPT aims to make weather information easier to access, understand, and compare through conversational interaction, multilingual accessibility, visual forecasting, and historical climate insights.

## 👨‍💻 Developed For

**Smart India Hackathon – SIH26068**

**Project:** WeatherGPT – Conversational AI for Weather Forecasting, Alerts, and Climate Information.

---

*Built with curiosity, learning, and a focus on making weather information more accessible.*