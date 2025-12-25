const API_KEY = "f352884281209f91f3fa0f8c481c16ad";

const weatherIcons = {
    Clear: "sun.png",
    Clouds: "cloud.png",
    Rain: "rain.png",
    Drizzle: "rain.png",
    Thunderstorm: "storm.png",
    Snow: "snow.png",
    Mist: "fog.png",
    Fog: "fog.png",
    Haze: "fog.png"
};

function applyWeatherBackground(main) {
    let bg = "default.jpg";

    if (main === "Clear") bg = "sunny.jpg";
    else if (["Rain", "Drizzle", "Thunderstorm"].includes(main)) bg = "rain.jpg";
    else if (main === "Clouds") bg = "cloudy.jpg";
    else if (["Mist", "Fog", "Haze"].includes(main)) bg = "fog.jpg";

    body.style.backgroundImage =
        `url("./images/backgrounds/${bg}")`;
}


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

function saveCity(city) {
    let cities =
        JSON.parse(localStorage.getItem("cities")) || [];

    if (!cities.includes(city)) {
        cities.unshift(city);
        localStorage.setItem(
            "cities",
            JSON.stringify(cities.slice(0, 5))
        );
    }
    renderCities();
}

function renderCities() {
    const cities =
        JSON.parse(localStorage.getItem("cities")) || [];

    recentCities.innerHTML = "";
    if (cities.length === 0) return;

    recentCities.classList.remove("hidden");

    cities.forEach(city => {
        const opt = document.createElement("option");
        opt.value = city;
        opt.textContent = city;
        recentCities.appendChild(opt);
    });
}

recentCities.addEventListener("change", () => {
    fetchByCity(recentCities.value);
});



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
        fetchForecastByCity(city);

        updateCurrentWeatherUI(data);
        saveCity(city);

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

    applyWeatherBackground(data.weather[0].main);

    const icon =
        weatherIcons[data.weather[0].main] || "cloud.png";
    document.getElementById("weatherIcon").src =
        `./images/${icon}`;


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

async function fetchForecastByCity(city) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await res.json();

        const days = data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

        renderForecast(days);

    } catch (err) {
        showError("Unable to fetch forecast data");
    }
}


function renderForecast(list) {
    const container = document.getElementById("forecastContainer");
    container.innerHTML = "";

    list.forEach(day => {
        const card = document.createElement("div");
        card.className =
            "bg-white/70 backdrop-blur rounded-xl p-4 text-center shadow text-gray-800";

        card.innerHTML = `
      <p class="font-semibold">
        ${new Date(day.dt_txt).toDateString()}
      </p>
      <p class="text-xl my-2">
        ${Math.floor(day.main.temp)} °C
      </p>
      <p class="capitalize text-sm">
        ${day.weather[0].description}
      </p>
    `;

        container.appendChild(card);
    });
}




searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) {
        showError("City name required");
        return;
    }
    fetchByCity(city);
});

locationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
        showError("Geolocation not supported");
        return;
    }

    navigator.geolocation.getCurrentPosition(async pos => {
        hideError();
        const { latitude, longitude } = pos.coords;

        try {
            const res = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
            );
            const data = await res.json();
            updateCurrentWeatherUI(data);

            const fres = await fetch(
                `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
            );
            const fdata = await fres.json();
            const days =
                fdata.list.filter(i => i.dt_txt.includes("12:00:00"));
            renderForecast(days);

        } catch {
            showError("Unable to fetch location weather");
        }
    });
});

renderCities();
applyWeatherBackground("Default");

