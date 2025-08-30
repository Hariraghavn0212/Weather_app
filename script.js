// Use your key (you can keep it here for quick demos)
const API_KEY = "ddeef30df614ffd087762f6d09d3e90e";

// ------ DOM refs ------
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const weatherResults = document.getElementById("weatherResults");
const errorBox = document.getElementById("errorMessage");
const errorText = document.getElementById("errorText");

const locationName = document.getElementById("locationName");
const mainWeatherIcon = document.getElementById("mainWeatherIcon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const visibility = document.getElementById("visibility");

// ------ helpers ------
function setLoading(isLoading) {
  const spinner = searchBtn.querySelector(".loading-spinner");
  const magnifier = searchBtn.querySelector(".search-icon");
  if (isLoading) {
    spinner.classList.remove("hidden");
    magnifier.classList.add("hidden");
    searchBtn.disabled = true;
  } else {
    spinner.classList.add("hidden");
    magnifier.classList.remove("hidden");
    searchBtn.disabled = false;
  }
}

function showError(msg) {
  errorText.textContent = msg;
  errorBox.classList.remove("hidden");
  weatherResults.classList.add("hidden");
}

function hideError() {
  errorBox.classList.add("hidden");
}

function emojiFor(weatherMain, iconCode = "") {
  // Map common conditions to a clean emoji set
  const map = {
    Thunderstorm: "⛈️",
    Drizzle: "🌦️",
    Rain: "🌧️",
    Snow: "❄️",
    Mist: "🌫️",
    Smoke: "🌫️",
    Haze: "🌫️",
    Dust: "🌫️",
    Fog: "🌫️",
    Sand: "🏜️",
    Ash: "🌋",
    Squall: "💨",
    Tornado: "🌪️",
    Clouds: "☁️",
    Clear: iconCode.endsWith("n") ? "🌙" : "☀️",
  };
  return map[weatherMain] ?? "🌤️";
}

function renderWeather(data) {
  // Fill UI
  const city = `${data.name}, ${data.sys?.country ?? ""}`.trim();
  const tempC = Math.round(data.main.temp);
  const feelsC = Math.round(data.main.feels_like);
  const desc = data.weather?.[0]?.description ?? "";
  const main = data.weather?.[0]?.main ?? "Clear";
  const iconCode = data.weather?.[0]?.icon ?? "";

  locationName.textContent = city;
  mainWeatherIcon.textContent = emojiFor(main, iconCode);
  temperature.textContent = `${tempC}°C`;
  description.textContent = desc;

  feelsLike.textContent = `${feelsC}°C`;
  humidity.textContent = `${data.main.humidity}%`;
  windSpeed.textContent = `${data.wind.speed} m/s`;
  visibility.textContent =
    typeof data.visibility === "number"
      ? `${(data.visibility / 1000).toFixed(1)} km`
      : "—";

  weatherResults.classList.remove("hidden");
  hideError();
}

async function fetchWeather(city) {
  setLoading(true);
  hideError();
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&appid=${API_KEY}&units=metric`;

    const res = await fetch(url);
    // Some errors come with 200 + cod !== 200 in JSON, some with HTTP 4xx
    let data = null;
    try {
      data = await res.json();
    } catch {
      // ignore JSON parse error; will fall through to generic message
    }

    if (!res.ok) {
      const message =
        data?.message?.toString() ||
        (res.status === 401
          ? "Invalid API key."
          : res.status === 404
          ? "City not found."
          : `Request failed (${res.status}).`);
      throw new Error(message);
    }

    if (data?.cod && Number(data.cod) !== 200) {
      throw new Error(data.message || "Unable to fetch weather.");
    }

    renderWeather(data);
  } catch (err) {
    showError(err.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
}

function onSearch() {
  const city = cityInput.value.trim();
  if (!city) {
    showError("Please enter a city name.");
    return;
  }
  fetchWeather(city);
}

// ------ events ------
searchBtn.addEventListener("click", onSearch);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") onSearch();
});

// Optional: focus the input on load
window.addEventListener("load", () => {
  cityInput.focus();
});
