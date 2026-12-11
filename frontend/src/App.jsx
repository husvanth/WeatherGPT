
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import "./App.css";
import WeatherMap from "./WeatherMap";

const API_BASE = "http://127.0.0.1:8000";

function getWeatherDescription(code) {
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Partly cloudy";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather conditions unavailable";
}

function WeatherMetric({ icon, label, value, unit }) {
  return (
    <div className="metric-card">
      <div className="metric-icon">{icon}</div>
      <div>
        <p className="metric-label">{label}</p>
        <h3>{value ?? "--"} <span>{unit}</span></h3>
      </div>
    </div>
  );
}

function App() {
  const [language, setLanguage] = useState("en");

const translations = {
  en: {
    title: "Weather Intelligence Platform",
    current: "Current Conditions",
    forecast: "5-Day Weather Forecast",
    climate: "Historical Climate Analysis",
    alerts: "Official Weather Alerts",
    map: "Weather Location Map",
    chat: "Ask WeatherGPT",
    search: "Search"
  },
  ta: {
    title: "வானிலை நுண்ணறிவு தளம்",
    current: "தற்போதைய வானிலை",
    forecast: "5 நாள் வானிலை முன்னறிவிப்பு",
    climate: "வரலாற்று காலநிலை பகுப்பாய்வு",
    alerts: "அதிகாரப்பூர்வ வானிலை எச்சரிக்கைகள்",
    map: "வானிலை இருப்பிட வரைபடம்",
    chat: "WeatherGPT-யிடம் கேளுங்கள்",
    search: "தேடுக"
  }
};

const t = translations[language];
  const [city, setCity] = useState("Chennai");
  const [weather, setWeather] = useState(null);
  const getWeatherAdvisory = () => {
  if (!weather || !forecast) return [];

  const advisories = [];

  const temperature = weather.current_weather?.temperature;
 const wind = weather.current_weather?.wind_speed;
const rain = forecast.daily_forecast?.precipitation_probability_max?.[0];

  if (temperature >= 35) {
    advisories.push({
      level: "warning",
      message: "High temperature expected. Stay hydrated and limit prolonged outdoor activity."
    });
  }

  if (rain >= 60) {
    advisories.push({
      level: "warning",
      message: "High chance of rain. Carry an umbrella and plan travel carefully."
    });
  }

  if (wind >= 40) {
    advisories.push({
      level: "warning",
      message: "Strong winds expected. Take care in exposed outdoor areas."
    });
  }

  if (advisories.length === 0) {
    advisories.push({
      level: "normal",
      message: "No major weather concerns detected by the current advisory rules."
    });
  }

  return advisories;
};
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forecast, setForecast] = useState(null);
  const [selectedForecastDay, setSelectedForecastDay] = useState(0);
const [forecastError, setForecastError] = useState("");
const [comparison, setComparison] = useState(null);
const [comparisonError, setComparisonError] = useState("");
const [alerts, setAlerts] = useState(null);
const [alertsError, setAlertsError] = useState("");
const [chatQuestion, setChatQuestion] = useState("");
const [chatMessages, setChatMessages] = useState([]);
const [chatLoading, setChatLoading] = useState(false);
const [climateData, setClimateData] = useState(null);
const [climateLoading, setClimateLoading] = useState(false);
const [climateError, setClimateError] = useState("");

async function fetchForecast(searchCity) {
  setForecastError("");

  try {
    const response = await fetch(
      `${API_BASE}/api/forecast?city=${encodeURIComponent(searchCity)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Forecast unavailable");
    }

    if (!data.daily_forecast?.time?.length) {
      throw new Error("No forecast data received");
    }

    setForecast(data);
  } catch (err) {
    setForecast(null);
    setForecastError(err.message);
  }
}
async function fetchComparison(searchCity) {
  try {
    setComparisonError("");

    const response = await fetch(
      `${API_BASE}/api/compare?city=${encodeURIComponent(searchCity)}`
    );

    if (!response.ok) {
      throw new Error("Unable to compare forecasts");
    }

    const data = await response.json();

    setComparison(data);
  } catch (err) {
    setComparison(null);
    setComparisonError(err.message);
  }
}
async function fetchAlerts(searchCity) {
  try {
    setAlertsError("");

    const response = await fetch(
      `${API_BASE}/api/alerts?city=${encodeURIComponent(searchCity)}`
    );

    if (!response.ok) {
      throw new Error("Unable to retrieve alert status");
    }

    const data = await response.json();
    setAlerts(data);
  } catch (err) {
    setAlerts(null);
    setAlertsError(err.message);
  }
}

async function sendChatMessage(event) {
  event.preventDefault();

  if (!chatQuestion.trim() || chatLoading) return;

  const question = chatQuestion.trim();

  setChatMessages((previous) => [
    ...previous,
    { role: "user", text: question }
  ]);

  setChatQuestion("");
  setChatLoading(true);

  try {
    const response = await fetch(
      `${API_BASE}/api/chat?question=${encodeURIComponent(question)}&city=${encodeURIComponent(city)}`
    );

    if (!response.ok) {
      throw new Error("Unable to get a weather answer.");
    }

    const data = await response.json();

    setChatMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        text: data.answer,
        source: data.source,
        officialLink: data.official_link
      }
    ]);
  } catch (error) {
    setChatMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        text: error.message
      }
    ]);
  } finally {
    setChatLoading(false);
  }
}

  async function fetchWeather(searchCity = city) {
    const trimmedCity = searchCity.trim();

    if (!trimmedCity) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/weather?city=${encodeURIComponent(trimmedCity)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to retrieve weather data.");
      }

      if (!data.current_weather || !data.location) {
        throw new Error("The weather service returned incomplete data.");
      }

      setWeather(data);
      setCity(data.location.city);
      await fetchForecast(data.location.city);
      await fetchComparison(data.location.city);
      await fetchAlerts(data.location.city);
      await fetchClimate(data.location.city);
    } catch (err) {
      setError(err.message || "Could not connect to WeatherGPT backend.");
    } finally {
      setLoading(false);
    }
  }

  const fetchClimate = async (searchCity = city) => {
    try {
      setClimateLoading(true);
      setClimateError("");

      const response = await fetch(
        `${API_BASE}/api/climate?city=${encodeURIComponent(searchCity)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to fetch historical climate data."
        );
      }

      setClimateData(data);
    } catch (err) {
      setClimateError(err.message);
    } finally {
      setClimateLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather("Chennai");
  }, []);
const downloadWeatherReport = () => {
  if (!weather || !forecast) return;

  const rows = [
    ["WeatherGPT Report"],
    ["City", weather.location?.city],
    ["Country", weather.location?.country],
    ["Temperature (°C)", current?.temperature_2m],
    ["Humidity (%)", current?.relative_humidity_2m],
    [],
    ["Date", "Maximum Temperature", "Minimum Temperature", "Rain Probability"]
  ];

  forecast.daily_forecast.time.forEach((date, index) => {
    rows.push([
      date,
      forecast.daily_forecast.temperature_2m_max[index],
      forecast.daily_forecast.temperature_2m_min[index],
      forecast.daily_forecast.precipitation_probability_max[index]
    ]);
  });

  const csv = rows
    .map(row => row.map(value => `"${value ?? ""}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "WeatherGPT_Report.csv";
  link.click();

  URL.revokeObjectURL(url);
};
  const current = weather?.current_weather;
  const units = weather?.units;

const chartData =
  comparison?.comparison?.ecmwf_ifs &&
  comparison?.comparison?.ncep_gfs_global
    ? comparison.comparison.ecmwf_ifs.time.map((date, index) => ({
        date: new Date(date + "T00:00:00").toLocaleDateString(
          "en-IN",
          { day: "numeric", month: "short" }
        ),
        ecmwf:
          comparison.comparison.ecmwf_ifs.temperature_2m_max[index],
        gfs:
          comparison.comparison.ncep_gfs_global.temperature_2m_max[index]
      }))
    : [];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">W</div>
          <div>
            <h2>WeatherGPT</h2>
            <span>WEATHER INTELLIGENCE</span>
          </div>
        </div>
        <div className="language-switch">
  <button
    className={language === "en" ? "active" : ""}
    onClick={() => setLanguage("en")}
  >
    English
  </button>

  <button
    className={language === "ta" ? "active" : ""}
    onClick={() => setLanguage("ta")}
  >
    தமிழ்
  </button>
</div>
        <div className="connection-status">
          <span className="status-dot"></span>
          Weather service
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome">
          <p className="eyebrow">{t.title} </p>
          <h1>Understand the weather.<br />
            <span>Stay one step ahead.</span>
          </h1>
          <p className="welcome-description">
            Explore current weather conditions with data from
            reliable meteorological sources.
          </p>
        </section>

       <section className="search-section">
  <form
    className="search-form"
    onSubmit={(event) => {
      event.preventDefault();
      fetchWeather();
    }}
  >
    <span className="search-icon">⌕</span>

    <input
      type="text"
      value={city}
      onChange={(event) => setCity(event.target.value)}
      placeholder="Search a city..."
      aria-label="City name"
    />

    <button type="submit" disabled={loading}>
      {loading ? "Loading..." : t.search}
    </button>
  </form>

  <button
    type="button"
    className="download-button"
    onClick={downloadWeatherReport}
    disabled={!weather || !forecast}
  >
    ⬇ Download Weather Report
  </button>
</section>

        {loading && (
          <div className="message-card">
            <div className="loader"></div>
            <p>Fetching weather information...</p>
          </div>
        )}

        {error && !loading && (
          <div className="error-card" role="alert">
            <strong>Weather data unavailable</strong>
            <p>{error}</p>
            <button onClick={() => fetchWeather()}>
              Try again
            </button>
          </div>
        )}

        {weather && current && !loading && (
          <>
            <section className="weather-hero">
              <div className="weather-location">
                <div>
                  <p className="eyebrow">{t.current}</p>
                  <h2>{weather.location.city}</h2>
                  <p>{weather.location.country || "Location found"}</p>
                </div>
                <div className="weather-symbol">
                  {current.weather_code === 0 ? "☀️" : "🌤️"}
                </div>
              </div>

              <div className="temperature">
                {current.temperature_2m}
                <span>{units.temperature_2m}</span>
              </div>

              <h3>{getWeatherDescription(current.weather_code)}</h3>

              <p className="feels-like">
                Feels like {current.apparent_temperature}
                {units.apparent_temperature}
              </p>

              <div className="weather-footer">
                <span>Source: {weather.source}</span>
                <span>Updated: {current.time}</span>
              </div>
            </section>

            <section className="metrics-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">WEATHER BREAKDOWN</p>
                  <h2>Atmospheric conditions</h2>
                </div>
              </div>

              <div className="metrics-grid">
                <WeatherMetric
                  icon="💧"
                  label="Humidity"
                  value={current.relative_humidity_2m}
                  unit={units.relative_humidity_2m}
                />

                <WeatherMetric
                  icon="🌬️"
                  label="Wind speed"
                  value={current.wind_speed_10m}
                  unit={units.wind_speed_10m}
                />

                <WeatherMetric
                  icon="🌧️"
                  label="Precipitation"
                  value={current.precipitation}
                  unit={units.precipitation}
                />

                <WeatherMetric
                  icon="🌡️"
                  label="Feels like"
                  value={current.apparent_temperature}
                  unit={units.apparent_temperature}
                />
              </div>
            </section>

           
<section className="evidence-card">
  <div>
    <p className="eyebrow">DATA PROVENANCE</p>
    <h3>Where does this information come from?</h3>
    <p>
      Current weather data is retrieved through the
      WeatherGPT backend from Open-Meteo.
    </p>
    <p className="data-freshness">
      <span className="freshness-dot"></span>
      Last retrieved:{" "}
      {weather.updated_at
        ? new Date(weather.updated_at).toLocaleString("en-IN")
        : "Timestamp unavailable"}
    </p>
  </div>

  <div className="source-tag">
    ✓ {weather.source}
  </div>
</section>

          </>
        )}

<section className="forecast-section">
<h2>{t.forecast}</h2>
  {forecastError && (
    <p className="error-message">{forecastError}</p>
  )}

  {forecast ? (
    <div className="forecast-grid">
      {forecast.daily_forecast.time.map((date, index) => (
        <div className="forecast-card" key={date}>
          <h3>
            {new Date(date + "T00:00:00").toLocaleDateString(
              "en-IN",
              {
                weekday: "short",
                day: "numeric",
                month: "short",
              }
            )}
          </h3>

          <p>
            {getWeatherDescription(
              forecast.daily_forecast.weather_code[index]
            )}
          </p>

          <div className="forecast-temperatures">
            <strong>
              {forecast.daily_forecast.temperature_2m_max[index]}°
            </strong>

            <span>
              {forecast.daily_forecast.temperature_2m_min[index]}°
            </span>
          </div>

          <p>
            Rain probability:{" "}
            {forecast.daily_forecast.precipitation_probability_max[index] ?? "N/A"}%
          </p>
        </div>
      ))}
    </div>
  ) : (
    !forecastError && <p>Loading five-day forecast...</p>
  )}
</section>
{/* Forecast Intelligence */}
<section className="forecast-section">
  <h2>Forecast Intelligence</h2>
  <p>Comparing two numerical weather prediction models</p>

  {comparisonError && (
    <p className="error-message">{comparisonError}</p>
  )}

  {!comparison && !comparisonError && (
    <p>Loading model comparison...</p>
  )}

  {comparison && (
    <>
      <div className="model-grid">
        {Object.entries(comparison.comparison).map(([model, data]) => (
          <div className="forecast-card" key={model}>
            <h3>
              {model === "ecmwf_ifs" ? "ECMWF Model" : "GFS Model"}
            </h3>

            <p>Five-day maximum temperatures</p>

            {data.time.map((date, index) => (
              <p key={date}>
                {date}: {data.temperature_2m_max[index]}°C
              </p>
            ))}
          </div>
        ))}
      
</div>

{/* Interactive Model Comparison Chart */}
<div className="temperature-chart">
  <h3>5-Day Temperature Comparison</h3>
  <p>ECMWF vs GFS · Maximum temperature (°C) · Zoomed Y-axis</p>

  {chartData.length > 0 ? (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart
        data={chartData}
        margin={{ top: 15, right: 20, left: 0, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#294765" />
        <XAxis dataKey="date" stroke="#91a7c1" />
        <YAxis
          stroke="#91a7c1"
          domain={["auto", "auto"]}
          unit="°C"
        />
        <Tooltip
          contentStyle={{
            background: "#102238",
            border: "1px solid #38bdf8",
            borderRadius: "10px",
            color: "#ffffff"
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="ecmwf"
          name="ECMWF"
          stroke="#38bdf8"
          strokeWidth={3}
          dot={{ r: 5 }}
          activeDot={{ r: 8 }}
        />
        <Line
          type="monotone"
          dataKey="gfs"
          name="GFS"
          stroke="#a78bfa"
          strokeWidth={3}
          dot={{ r: 5 }}
          activeDot={{ r: 8 }}
        />
      </LineChart>
    </ResponsiveContainer>
  ) : (
    <p>Waiting for comparison data...</p>
  )}
</div>


<div className="analysis-grid">
  {comparison.analysis.map((day) => (
    <div className="analysis-card" key={day.date}>
      <div className="analysis-card-header">
        <div>
          <span className="analysis-label">DAILY MODEL ANALYSIS</span>
          <h3>{day.date}</h3>
        </div>

        <span
          className={`agreement-status ${day.agreement
            .toLowerCase()
            .replace(/\s+/g, "-")}`}
        >
          {day.agreement} Agreement
        </span>
      </div>

      <div className="temperature-difference">
        <span>Maximum temperature difference</span>
        <strong>{day.temperature_difference}°C</strong>
      </div>

      <div className="rain-comparison">
        <div className="rain-model">
          <span>ECMWF</span>
          <strong>{day.ecmwf_rain_probability}%</strong>
        </div>

        <div className="rain-model">
          <span>GFS</span>
          <strong>{day.gfs_rain_probability}%</strong>
        </div>
      </div>

      <div className="rain-difference">
        <span>Rain probability difference</span>
        <strong>{day.rain_probability_difference} percentage points</strong>
      </div>
    </div>
  ))}
</div>


{/* Data Quality and Reliability Panel */}
<div className="reliability-panel">
  <div className="reliability-heading">
    <div>
      <span className="analysis-label">DATA QUALITY</span>
      <h3>Data Quality & Reliability</h3>
      <p>Transparency about the information used by WeatherGPT.</p>
    </div>
  </div>

  <div className="reliability-grid">
    <div className="reliability-item">
      <span className="reliability-icon">✓</span>
      <div>
        <strong>Weather source</strong>
        <p>{comparison.source}</p>
      </div>
    </div>

    <div className="reliability-item">
      <span className="reliability-icon">↔</span>
      <div>
        <strong>Model comparison</strong>
        <p>ECMWF and GFS data available</p>
      </div>
    </div>

    <div className="reliability-item">
      <span className="reliability-icon">!</span>
      <div>
        <strong>Official warnings</strong>
        <p>IMD API integration pending</p>
      </div>
    </div>

    <div className="reliability-item">
      <span className="reliability-icon">i</span>
      <div>
        <strong>Interpretation</strong>
        <p>Model agreement does not guarantee forecast accuracy.</p>
      </div>
    </div>
  </div>
</div>

      <p className="feels-like">
        Source: {comparison.source}
      </p>

      <p className="feels-like">
        {comparison.note}
      </p>
    </>
  )}
</section>

{/* Interactive Weather Map */}
<section className="forecast-section">
  <h2>{t.map}</h2>
  <p>Explore the geographical location of the selected weather data.</p>
  {forecast?.daily_forecast?.time && (
  <div className="map-day-selector">
    {forecast.daily_forecast.time.map((date, index) => (
      <button
        key={date}
        className={
          selectedForecastDay === index ? "active" : ""
        }
        onClick={() => setSelectedForecastDay(index)}
      >
        {new Date(date + "T00:00:00").toLocaleDateString(
          "en-IN",
          { day: "numeric", month: "short" }
        )}
      </button>
    ))}
  </div>
)}

  {weather?.location && (
<WeatherMap
windSpeed={
  forecast?.daily_forecast?.wind_speed_10m_max?.[
    selectedForecastDay
  ]
}
  latitude={weather.location.latitude}
  longitude={weather.location.longitude}
  city={weather.location.city}
precipitationProbability={
  forecast?.daily_forecast?.precipitation_probability_max?.[
    selectedForecastDay
  ]
}
forecastDate={
  forecast?.daily_forecast?.time?.[selectedForecastDay]
}
/>
  )}
</section>
{/* Weather Advisory */}
<section className="forecast-section">
  <h2>{language === "ta" ? "வானிலை ஆலோசனை" : "Weather Advisory"}</h2>
  <p>
  {language === "ta"
    ? "தற்போதைய வானிலை தரவின் அடிப்படையிலான பரிந்துரைகள்"
    : "Location-based recommendations from current weather data"}
</p>

  <div className="forecast-grid">
    {getWeatherAdvisory().map((advisory, index) => (
      <div className="forecast-card" key={index}>
        <h3>
          {advisory.level === "warning" ? "⚠️ Caution" : "✅ Normal"}
        </h3>
        <p>{advisory.message}</p>
      </div>
    ))}
  </div>

  <p className="feels-like">
    These are automated recommendations, not official IMD warnings.
  </p>
</section>
{/* Official Weather Alerts */}

{/* Historical Climate Analysis */}
<section className="forecast-section climate-section">
  <h2>{t.climate}</h2>
  <p>Monthly temperature and rainfall trends for 2025</p>

  {climateLoading && (
    <p>Loading historical climate data...</p>
  )}

  {climateError && (
    <p className="error-message">{climateError}</p>
  )}

  {climateData?.monthly_climate && (
    <>
      <div className="climate-grid">
        {climateData.monthly_climate.map((month) => (
          <div className="forecast-card climate-card" key={month.month}>
            <h3>
              {new Date(month.month + "-01T00:00:00").toLocaleDateString(
                "en-IN",
                { month: "long" }
              )}
            </h3>

            <p>
              Average temperature:{" "}
              <strong>{month.average_temperature ?? "N/A"}°C</strong>
            </p>

            <p>
              Highest: {month.maximum_temperature ?? "N/A"}°C
            </p>

            <p>
              Lowest: {month.minimum_temperature ?? "N/A"}°C
            </p>

            <p>
              Total rainfall: {month.total_rainfall} mm
            </p>
          </div>
        ))}
      </div>

      <p className="feels-like">
        Source: {climateData.source} · {climateData.data_type}
      </p>

      <p className="feels-like">
        {climateData.note}
      </p>
    </>
  )}
</section>

<section className="forecast-section">
  <h2>{t.alerts}</h2>

  {alertsError && (
    <p className="error-message">{alertsError}</p>
  )}

  {!alerts && !alertsError && (
    <p>Checking official alert status...</p>
  )}

  {alerts && (
    <div className="forecast-card">
      <h3>
        {alerts.status === "official_source_pending"
          ? "IMD Integration Pending"
          : "Official Alert Status"}
      </h3>

      <p>Location: {alerts.location}</p>

      <p>{alerts.message}</p>

      <p>Source: {alerts.source}</p>

      <a
        href={alerts.official_source}
        target="_blank"
        rel="noopener noreferrer"
      >
        Visit Official IMD Website ↗
      </a>
    </div>
  )}
</section>


{/* WeatherGPT Conversational Assistant */}
<section className="forecast-section chat-section">
  <div className="chat-heading">
    <div>
      <h2>{t.chat}</h2>
      <p>Your weather intelligence assistant</p>
    </div>
    <button
      type="button"
      onClick={() => setChatMessages([])}
      disabled={chatMessages.length === 0}
    >
      Clear chat
    </button>
  </div>

  <div className="suggested-questions">
    {[
      "What is the current temperature?",
      "What is the five-day forecast?",
      "Compare ECMWF and GFS models.",
      "Are there any official weather warnings?"
    ].map((question) => (
      <button
        key={question}
        type="button"
        onClick={() => setChatQuestion(question)}
      >
        {question}
      </button>
    ))}
  </div>

  <div className="chat-messages">
    {chatMessages.length === 0 && (
      <div className="forecast-card">
        <h3>Welcome to WeatherGPT!</h3>
        <p>Choose a suggested question or type your own.</p>
      </div>
    )}

    {chatMessages.map((message, index) => (
      <div
        key={index}
        className={`forecast-card chat-message ${message.role}`}
      >
        <strong>
          {message.role === "user" ? "You" : "WeatherGPT"}
        </strong>
        <p style={{ whiteSpace: "pre-line" }}>{message.text}</p>

        {message.source && (
          <small className="chat-source">
            Data source: {message.source}
          </small>
        )}

        {message.officialLink && (
          <p>
            <a
              href={message.officialLink}
              target="_blank"
              rel="noreferrer"
            >
              Visit official IMD website
            </a>
          </p>
        )}
      </div>
    ))}

    {chatLoading && (
      <div className="forecast-card assistant">
        WeatherGPT is checking the latest data...
      </div>
    )}
  </div>

<form className="chat-form" onSubmit={sendChatMessage}>
  <input
    type="text"
    value={chatQuestion}
    onChange={(event) => setChatQuestion(event.target.value)}
    placeholder="Ask WeatherGPT about the weather..."
  />

  <button
    type="button"
    className="voice-button"
    title="Speak your question"
    onClick={() => {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        alert("Voice input is not supported. Try Chrome.");
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.lang = language === "ta" ? "ta-IN" : "en-IN";

      recognition.onresult = (event) => {
        setChatQuestion(event.results[0][0].transcript);
      };

      recognition.start();
    }}
  >
    🎤
  </button>

  <button type="submit" disabled={chatLoading}>
    {chatLoading ? "Asking..." : "Send"}
  </button>
</form>

  <p className="chat-disclaimer">
    Data-backed, rule-based prototype. Not an AI language model yet.
    Official warning integration is pending approval.
  </p>
</section>



      </main>

      <footer className="footer">
        <p>WeatherGPT · Evidence-driven weather intelligence</p>
        <p>Weather information is subject to source availability and updates.</p>
      </footer>
    </div>
  );
}

export default App;
