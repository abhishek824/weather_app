const API_KEY = "f352884281209f91f3fa0f8c481c16ad";

let currentTempC = null;
let isCelsius = true;

const body = document.getElementById("appBody");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const errorMsg = document.getElementById("errorMsg");
const recentCities = document.getElementById("recentCities");
const unitToggle = document.getElementById("unitToggle");
const tempAlert = document.getElementById("tempAlert");


function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.remove("hidden");
}

function hideError() {
    errorMsg.classList.add("hidden");
}


async function fetchByCity(city) {
    hideError();

    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await res.json();

        if (data.cod !== 200) {
            showError("Invalid city name");
            return;
        }

        updateCurrentWeatherUI(data);

    } catch (err) {
        showError("Something went wrong. Please try again later.");
    }
}


function updateCurrentWeatherUI(data) {
    currentTempC = Math.floor(data.main.temp);

    document.getElementById("cityName").textContent = data.name;
    document.getElementById("date").textContent = new Date().toDateString();
    document.getElementById("humidity").textContent = data.main.humidity + " %";
    document.getElementById("wind").textContent = data.wind.speed + " m/s";
    document.getElementById("condition").textContent =
        data.weather[0].description;

    updateTempText();
}


function updateTempText() {
    document.getElementById("temp").textContent = isCelsius
        ? currentTempC + " °C"
        : (currentTempC * 9 / 5 + 32).toFixed(1) + " °F";
}

unitToggle.addEventListener("click", () => {
    isCelsius = !isCelsius;
    unitToggle.textContent = isCelsius ? "°F" : "°C";
    updateTempText();
});



searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) {
        showError("City name required");
        return;
    }
    fetchByCity(city);
});
