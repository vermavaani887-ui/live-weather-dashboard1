
const API = {
    geo: "https://geocoding-api.open-meteo.com/v1/search",
    weather: "https://api.open-meteo.com/v1/forecast"
};

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherContent = document.getElementById("weatherContent");

function showMessage(text) {
    message.textContent = text;
}

function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if ([1, 2].includes(code)) return "🌤️";
    if (code === 3) return "☁️";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "🌧️";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";
    return "🌡️";
}

function getDescription(code) {
    const descriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Foggy",
        51: "Light drizzle",
        61: "Light rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Light snowfall",
        80: "Rain showers",
        95: "Thunderstorm"
    };

    return descriptions[code] || "Weather conditions";
}

async function getWeather(city) {
    try {
        showMessage("Loading weather data...");
        weatherContent.classList.add("hidden");
        searchBtn.disabled = true;

        const geoResponse = await fetch(
            `${API.geo}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = geoData.results[0];

        const weatherResponse = await fetch(
            `${API.weather}?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const data = await weatherResponse.json();

        displayWeather(location, data);

        showMessage("");

    } catch (error) {
        showMessage(error.message || "Something went wrong. Please try again.");
    } finally {
        searchBtn.disabled = false;
    }
}

function displayWeather(location, data) {
    const current = data.current;

    document.getElementById("cityName").textContent =
        `${location.name}, ${location.country}`;

    document.getElementById("date").textContent =
        new Date(current.time).toLocaleString();

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("description").textContent =
        getDescription(current.weather_code);

    document.getElementById("weatherIcon").textContent =
        getWeatherIcon(current.weather_code);

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("feels").textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    const forecast = document.getElementById("forecast");
    forecast.innerHTML = "";

    data.daily.time.forEach((day, index) => {
        const date = new Date(day + "T12:00:00");

        const card = document.createElement("div");
        card.className = "forecast-card";

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const icon = getWeatherIcon(data.daily.weather_code[index]);

        card.innerHTML = `
            <h4>${dayName}</h4>
            <div class="icon">${icon}</div>
            <p>${Math.round(data.daily.temperature_2m_max[index])}°C</p>
            <p>${Math.round(data.daily.temperature_2m_min[index])}°C</p>
        `;

        forecast.appendChild(card);
    });

    weatherContent.classList.remove("hidden");
}

function searchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        showMessage("Please enter a city name.");
        weatherContent.classList.add("hidden");
        return;
    }

    if (!/^[\p{L}\s.'-]+$/u.test(city)) {
        showMessage("Please enter a valid city name.");
        weatherContent.classList.add("hidden");
        return;
    }

    getWeather(city);
}

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});

// Debounced input validation
let debounceTimer;

cityInput.addEventListener("input", function() {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
        if (!cityInput.value.trim()) {
            showMessage("");
        }
    }, 400);
});

// Default city
getWeather("Dehradun");
