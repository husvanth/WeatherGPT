
import requests

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone


app = FastAPI(
    title="WeatherGPT API",
    description="Weather Intelligence Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to WeatherGPT",
        "status": "running"
    }
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "WeatherGPT"
    }


@app.get("/api/weather")
def get_weather(city: str = "Chennai"):
    try:
        # Step 1: Find the city's coordinates
        geo_response = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={
                "name": city,
                "count": 1,
                "language": "en",
                "format": "json"
            },
            timeout=15
        )
        geo_response.raise_for_status()
        geo_data = geo_response.json()

        if not geo_data.get("results"):
            raise HTTPException(
                status_code=404,
                detail="City not found"
            )

        location = geo_data["results"][0]
        latitude = location["latitude"]
        longitude = location["longitude"]

        # Step 2: Fetch current weather
        weather_response = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": latitude,
                "longitude": longitude,
                "current": (
                    "temperature_2m,"
                    "relative_humidity_2m,"
                    "apparent_temperature,"
                    "precipitation,"
                    "weather_code,"
                    "wind_speed_10m"
                ),
                "timezone": "auto"
            },
            timeout=15
        )
        weather_response.raise_for_status()
        weather_data = weather_response.json()

        # Step 3: Return structured weather data
        return {
            "location": {
                "city": location["name"],
                "country": location.get("country"),
                "latitude": latitude,
                "longitude": longitude
            },
            "current_weather": weather_data["current"],
            "units": weather_data["current_units"],
            "source": "Open-Meteo",
            "updated_at": datetime.now(timezone.utc).isoformat()
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Weather service is temporarily unavailable"
        )
    
@app.get("/api/forecast")
def get_forecast(city: str = "Chennai"):
    try:
        # Step 1: Find city coordinates
        geo_response = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={
                "name": city,
                "count": 1,
                "language": "en",
                "format": "json"
            },
            timeout=15
        )

        geo_response.raise_for_status()
        geo_data = geo_response.json()

        if not geo_data.get("results"):
            raise HTTPException(
                status_code=404,
                detail="City not found"
            )

        location = geo_data["results"][0]

        latitude = location["latitude"]
        longitude = location["longitude"]

        # Step 2: Request five days of forecast data
        forecast_response = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": latitude,
                "longitude": longitude,
               "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max",
                
                "forecast_days": 5,
                "timezone": "auto"
            },
            timeout=15
        )

        forecast_response.raise_for_status()
        forecast_data = forecast_response.json()

        # Step 3: Return structured forecast
        return {
            "location": {
                "city": location["name"],
                "country": location.get("country")
            },
            "daily_forecast": forecast_data["daily"],
            "units": forecast_data["daily_units"],
            "source": "Open-Meteo"
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Forecast service is temporarily unavailable"
        )


@app.get("/api/climate")
def get_climate(city: str = "Chennai"):
    from collections import defaultdict

    try:
        # Step 1: Find city coordinates
        geo_response = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={
                "name": city,
                "count": 1,
                "language": "en",
                "format": "json"
            },
            timeout=15
        )

        geo_response.raise_for_status()
        geo_data = geo_response.json()

        if not geo_data.get("results"):
            raise HTTPException(
                status_code=404,
                detail="City not found"
            )

        location = geo_data["results"][0]

        latitude = location["latitude"]
        longitude = location["longitude"]

        # Step 2: Request historical climate data
        climate_response = requests.get(
            "https://archive-api.open-meteo.com/v1/archive",
            params={
                "latitude": latitude,
                "longitude": longitude,
                "start_date": "2025-01-01",
                "end_date": "2025-12-31",
                "daily": (
                    "temperature_2m_mean,"
                    "temperature_2m_max,"
                    "temperature_2m_min,"
                    "precipitation_sum"
                ),
                "timezone": "auto",
                "models": "era5"
            },
            timeout=30
        )

        climate_response.raise_for_status()
        climate_data = climate_response.json()

        # Step 3: Group daily data by month
        daily = climate_data["daily"]

        monthly_data = defaultdict(lambda: {
            "temperatures": [],
            "maximum_temperatures": [],
            "minimum_temperatures": [],
            "rainfall": 0
        })

        for i, date in enumerate(daily["time"]):
            month = date[:7]

            mean_temp = daily["temperature_2m_mean"][i]
            max_temp = daily["temperature_2m_max"][i]
            min_temp = daily["temperature_2m_min"][i]
            rainfall = daily["precipitation_sum"][i]

            if mean_temp is not None:
                monthly_data[month]["temperatures"].append(mean_temp)

            if max_temp is not None:
                monthly_data[month]["maximum_temperatures"].append(max_temp)

            if min_temp is not None:
                monthly_data[month]["minimum_temperatures"].append(min_temp)

            if rainfall is not None:
                monthly_data[month]["rainfall"] += rainfall

        # Step 4: Calculate monthly summaries
        monthly_summary = []

        for month, values in sorted(monthly_data.items()):
            temperatures = values["temperatures"]
            maximums = values["maximum_temperatures"]
            minimums = values["minimum_temperatures"]

            monthly_summary.append({
                "month": month,
                "average_temperature": (
                    round(sum(temperatures) / len(temperatures), 1)
                    if temperatures else None
                ),
                "maximum_temperature": (
                    round(max(maximums), 1) if maximums else None
                ),
                "minimum_temperature": (
                    round(min(minimums), 1) if minimums else None
                ),
                "total_rainfall": round(values["rainfall"], 1)
            })

        # Step 5: Return monthly climate information
        return {
            "location": {
                "city": location["name"],
                "country": location.get("country"),
                "latitude": latitude,
                "longitude": longitude
            },
            "monthly_climate": monthly_summary,
            "units": climate_data.get("daily_units"),
            "period": "2025",
            "data_type": "ERA5 reanalysis",
            "source": "Open-Meteo Historical Weather API",
            "note": (
                "Historical reanalysis data, not direct "
                "local weather-station observations."
            )
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Historical climate service is temporarily unavailable"
        )

@app.get("/api/compare")
def compare_forecasts(city: str = "Chennai"):
    try:
        # Find city coordinates
        geo_response = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={
                "name": city,
                "count": 1,
                "language": "en",
                "format": "json"
            },
            timeout=15
        )
        geo_response.raise_for_status()
        geo_data = geo_response.json()

        if not geo_data.get("results"):
            raise HTTPException(
                status_code=404,
                detail="City not found"
            )

        location = geo_data["results"][0]
        latitude = location["latitude"]
        longitude = location["longitude"]

        # Fetch two weather models
        models = ["ecmwf_ifs", "ncep_gfs_global"]
        results = {}

        for model in models:
            response = requests.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": latitude,
                    "longitude": longitude,
                    "daily": (
                        "temperature_2m_max,"
                        "temperature_2m_min,"
                        "precipitation_probability_max"
                    ),
                    "forecast_days": 5,
                    "timezone": "auto",
                    "models": model
                },
                timeout=20
            )

            response.raise_for_status()
            data = response.json()
            results[model] = data["daily"]

        # Analyze model differences
        ecmwf = results["ecmwf_ifs"]
        gfs = results["ncep_gfs_global"]

        analysis = []

        for index, date in enumerate(ecmwf["time"]):
            ecmwf_temp = ecmwf["temperature_2m_max"][index]
            gfs_temp = gfs["temperature_2m_max"][index]

            difference = round(abs(ecmwf_temp - gfs_temp), 1)

            if difference <= 1:
                agreement = "High agreement"
            elif difference <= 2:
                agreement = "Moderate agreement"
            else:
                agreement = "Low agreement"

            ecmwf_rain = ecmwf["precipitation_probability_max"][index]
            gfs_rain = gfs["precipitation_probability_max"][index]

            analysis.append({
                "date": date,
                "temperature_difference": difference,
                "agreement": agreement,
                "ecmwf_rain_probability": ecmwf_rain,
                "gfs_rain_probability": gfs_rain,
                "rain_probability_difference": abs(
                    ecmwf_rain - gfs_rain
                )
            })

        return {
            "location": location["name"],
            "comparison": results,
            "analysis": analysis,
            "source": "Open-Meteo",
            "note": (
                "Comparison of two numerical weather prediction models. "
                "Differences do not establish which forecast is more accurate."
            )
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Forecast comparison service is unavailable"
        )


@app.get("/api/alerts")
def get_weather_alerts(city: str = "Chennai"):
    return {
        "location": city,
        "status": "official_source_pending",
        "alerts": [],
        "source": "India Meteorological Department (IMD)",
        "message": (
            "Direct IMD API access is pending approval. "
            "Please check the official IMD website for current warnings."
        ),
        "official_source": "https://mausam.imd.gov.in/"
    }



@app.get("/api/chat")
def weather_chat(question: str, city: str = "Chennai"):
    question_lower = " ".join(question.lower().split())

    # Detect Tamil questions
    is_tamil = any("\u0B80" <= char <= "\u0BFF" for char in question)

    base_url = "http://127.0.0.1:8000"

    def get_data(endpoint, timeout=20):
        response = requests.get(
            f"{base_url}{endpoint}",
            params={"city": city},
            timeout=timeout
        )
        response.raise_for_status()
        return response.json()

    def make_result(answer, source, intent, location=None, official_link=None):
        result = {
            "question": question,
            "location": location or city,
            "answer": answer,
            "source": source,
            "intent": intent,
            "language": "ta" if is_tamil else "en",
            "ai_status": "rule_based_no_llm"
        }

        if official_link:
            result["official_link"] = official_link

        return result

    # 1. Forecast model comparison
    comparison_keywords = [
        "compare", "comparison", "ecmwf", "gfs",
        "model agreement", "model difference",
        "ஒப்பிடு", "ஒப்பீடு", "வேறுபாடு", "மாதிரிகள்"
    ]

    # 2. Official alerts
    alert_keywords = [
        "alert", "warning", "danger", "cyclone",
        "flood", "storm", "official warning",
        "எச்சரிக்கை", "புயல்", "வெள்ளம்",
        "சூறாவளி", "ஆபத்து"
    ]

    # 3. Forecast and rainfall
    forecast_keywords = [
        "forecast", "rain", "rainfall", "tomorrow",
        "next five days", "next 5 days",
        "முன்னறிவிப்பு", "மழை", "நாளை",
        "அடுத்த ஐந்து", "அடுத்த 5", "வரும் நாட்கள்"
    ]

    # 4. Current weather
    current_keywords = [
        "temperature", "hot", "humidity", "wind",
        "current weather", "weather now", "feels like",
        "weather", "வானிலை", "வெப்பநிலை",
        "வெப்பம்", "சூடு", "ஈரப்பதம்",
        "காற்று", "தற்போதைய", "இப்போது", "இன்று"
    ]

    try:
        # Model comparison
        if any(word in question_lower for word in comparison_keywords):
            data = get_data("/api/compare", 30)

            lines = []

            for item in data.get("analysis", []):
                lines.append(
                    f"{item['date']}: {item['agreement']}; "
                    f"temperature difference: "
                    f"{item['temperature_difference']}°C; "
                    f"rain probability difference: "
                    f"{item['rain_probability_difference']} percentage points."
                )

            if is_tamil:
                answer = (
                    f"{city}க்கான வானிலை மாதிரி ஒப்பீடு:\n"
                    + "\n".join(lines)
                    + "\nஇந்த வேறுபாடுகள் எந்த மாதிரி சிறந்தது "
                      "என்பதை உறுதிப்படுத்தாது."
                )
            else:
                answer = (
                    f"Forecast model comparison for {city}:\n"
                    + "\n".join(lines)
                    + "\nThese differences do not establish which "
                      "model is more accurate."
                )

            return make_result(
                answer, data["source"], "model_comparison",
                data.get("location")
            )

        # Official weather alerts
        if any(word in question_lower for word in alert_keywords):
            data = get_data("/api/alerts")

            if is_tamil and data.get("status") == "official_source_pending":
                answer = (
                    f"{city}க்கான அதிகாரப்பூர்வ IMD எச்சரிக்கை "
                    "இணைப்பு இன்னும் நிலுவையில் உள்ளது. "
                    "சமீபத்திய அதிகாரப்பூர்வ எச்சரிக்கைகளுக்கு "
                    "IMD இணையதளத்தைப் பார்க்கவும்."
                )
            elif is_tamil:
                answer = (
                    f"{city}க்கான அதிகாரப்பூர்வ எச்சரிக்கை நிலை: "
                    f"{data.get('status')}. {data.get('message', '')}"
                )
            else:
                answer = (
                    f"Official alert status for {city}: "
                    f"{data.get('status')}. {data.get('message', '')}"
                )

            return make_result(
                answer,
                data.get("source", "IMD"),
                "official_alert_status",
                data.get("location", city),
                data.get("official_source")
            )

        # Five-day forecast and rain
        if any(word in question_lower for word in forecast_keywords):
            data = get_data("/api/forecast")
            daily = data["daily_forecast"]

            lines = []

            for i, date in enumerate(daily["time"]):
                maximum = daily["temperature_2m_max"][i]
                minimum = daily["temperature_2m_min"][i]
                rain_values = daily.get("precipitation_probability_max", [])
                rain = rain_values[i] if i < len(rain_values) else "N/A"

                if is_tamil:
                    lines.append(
                        f"{date}: குறைந்த வெப்பநிலை {minimum}°C, "
                        f"அதிகபட்சம் {maximum}°C, "
                        f"மழை வாய்ப்பு {rain}%."
                    )
                else:
                    lines.append(
                        f"{date}: {minimum}°C to {maximum}°C, "
                        f"maximum precipitation probability: {rain}%."
                    )

            if is_tamil:
                answer = (
                    f"{city}க்கான ஐந்து நாள் வானிலை முன்னறிவிப்பு:\n"
                    + "\n".join(lines)
                )
            else:
                answer = (
                    f"Five-day forecast for {city}:\n"
                    + "\n".join(lines)
                )

            return make_result(
                answer, data["source"], "forecast",
                data["location"].get("city")
            )

        # Current weather
        if any(word in question_lower for word in current_keywords):
            data = get_data("/api/weather")
            current = data["current_weather"]

            temperature = current.get(
                "temperature", current.get("temperature_2m", "N/A")
            )
            humidity = current.get(
                "humidity", current.get("relative_humidity_2m", "N/A")
            )
            wind = current.get(
                "wind_speed", current.get("wind_speed_10m", "N/A")
            )
            feels_like = current.get("apparent_temperature", "N/A")

            if is_tamil:
                answer = (
                    f"{city}க்கான தற்போதைய வானிலை:\n"
                    f"வெப்பநிலை: {temperature}°C\n"
                    f"ஈரப்பதம்: {humidity}%\n"
                    f"காற்றின் வேகம்: {wind} km/h\n"
                    f"உணரப்படும் வெப்பநிலை: {feels_like}°C"
                )
            else:
                answer = (
                    f"Current weather in {city}:\n"
                    f"Temperature: {temperature}°C\n"
                    f"Humidity: {humidity}%\n"
                    f"Wind speed: {wind} km/h\n"
                    f"Feels like: {feels_like}°C"
                )

            return make_result(
                answer, data["source"], "current_weather",
                data["location"].get("city")
            )

        # Help and unsupported questions
        if is_tamil:
            answer = (
                "வணக்கம்! நான் WeatherGPT. "
                "வெப்பநிலை, ஈரப்பதம், காற்றின் வேகம், "
                "ஐந்து நாள் முன்னறிவிப்பு, மழை வாய்ப்பு, "
                "வானிலை மாதிரி ஒப்பீடு மற்றும் அதிகாரப்பூர்வ "
                "எச்சரிக்கை நிலை பற்றி கேட்கலாம்."
            )
        else:
            answer = (
                "Hello! I am WeatherGPT. Ask me about current "
                "temperature, humidity, wind speed, five-day "
                "forecasts, rain probability, model comparisons, "
                "or official alert integration status."
            )

        return make_result(answer, "WeatherGPT", "help")

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Weather data is currently unavailable."
        )
