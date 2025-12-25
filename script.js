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