const API_KEY = "3fdc5b26d4b8105f9f8ee4449832de9b";
const cityInput = document.querySelector(".city-input");
const searchButton = document.querySelector(".search-btn");
const locationButton = document.querySelector(".location-btn");
const currentWeatherDiv = document.querySelector(".current-weather");
const weatherCardsDiv = document.querySelector(".weather-cards");

const createWeatherCard = (cityName, weatherItem, isMainCard) => {
  const { dt_txt, main, wind, weather } = weatherItem;
  const date = dt_txt.split(" ")[0];

  return isMainCard
    ? `<div class="details">
            <h2>${cityName} (${date})</h2>
            <h6>Temperature: ${(main.temp - 273.15).toFixed(2)}°C</h6>
            <h6>Wind: ${wind.speed} M/S</h6>
            <h6>Humidity: ${main.humidity}%</h6>
        </div>
        <div class="icon">
            <img src="https://openweathermap.org/img/wn/${
              weather[0].icon
            }@4x.png" alt="weather-icon">
            <h6>${weather[0].description}</h6>
        </div>`
    : `<li class="card">
            <h3>(${date})</h3>
            <img src="https://openweathermap.org/img/wn/${
              weather[0].icon
            }@4x.png" alt="weather-icon">
            <h6>Temp: ${(main.temp - 273.15).toFixed(2)}°C</h6>
            <h6>Wind: ${wind.speed} M/S</h6>
            <h6>Humidity: ${main.humidity}%</h6>
        </li>`;
};

const fetchWeatherData = (url, errorMessage) => {
  return fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.statusText}`);
      }
      return response.json();
    })
    .catch(() => {
      alert(errorMessage);
      throw new Error(errorMessage);
    });
};

const getWeatherDetails = (cityName, latitude, longitude) => {
  const WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}`;

  fetchWeatherData(
    WEATHER_API_URL,
    "An error occurred while fetching the weather forecast!"
  )
    .then((data) => {
      const uniqueForecastDays = [];
      const fiveDaysForecast = data.list.filter((forecast) => {
        const forecastDate = new Date(forecast.dt_txt).getDate();
        return (
          !uniqueForecastDays.includes(forecastDate) &&
          uniqueForecastDays.push(forecastDate)
        );
      });

      cityInput.value = "";
      currentWeatherDiv.innerHTML = "";
      weatherCardsDiv.innerHTML = "";

      fiveDaysForecast.forEach((weatherItem, index) => {
        const html = createWeatherCard(cityName, weatherItem, index === 0);
        index === 0
          ? currentWeatherDiv.insertAdjacentHTML("beforeend", html)
          : weatherCardsDiv.insertAdjacentHTML("beforeend", html);
      });
    })
    .catch((error) => {
      console.error("Error fetching weather data:", error);
    });
};

const getCityCoordinates = () => {
  const cityName = cityInput.value.trim();
  if (cityName === "") return;

  const API_URL = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`;

  fetchWeatherData(API_URL, `No coordinates found for ${cityName}`)
    .then((data) => {
      const { lat, lon, name } = data[0];
      getWeatherDetails(name, lat, lon);
    })
    .catch((error) => {
      console.error("Error fetching coordinates:", error);
    });
};

const getUserCoordinates = () => {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      const API_URL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`;
      fetchWeatherData(
        API_URL,
        "An error occurred while fetching the city name!"
      ).then((data) => {
        const { name } = data[0];
        getWeatherDetails(name, latitude, longitude);
      });
    },
    (error) => {
      const errorMessage =
        error.code === error.PERMISSION_DENIED
          ? "Geolocation request denied. Please reset location permission to grant access again."
          : "Geolocation request error. Please reset location permission.";
      alert(errorMessage);
      console.error(errorMessage);
    }
  );
};

locationButton.addEventListener("click", getUserCoordinates);
searchButton.addEventListener("click", getCityCoordinates);
cityInput.addEventListener(
  "keyup",
  (e) => e.key === "Enter" && getCityCoordinates()
);
