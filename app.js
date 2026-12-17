(() => {
  "use strict";

  const PRESET_CITIES = [
    { name: "New York", country: "United States", admin1: "New York", latitude: 40.7128, longitude: -74.006 },
    { name: "London", country: "United Kingdom", admin1: "England", latitude: 51.5072, longitude: -0.1276 },
    { name: "Tokyo", country: "Japan", admin1: "Tokyo", latitude: 35.6762, longitude: 139.6503 },
    { name: "Mumbai", country: "India", admin1: "Maharashtra", latitude: 19.076, longitude: 72.8777 },
    { name: "Paris", country: "France", admin1: "Île-de-France", latitude: 48.8566, longitude: 2.3522 },
    { name: "Sydney", country: "Australia", admin1: "New South Wales", latitude: -33.8688, longitude: 151.2093 },
  ];

  const STORAGE_KEYS = {
    unit: "atmos_unit_system",
    lastLocation: "atmos_last_location",
    recentLocations: "atmos_recent_locations",
  };

  const WMO_CODES = {
    0: { label: "Clear Sky", dayIcon: "☀️", nightIcon: "🌙", theme: "clear" },
    1: { label: "Mainly Clear", dayIcon: "🌤️", nightIcon: "🌙", theme: "clear" },
    2: { label: "Partly Cloudy", dayIcon: "⛅", nightIcon: "☁️", theme: "cloudy" },
    3: { label: "Overcast", dayIcon: "☁️", nightIcon: "☁️", theme: "cloudy" },
    45: { label: "Fog", dayIcon: "🌫️", nightIcon: "🌫️", theme: "cloudy" },
    48: { label: "Rime Fog", dayIcon: "🌫️", nightIcon: "🌫️", theme: "cloudy" },
    51: { label: "Light Drizzle", dayIcon: "🌦️", nightIcon: "🌧️", theme: "rain" },
    53: { label: "Moderate Drizzle", dayIcon: "🌦️", nightIcon: "🌧️", theme: "rain" },
    55: { label: "Dense Drizzle", dayIcon: "🌧️", nightIcon: "🌧️", theme: "rain" },
    56: { label: "Freezing Drizzle", dayIcon: "🌧️", nightIcon: "🌧️", theme: "snow" },
    57: { label: "Dense Freezing Drizzle", dayIcon: "🌧️", nightIcon: "🌧️", theme: "snow" },
    61: { label: "Slight Rain", dayIcon: "🌦️", nightIcon: "🌧️", theme: "rain" },
    63: { label: "Moderate Rain", dayIcon: "🌧️", nightIcon: "🌧️", theme: "rain" },
    65: { label: "Heavy Rain", dayIcon: "🌧️", nightIcon: "🌧️", theme: "rain" },
    66: { label: "Freezing Rain", dayIcon: "🌨️", nightIcon: "🌨️", theme: "snow" },
    67: { label: "Heavy Freezing Rain", dayIcon: "🌨️", nightIcon: "🌨️", theme: "snow" },
    71: { label: "Slight Snow", dayIcon: "🌨️", nightIcon: "🌨️", theme: "snow" },
    73: { label: "Moderate Snow", dayIcon: "❄️", nightIcon: "❄️", theme: "snow" },
    75: { label: "Heavy Snow", dayIcon: "❄️", nightIcon: "❄️", theme: "snow" },
    77: { label: "Snow Grains", dayIcon: "🌨️", nightIcon: "🌨️", theme: "snow" },
    80: { label: "Rain Showers", dayIcon: "🌦️", nightIcon: "🌧️", theme: "rain" },
    81: { label: "Moderate Showers", dayIcon: "🌧️", nightIcon: "🌧️", theme: "rain" },
    82: { label: "Violent Showers", dayIcon: "⛈️", nightIcon: "⛈️", theme: "storm" },
    85: { label: "Snow Showers", dayIcon: "🌨️", nightIcon: "🌨️", theme: "snow" },
    86: { label: "Heavy Snow Showers", dayIcon: "❄️", nightIcon: "❄️", theme: "snow" },
    95: { label: "Thunderstorm", dayIcon: "⛈️", nightIcon: "⛈️", theme: "storm" },
    96: { label: "Storm with Hail", dayIcon: "⛈️", nightIcon: "⛈️", theme: "storm" },
    99: { label: "Severe Hailstorm", dayIcon: "⛈️", nightIcon: "⛈️", theme: "storm" },
  };

  const state = {
    unit: loadStorage(STORAGE_KEYS.unit, "metric"),
    location: loadStorage(STORAGE_KEYS.lastLocation, PRESET_CITIES[0]),
    recent: loadStorage(STORAGE_KEYS.recentLocations, []),
    weather: null,
    airQuality: null,
    suggestions: [],
    activeSuggestionIndex: -1,
    debounceTimer: null,
  };

  const el = {
    searchWrapper: document.getElementById("searchWrapper"),
    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    suggestionsList: document.getElementById("suggestionsList"),
    geoBtn: document.getElementById("geoBtn"),
    metricBtn: document.getElementById("metricBtn"),
    imperialBtn: document.getElementById("imperialBtn"),
    quickChips: document.getElementById("quickChips"),
    statusBanner: document.getElementById("statusBanner"),
    statusMessage: document.getElementById("statusMessage"),
    retryBtn: document.getElementById("retryBtn"),
    loadingState: document.getElementById("loadingState"),
    dashboard: document.getElementById("dashboard"),
    cityName: document.getElementById("cityName"),
    countryBadge: document.getElementById("countryBadge"),
    locationMeta: document.getElementById("locationMeta"),
    conditionBadge: document.getElementById("conditionBadge"),
    heroIcon: document.getElementById("heroIcon"),
    currentTemp: document.getElementById("currentTemp"),
    feelsLike: document.getElementById("feelsLike"),
    highLow: document.getElementById("highLow"),
    heroHumidity: document.getElementById("heroHumidity"),
    heroWind: document.getElementById("heroWind"),
    heroPrecip: document.getElementById("heroPrecip"),
    heroUv: document.getElementById("heroUv"),
    windBeaufort: document.getElementById("windBeaufort"),
    compassNeedle: document.getElementById("compassNeedle"),
    windCardinal: document.getElementById("windCardinal"),
    windSpeed: document.getElementById("windSpeed"),
    windGusts: document.getElementById("windGusts"),
    windDirection: document.getElementById("windDirection"),
    humidityVal: document.getElementById("humidityVal"),
    humidityBar: document.getElementById("humidityBar"),
    dewPointText: document.getElementById("dewPointText"),
    pressureVal: document.getElementById("pressureVal"),
    surfacePressureVal: document.getElementById("surfacePressureVal"),
    pressureDesc: document.getElementById("pressureDesc"),
    uvVal: document.getElementById("uvVal"),
    uvBadge: document.getElementById("uvBadge"),
    uvMarker: document.getElementById("uvMarker"),
    uvAdvice: document.getElementById("uvAdvice"),
    visibilityVal: document.getElementById("visibilityVal"),
    cloudCoverVal: document.getElementById("cloudCoverVal"),
    visibilityDesc: document.getElementById("visibilityDesc"),
    precipVal: document.getElementById("precipVal"),
    precipProbVal: document.getElementById("precipProbVal"),
    precipBreakdown: document.getElementById("precipBreakdown"),
    sunriseVal: document.getElementById("sunriseVal"),
    sunsetVal: document.getElementById("sunsetVal"),
    daylightBar: document.getElementById("daylightBar"),
    daylightVal: document.getElementById("daylightVal"),
    aqiVal: document.getElementById("aqiVal"),
    aqiBadge: document.getElementById("aqiBadge"),
    pm25Val: document.getElementById("pm25Val"),
    pm10Val: document.getElementById("pm10Val"),
    o3Val: document.getElementById("o3Val"),
    no2Val: document.getElementById("no2Val"),
    cloudVal: document.getElementById("cloudVal"),
    cloudBar: document.getElementById("cloudBar"),
    skyConditionText: document.getElementById("skyConditionText"),
    hourlyChartWrap: document.getElementById("hourlyChartWrap"),
    hourlyList: document.getElementById("hourlyList"),
    dailyList: document.getElementById("dailyList"),
  };

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota/privacy restrictions
    }
  }

  function init() {
    updateUnitButtons();
    renderQuickChips();
    bindEvents();
    loadWeatherForLocation(state.location);
  }

  function bindEvents() {
    el.searchInput.addEventListener("input", onSearchInput);
    el.searchInput.addEventListener("keydown", onSearchKeyDown);
    el.searchForm.addEventListener("submit", onSearchSubmit);

    el.clearSearchBtn.addEventListener("click", () => {
      el.searchInput.value = "";
      el.clearSearchBtn.classList.add("hidden");
      hideSuggestions();
      el.searchInput.focus();
    });

    document.addEventListener("click", (event) => {
      if (!el.searchWrapper.contains(event.target)) {
        hideSuggestions();
      }
    });

    el.geoBtn.addEventListener("click", handleGeolocation);
    el.metricBtn.addEventListener("click", () => setUnit("metric"));
    el.imperialBtn.addEventListener("click", () => setUnit("imperial"));
    el.retryBtn.addEventListener("click", () => loadWeatherForLocation(state.location));
  }

  function setUnit(unit) {
    if (state.unit === unit) return;
    state.unit = unit;
    saveStorage(STORAGE_KEYS.unit, unit);
    updateUnitButtons();
    if (state.weather) {
      renderDashboard();
    }
  }

  function updateUnitButtons() {
    el.metricBtn.classList.toggle("active", state.unit === "metric");
    el.imperialBtn.classList.toggle("active", state.unit === "imperial");
  }

  function onSearchInput() {
    const query = el.searchInput.value.trim();
    el.clearSearchBtn.classList.toggle("hidden", query.length === 0);

    clearTimeout(state.debounceTimer);
    if (query.length < 2) {
      hideSuggestions();
      return;
    }

    state.debounceTimer = setTimeout(async () => {
      try {
        const results = await searchPlaces(query);
        state.suggestions = results;
        state.activeSuggestionIndex = -1;
        renderSuggestions(results);
      } catch {
        hideSuggestions();
      }
    }, 260);
  }

  function onSearchKeyDown(event) {
    if (el.suggestionsList.classList.contains("hidden") || state.suggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      state.activeSuggestionIndex =
        (state.activeSuggestionIndex + 1) % state.suggestions.length;
      highlightSuggestion();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      state.activeSuggestionIndex =
        (state.activeSuggestionIndex - 1 + state.suggestions.length) % state.suggestions.length;
      highlightSuggestion();
    } else if (event.key === "Enter" && state.activeSuggestionIndex >= 0) {
      event.preventDefault();
      selectPlace(state.suggestions[state.activeSuggestionIndex]);
    } else if (event.key === "Escape") {
      hideSuggestions();
    }
  }

  async function onSearchSubmit(event) {
    event.preventDefault();
    const query = el.searchInput.value.trim();
    if (!query) return;

    if (state.activeSuggestionIndex >= 0 && state.suggestions[state.activeSuggestionIndex]) {
      selectPlace(state.suggestions[state.activeSuggestionIndex]);
      return;
    }

    try {
      setLoading(true);
      hideError();
      const results = await searchPlaces(query);
      if (results.length === 0) {
        setLoading(false);
        showError(`No matching place found for "${query}". Try a city or town name.`, false);
        return;
      }
      selectPlace(results[0]);
    } catch (error) {
      setLoading(false);
      showError(error.message || "Could not search for that location.", true);
    }
  }

  async function searchPlaces(query) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      query
    )}&count=6&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Place search service is temporarily unavailable.");
    }
    const data = await response.json();
    return (data.results || []).map((item) => ({
      name: item.name,
      country: item.country || item.country_code || "",
      admin1: item.admin1 || "",
      latitude: item.latitude,
      longitude: item.longitude,
    }));
  }

  function renderSuggestions(results) {
    el.suggestionsList.innerHTML = "";
    if (!results.length) {
      const empty = document.createElement("li");
      empty.className = "suggestion-item";
      empty.textContent = "No matching locations found";
      el.suggestionsList.appendChild(empty);
      el.suggestionsList.classList.remove("hidden");
      el.searchInput.setAttribute("aria-expanded", "true");
      return;
    }

    results.forEach((place, index) => {
      const li = document.createElement("li");
      li.className = "suggestion-item";
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");

      const left = document.createElement("div");
      const title = document.createElement("div");
      title.className = "suggestion-primary";
      title.textContent = place.name;

      const sub = document.createElement("div");
      sub.className = "suggestion-secondary";
      sub.textContent = [place.admin1, place.country].filter(Boolean).join(", ");

      left.appendChild(title);
      left.appendChild(sub);

      const coords = document.createElement("span");
      coords.className = "suggestion-coords";
      coords.textContent = `${place.latitude.toFixed(2)}°, ${place.longitude.toFixed(2)}°`;

      li.appendChild(left);
      li.appendChild(coords);

      li.addEventListener("mousedown", (e) => {
        e.preventDefault();
        selectPlace(place);
      });
      li.addEventListener("mouseenter", () => {
        state.activeSuggestionIndex = index;
        highlightSuggestion();
      });

      el.suggestionsList.appendChild(li);
    });

    el.suggestionsList.classList.remove("hidden");
    el.searchInput.setAttribute("aria-expanded", "true");
  }

  function highlightSuggestion() {
    const items = el.suggestionsList.querySelectorAll(".suggestion-item");
    items.forEach((item, idx) => {
      const active = idx === state.activeSuggestionIndex;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function hideSuggestions() {
    el.suggestionsList.classList.add("hidden");
    el.searchInput.setAttribute("aria-expanded", "false");
    state.suggestions = [];
    state.activeSuggestionIndex = -1;
  }

  function selectPlace(place) {
    hideSuggestions();
    el.searchInput.value = place.name;
    el.clearSearchBtn.classList.remove("hidden");
    addToRecent(place);
    loadWeatherForLocation(place);
  }

  function addToRecent(place) {
    const deduped = state.recent.filter(
      (item) =>
        Math.abs(item.latitude - place.latitude) > 0.05 ||
        Math.abs(item.longitude - place.longitude) > 0.05
    );
    state.recent = [place, ...deduped].slice(0, 4);
    saveStorage(STORAGE_KEYS.recentLocations, state.recent);
    renderQuickChips();
  }

  function renderQuickChips() {
    el.quickChips.innerHTML = "";
    const label = document.createElement("span");
    label.className = "quick-label";
    label.textContent = state.recent.length ? "Recent & Popular:" : "Popular:";
    el.quickChips.appendChild(label);

    const combined = [...state.recent];
    for (const preset of PRESET_CITIES) {
      const exists = combined.some(
        (c) =>
          Math.abs(c.latitude - preset.latitude) < 0.05 &&
          Math.abs(c.longitude - preset.longitude) < 0.05
      );
      if (!exists) combined.push(preset);
      if (combined.length >= 8) break;
    }

    combined.forEach((place, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx < state.recent.length ? "chip-btn recent" : "chip-btn";
      btn.textContent = place.name;
      btn.addEventListener("click", () => {
        el.searchInput.value = place.name;
        el.clearSearchBtn.classList.remove("hidden");
        loadWeatherForLocation(place);
      });
      el.quickChips.appendChild(btn);
    });
  }

  function handleGeolocation() {
    if (!navigator.geolocation) {
      showError("Geolocation is not supported by your browser.", false);
      return;
    }

    setLoading(true);
    hideError();

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const latitude = pos.coords.latitude;
        const longitude = pos.coords.longitude;
        let place = {
          name: "My Location",
          admin1: "",
          country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
          latitude,
          longitude,
        };

        try {
          const revUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`;
          const res = await fetch(revUrl);
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            place = {
              name: addr.city || addr.town || addr.village || addr.county || "My Location",
              admin1: addr.state || addr.region || "",
              country: addr.country || "",
              latitude,
              longitude,
            };
          }
        } catch {
          // Fallback to coordinates label
        }

        addToRecent(place);
        loadWeatherForLocation(place);
      },
      (err) => {
        setLoading(false);
        const msg =
          err.code === 1
            ? "Location access was denied. Please search for a city manually."
            : "Unable to detect your current location.";
        showError(msg, false);
      },
      { timeout: 10000 }
    );
  }

  async function loadWeatherForLocation(location) {
    state.location = location;
    saveStorage(STORAGE_KEYS.lastLocation, location);
    setLoading(true);
    hideError();

    const weatherParams = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      timezone: "auto",
      forecast_days: "7",
      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "is_day",
        "precipitation",
        "rain",
        "showers",
        "snowfall",
        "weather_code",
        "cloud_cover",
        "pressure_msl",
        "surface_pressure",
        "wind_speed_10m",
        "wind_direction_10m",
        "wind_gusts_10m",
      ].join(","),
      hourly: [
        "temperature_2m",
        "relative_humidity_2m",
        "dew_point_2m",
        "apparent_temperature",
        "precipitation_probability",
        "precipitation",
        "weather_code",
        "pressure_msl",
        "cloud_cover",
        "visibility",
        "wind_speed_10m",
        "wind_direction_10m",
        "uv_index",
        "is_day",
      ].join(","),
      daily: [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "sunrise",
        "sunset",
        "daylight_duration",
        "uv_index_max",
        "precipitation_sum",
        "precipitation_probability_max",
        "wind_speed_10m_max",
        "wind_gusts_10m_max",
      ].join(","),
    });

    const aqiParams = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      timezone: "auto",
      current: "us_aqi,european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone",
    });

    try {
      const [weatherRes, aqiRes] = await Promise.allSettled([
        fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${aqiParams}`),
      ]);

      if (weatherRes.status !== "fulfilled" || !weatherRes.value.ok) {
        throw new Error("Failed to fetch weather data. Please check your connection and try again.");
      }

      state.weather = await weatherRes.value.json();

      if (aqiRes.status === "fulfilled" && aqiRes.value.ok) {
        state.airQuality = await aqiRes.value.json();
      } else {
        state.airQuality = null;
      }

      renderDashboard();
    } catch (error) {
      showError(error.message || "Unexpected error loading weather data.", true);
    } finally {
      setLoading(false);
    }
  }

  function renderDashboard() {
    const data = state.weather;
    const current = data.current;
    const hourly = data.hourly;
    const daily = data.daily;

    const hourIdx = findCurrentHourIndex(hourly.time, current.time);
    const wmo = getWmoInfo(current.weather_code, current.is_day === 1);
    applyTheme(wmo.theme, current.is_day === 1);

    // Hero Location & Time
    el.cityName.textContent = state.location.name;
    el.countryBadge.textContent =
      [state.location.admin1, state.location.country].filter(Boolean).join(", ") || "Location";

    const localTimeFormatted = formatLocalDateTime(current.time, data.timezone_abbreviation);
    el.locationMeta.textContent = `${localTimeFormatted} • ${formatCoords(data.latitude, data.longitude)}`;

    el.conditionBadge.textContent = wmo.label;
    el.heroIcon.textContent = wmo.icon;
    el.currentTemp.textContent = formatTemp(current.temperature_2m);
    el.feelsLike.textContent = `Feels like ${formatTemp(current.apparent_temperature)}`;
    el.highLow.textContent = `H: ${formatTemp(daily.temperature_2m_max[0])} • L: ${formatTemp(
      daily.temperature_2m_min[0]
    )}`;

    // Hero Quick Stats
    el.heroHumidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
    el.heroWind.textContent = formatSpeed(current.wind_speed_10m);
    el.heroPrecip.textContent = formatPrecip(current.precipitation);
    const currentUv = hourly.uv_index[hourIdx] ?? daily.uv_index_max[0] ?? 0;
    el.heroUv.textContent = currentUv.toFixed(1);

    // Wind & Compass
    const windDeg = Math.round(current.wind_direction_10m);
    const cardinal = degToCardinal(windDeg);
    el.compassNeedle.style.transform = `rotate(${windDeg}deg)`;
    el.windCardinal.textContent = cardinal;
    el.windSpeed.textContent = formatSpeed(current.wind_speed_10m);
    el.windGusts.textContent = formatSpeed(current.wind_gusts_10m);
    el.windDirection.textContent = `${windDeg}° (${cardinal})`;
    el.windBeaufort.textContent = getBeaufortLabel(current.wind_speed_10m);

    // Humidity & Dew Point
    const hum = Math.round(current.relative_humidity_2m);
    el.humidityVal.textContent = `${hum}%`;
    el.humidityBar.style.width = `${Math.min(100, Math.max(0, hum))}%`;
    const dewPoint = hourly.dew_point_2m[hourIdx];
    el.dewPointText.textContent =
      dewPoint !== undefined
        ? `Dew point: ${formatTemp(dewPoint)} — ${describeComfort(dewPoint)}`
        : "Dew point unavailable";

    // Pressure
    const msl = Math.round(current.pressure_msl);
    const surf = Math.round(current.surface_pressure);
    el.pressureVal.textContent = `${msl} hPa`;
    el.surfacePressureVal.textContent = `Surface: ${surf} hPa`;
    el.pressureDesc.textContent = describePressure(msl);

    // UV Index
    const uvMeta = describeUv(currentUv);
    el.uvVal.textContent = currentUv.toFixed(1);
    el.uvBadge.textContent = uvMeta.label;
    el.uvBadge.className = `status-pill ${uvMeta.pillClass}`;
    el.uvMarker.style.left = `${Math.min(100, (currentUv / 12) * 100)}%`;
    el.uvAdvice.textContent = uvMeta.advice;

    // Visibility
    const visMeters = hourly.visibility[hourIdx] ?? 10000;
    el.visibilityVal.textContent = formatVisibility(visMeters);
    el.cloudCoverVal.textContent = `Cloud cover: ${Math.round(current.cloud_cover)}%`;
    el.visibilityDesc.textContent = describeVisibility(visMeters);

    // Precipitation
    const todayRain = daily.precipitation_sum[0] ?? 0;
    const todayProb = daily.precipitation_probability_max[0] ?? 0;
    el.precipVal.textContent = formatPrecip(current.precipitation);
    el.precipProbVal.textContent = `Chance today: ${Math.round(todayProb)}% (24h total: ${formatPrecip(todayRain)})`;
    el.precipBreakdown.textContent = `Rain: ${formatPrecip(current.rain + current.showers)} • Snow: ${formatSnow(
      current.snowfall
    )}`;

    // Sunrise, Sunset & Daylight
    const sunriseIso = daily.sunrise[0];
    const sunsetIso = daily.sunset[0];
    el.sunriseVal.textContent = formatClockTime(sunriseIso);
    el.sunsetVal.textContent = formatClockTime(sunsetIso);
    const daylightSec = daily.daylight_duration[0] || 0;
    const hrs = Math.floor(daylightSec / 3600);
    const mins = Math.round((daylightSec % 3600) / 60);
    el.daylightVal.textContent = `Daylight: ${hrs}h ${mins}m`;
    el.daylightBar.style.width = `${calcDaylightProgress(current.time, sunriseIso, sunsetIso)}%`;

    // Air Quality
    renderAirQuality();

    // Cloud & Sky
    const clouds = Math.round(current.cloud_cover);
    el.cloudVal.textContent = `${clouds}%`;
    el.cloudBar.style.width = `${clouds}%`;
    el.skyConditionText.textContent = describeCloudCover(clouds);

    // Hourly & 7-Day Forecasts
    renderHourlyForecast(hourly, hourIdx);
    renderDailyForecast(daily);
  }

  function renderAirQuality() {
    const aqiCurrent = state.airQuality?.current;
    if (!aqiCurrent || aqiCurrent.us_aqi == null) {
      el.aqiVal.textContent = "N/A";
      el.aqiBadge.textContent = "Unavailable";
      el.aqiBadge.className = "status-pill";
      el.pm25Val.textContent = "--";
      el.pm10Val.textContent = "--";
      el.o3Val.textContent = "--";
      el.no2Val.textContent = "--";
      return;
    }

    const aqi = Math.round(aqiCurrent.us_aqi);
    const meta = describeAqi(aqi);
    el.aqiVal.textContent = String(aqi);
    el.aqiBadge.textContent = meta.label;
    el.aqiBadge.className = `status-pill ${meta.pillClass}`;
    el.pm25Val.textContent = `${aqiCurrent.pm2_5?.toFixed(1) ?? "--"} µg/m³`;
    el.pm10Val.textContent = `${aqiCurrent.pm10?.toFixed(1) ?? "--"} µg/m³`;
    el.o3Val.textContent = `${aqiCurrent.ozone?.toFixed(0) ?? "--"} µg/m³`;
    el.no2Val.textContent = `${aqiCurrent.nitrogen_dioxide?.toFixed(1) ?? "--"} µg/m³`;
  }

  function renderHourlyForecast(hourly, startIdx) {
    const sliceEnd = Math.min(hourly.time.length, startIdx + 24);
    const hours = [];
    for (let i = startIdx; i < sliceEnd; i++) {
      hours.push({
        time: hourly.time[i],
        temp: hourly.temperature_2m[i],
        code: hourly.weather_code[i],
        isDay: hourly.is_day[i] === 1,
        precipProb: hourly.precipitation_probability[i] ?? 0,
        wind: hourly.wind_speed_10m[i] ?? 0,
      });
    }

    renderHourlySparkline(hours);

    el.hourlyList.innerHTML = "";
    hours.forEach((h, idx) => {
      const card = document.createElement("div");
      card.className = idx === 0 ? "hourly-item now" : "hourly-item";
      card.setAttribute("role", "listitem");

      const timeEl = document.createElement("span");
      timeEl.className = "hourly-time";
      timeEl.textContent = idx === 0 ? "Now" : formatClockTime(h.time);

      const iconEl = document.createElement("span");
      iconEl.className = "hourly-icon";
      iconEl.textContent = getWmoInfo(h.code, h.isDay).icon;

      const tempEl = document.createElement("strong");
      tempEl.className = "hourly-temp";
      tempEl.textContent = formatTemp(h.temp);

      const precipEl = document.createElement("span");
      precipEl.className = "hourly-meta";
      precipEl.textContent = `💧 ${Math.round(h.precipProb)}%`;

      const windEl = document.createElement("span");
      windEl.className = "hourly-meta";
      windEl.textContent = `💨 ${formatSpeed(h.wind)}`;

      card.append(timeEl, iconEl, tempEl, precipEl, windEl);
      el.hourlyList.appendChild(card);
    });
  }

  function renderHourlySparkline(hours) {
    if (hours.length < 2) {
      el.hourlyChartWrap.innerHTML = "";
      return;
    }

    const temps = hours.map((h) => convertTemp(h.temp));
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);
    const span = Math.max(1, maxT - minT);

    const width = 960;
    const height = 88;
    const padX = 18;
    const padTop = 22;
    const padBottom = 14;
    const plotH = height - padTop - padBottom;

    const points = temps.map((t, i) => {
      const x = padX + (i / (temps.length - 1)) * (width - padX * 2);
      const y = padTop + (1 - (t - minT) / span) * plotH;
      return { x, y, val: Math.round(t) };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(
      1
    )} ${height} Z`;

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");

    const defs = document.createElementNS(svgNS, "defs");
    const grad = document.createElementNS(svgNS, "linearGradient");
    grad.setAttribute("id", "tempAreaGrad");
    grad.setAttribute("x1", "0");
    grad.setAttribute("y1", "0");
    grad.setAttribute("x2", "0");
    grad.setAttribute("y2", "1");

    const stop1 = document.createElementNS(svgNS, "stop");
    stop1.setAttribute("offset", "0%");
    stop1.setAttribute("stop-color", "#38bdf8");
    stop1.setAttribute("stop-opacity", "0.35");

    const stop2 = document.createElementNS(svgNS, "stop");
    stop2.setAttribute("offset", "100%");
    stop2.setAttribute("stop-color", "#38bdf8");
    stop2.setAttribute("stop-opacity", "0");

    grad.append(stop1, stop2);
    defs.appendChild(grad);
    svg.appendChild(defs);

    const area = document.createElementNS(svgNS, "path");
    area.setAttribute("d", areaPath);
    area.setAttribute("fill", "url(#tempAreaGrad)");
    svg.appendChild(area);

    const line = document.createElementNS(svgNS, "path");
    line.setAttribute("d", linePath);
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", "#38bdf8");
    line.setAttribute("stroke-width", "2.5");
    line.setAttribute("stroke-linecap", "round");
    line.setAttribute("stroke-linejoin", "round");
    svg.appendChild(line);

    points.forEach((p, idx) => {
      if (idx % 3 === 0 || idx === points.length - 1) {
        const dot = document.createElementNS(svgNS, "circle");
        dot.setAttribute("cx", p.x.toFixed(1));
        dot.setAttribute("cy", p.y.toFixed(1));
        dot.setAttribute("r", "3.5");
        dot.setAttribute("fill", "#e0f2fe");
        svg.appendChild(dot);

        const label = document.createElementNS(svgNS, "text");
        label.setAttribute("x", p.x.toFixed(1));
        label.setAttribute("y", (p.y - 8).toFixed(1));
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("fill", "#cbd5e1");
        label.setAttribute("font-size", "12");
        label.setAttribute("font-weight", "600");
        label.textContent = `${p.val}°`;
        svg.appendChild(label);
      }
    });

    el.hourlyChartWrap.innerHTML = "";
    el.hourlyChartWrap.appendChild(svg);
  }

  function renderDailyForecast(daily) {
    const globalMin = Math.min(...daily.temperature_2m_min);
    const globalMax = Math.max(...daily.temperature_2m_max);
    const globalSpan = Math.max(1, globalMax - globalMin);

    el.dailyList.innerHTML = "";

    daily.time.forEach((dateStr, idx) => {
      const row = document.createElement("div");
      row.className = "daily-row";
      row.setAttribute("role", "listitem");

      const dayEl = document.createElement("span");
      dayEl.className = "daily-day";
      dayEl.textContent = idx === 0 ? "Today" : formatDayName(dateStr);

      const wmo = getWmoInfo(daily.weather_code[idx], true);
      const iconEl = document.createElement("span");
      iconEl.className = "daily-icon";
      iconEl.textContent = wmo.icon;

      const condEl = document.createElement("span");
      condEl.className = "daily-cond";
      condEl.textContent = wmo.label;

      const precipEl = document.createElement("span");
      precipEl.className = "daily-precip";
      precipEl.textContent = `💧 ${Math.round(daily.precipitation_probability_max[idx] ?? 0)}%`;

      const rangeWrap = document.createElement("div");
      rangeWrap.className = "temp-range-wrap";

      const minEl = document.createElement("span");
      minEl.className = "temp-min";
      minEl.textContent = formatTemp(daily.temperature_2m_min[idx]);

      const barBg = document.createElement("div");
      barBg.className = "range-bar-bg";

      const leftPct = ((daily.temperature_2m_min[idx] - globalMin) / globalSpan) * 100;
      const widthPct = Math.max(
        6,
        ((daily.temperature_2m_max[idx] - daily.temperature_2m_min[idx]) / globalSpan) * 100
      );

      const barFill = document.createElement("div");
      barFill.className = "range-bar-fill";
      barFill.style.left = `${leftPct.toFixed(1)}%`;
      barFill.style.width = `${Math.min(100 - leftPct, widthPct).toFixed(1)}%`;
      barBg.appendChild(barFill);

      const maxEl = document.createElement("span");
      maxEl.className = "temp-max";
      maxEl.textContent = formatTemp(daily.temperature_2m_max[idx]);

      rangeWrap.append(minEl, barBg, maxEl);

      const windEl = document.createElement("span");
      windEl.className = "daily-wind";
      windEl.textContent = `💨 ${formatSpeed(daily.wind_speed_10m_max[idx])}`;

      row.append(dayEl, iconEl, condEl, precipEl, rangeWrap, windEl);
      el.dailyList.appendChild(row);
    });
  }

  // Helpers & Unit Formatters
  function formatCoords(lat, lon) {
    const latDir = lat >= 0 ? "N" : "S";
    const lonDir = lon >= 0 ? "E" : "W";
    return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
  }

  function convertTemp(celsius) {
    return state.unit === "imperial" ? (celsius * 9) / 5 + 32 : celsius;
  }

  function formatTemp(celsius) {
    if (celsius == null || Number.isNaN(celsius)) return "--°";
    const unitLabel = state.unit === "imperial" ? "°F" : "°C";
    return `${Math.round(convertTemp(celsius))}${unitLabel}`;
  }

  function formatSpeed(kmh) {
    if (kmh == null || Number.isNaN(kmh)) return "--";
    if (state.unit === "imperial") {
      return `${Math.round(kmh * 0.621371)} mph`;
    }
    return `${Math.round(kmh)} km/h`;
  }

  function formatVisibility(meters) {
    if (state.unit === "imperial") {
      return `${(meters / 1609.34).toFixed(1)} mi`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
  }

  function formatPrecip(mm) {
    if (mm == null) return "--";
    if (state.unit === "imperial") {
      return `${(mm / 25.4).toFixed(2)} in`;
    }
    return `${mm.toFixed(1)} mm`;
  }

  function formatSnow(cm) {
    if (cm == null) return "--";
    if (state.unit === "imperial") {
      return `${(cm / 2.54).toFixed(1)} in`;
    }
    return `${cm.toFixed(1)} cm`;
  }

  function degToCardinal(deg) {
    const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return dirs[Math.round(deg / 22.5) % 16];
  }

  function getBeaufortLabel(kmh) {
    if (kmh < 2) return "Calm";
    if (kmh < 12) return "Light Breeze";
    if (kmh < 29) return "Moderate Breeze";
    if (kmh < 50) return "Strong Breeze";
    if (kmh < 75) return "Gale";
    return "Storm Force";
  }

  function describeComfort(dewCelsius) {
    if (dewCelsius < 10) return "Dry & crisp air";
    if (dewCelsius < 16) return "Comfortable";
    if (dewCelsius < 20) return "Slightly humid";
    return "Muggy & oppressive";
  }

  function describePressure(hpa) {
    if (hpa < 1005) return "Low pressure — unsettled or stormy weather likely";
    if (hpa <= 1020) return "Normal pressure — steady atmospheric conditions";
    return "High pressure — calm & generally fair skies";
  }

  function describeUv(uv) {
    if (uv < 3) return { label: "Low", pillClass: "pill-good", advice: "Minimal protection needed." };
    if (uv < 6) return { label: "Moderate", pillClass: "pill-moderate", advice: "Wear sunglasses & SPF 30+." };
    if (uv < 8) return { label: "High", pillClass: "pill-high", advice: "Seek shade during midday hours." };
    if (uv < 11) return { label: "Very High", pillClass: "pill-very-high", advice: "Extra sun protection essential." };
    return { label: "Extreme", pillClass: "pill-extreme", advice: "Avoid direct midday sun exposure." };
  }

  function describeVisibility(meters) {
    if (meters >= 16000) return "Crystal clear visibility";
    if (meters >= 8000) return "Good visibility";
    if (meters >= 3000) return "Moderate haze or mist";
    return "Low visibility — fog or heavy precipitation";
  }

  function describeAqi(aqi) {
    if (aqi <= 50) return { label: "Good", pillClass: "pill-good" };
    if (aqi <= 100) return { label: "Moderate", pillClass: "pill-moderate" };
    if (aqi <= 150) return { label: "Sensitive", pillClass: "pill-high" };
    if (aqi <= 200) return { label: "Unhealthy", pillClass: "pill-very-high" };
    return { label: "Hazardous", pillClass: "pill-extreme" };
  }

  function describeCloudCover(pct) {
    if (pct < 15) return "Clear open sky";
    if (pct < 45) return "Mostly sunny with scattered clouds";
    if (pct < 80) return "Broken cloud cover";
    return "Overcast sky";
  }

  function getWmoInfo(code, isDay) {
    const entry = WMO_CODES[code] || {
      label: "Unknown",
      dayIcon: "🌡️",
      nightIcon: "🌡️",
      theme: "cloudy",
    };
    return {
      label: entry.label,
      icon: isDay ? entry.dayIcon : entry.nightIcon,
      theme: entry.theme,
    };
  }

  function applyTheme(theme, isDay) {
    let className = "theme-clear-day";
    if (theme === "clear") {
      className = isDay ? "theme-clear-day" : "theme-clear-night";
    } else if (theme === "cloudy") {
      className = "theme-cloudy";
    } else if (theme === "rain") {
      className = "theme-rain";
    } else if (theme === "storm") {
      className = "theme-storm";
    } else if (theme === "snow") {
      className = "theme-snow";
    }
    document.body.className = className;
  }

  function findCurrentHourIndex(hourlyTimes, currentIso) {
    const prefix = currentIso.slice(0, 13);
    const idx = hourlyTimes.findIndex((t) => t.startsWith(prefix));
    return idx >= 0 ? idx : 0;
  }

  function formatLocalDateTime(isoStr, tzAbbr) {
    const [datePart, timePart] = isoStr.split("T");
    const [y, m, d] = datePart.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayStr = dateObj.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    return `${dayStr}, ${timePart} ${tzAbbr || ""}`.trim();
  }

  function formatClockTime(isoStr) {
    if (!isoStr || !isoStr.includes("T")) return "--:--";
    return isoStr.split("T")[1].slice(0, 5);
  }

  function formatDayName(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  function calcDaylightProgress(nowIso, sunriseIso, sunsetIso) {
    const now = new Date(nowIso).getTime();
    const rise = new Date(sunriseIso).getTime();
    const set = new Date(sunsetIso).getTime();
    if (!rise || !set || set <= rise) return 0;
    if (now <= rise) return 0;
    if (now >= set) return 100;
    return Math.round(((now - rise) / (set - rise)) * 100);
  }

  function setLoading(isLoading) {
    el.loadingState.classList.toggle("hidden", !isLoading);
  }

  function showError(message, canRetry) {
    el.statusMessage.textContent = message;
    el.retryBtn.classList.toggle("hidden", !canRetry);
    el.statusBanner.classList.remove("hidden");
  }

  function hideError() {
    el.statusBanner.classList.add("hidden");
  }

  init();
})();
