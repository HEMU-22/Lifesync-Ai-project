import { useEffect, useState } from "react";

function Weather() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState("Your Location");
  const [error, setError] = useState("");

  const getWeather = async (lat, lon) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`
      );

      if (!response.ok) {
        throw new Error("Weather service unavailable");
      }

      const data = await response.json();
      setWeather(data);

      try {
        const locationResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=Chennai&count=1&language=en&format=json`
        );

        const locationData = await locationResponse.json();

        if (locationData.results?.length) {
          setLocation(locationData.results[0].name);
        }
      } catch {
        setLocation("Your Location");
      }
    } catch (err) {
      setError("Unable to load weather right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      getWeather(13.0827, 80.2707);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        getWeather(
          position.coords.latitude,
          position.coords.longitude
        );
      },
      () => {
        // Chennai fallback
        getWeather(13.0827, 80.2707);
      }
    );
  }, []);

  const weatherText = (code) => {
    if (code === 0) return "Clear Sky ☀️";
    if ([1, 2, 3].includes(code)) return "Partly Cloudy ⛅";
    if ([45, 48].includes(code)) return "Foggy 🌫️";
    if ([51, 53, 55].includes(code)) return "Drizzle 🌦️";
    if ([61, 63, 65].includes(code)) return "Rainy 🌧️";
    if ([71, 73, 75].includes(code)) return "Snowy ❄️";
    if ([80, 81, 82].includes(code)) return "Rain Showers 🌦️";
    if ([95, 96, 99].includes(code)) return "Thunderstorm ⛈️";

    return "Unknown";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" rounded="rounded-md" />
              <Skeleton className="h-10 w-64" rounded="rounded-xl" />
              <Skeleton className="h-4 w-48" rounded="rounded-md" />
            </div>
            <Skeleton className="h-16 w-48" rounded="rounded-2xl" />
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] backdrop-blur-2xl p-6 md:p-10 space-y-6">
            <div className="flex items-center gap-6">
              <Skeleton className="h-20 w-20 shrink-0" rounded="rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-12 w-40" rounded="rounded-xl" />
                <Skeleton className="h-5 w-60" rounded="rounded-md" />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <Skeleton className="h-24 w-full" rounded="rounded-2xl" />
              <Skeleton className="h-24 w-full" rounded="rounded-2xl" />
              <Skeleton className="h-24 w-full" rounded="rounded-2xl" />
              <Skeleton className="h-24 w-full" rounded="rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md text-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8">
          <div className="text-5xl">🌧️</div>

          <h2 className="text-2xl font-bold mt-4">
            Weather unavailable
          </h2>

          <p className="text-slate-400 mt-2">
            {error}
          </p>

          <button
            onClick={() => getWeather(13.0827, 80.2707)}
            className="mt-6 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-3 font-bold text-slate-950"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const current = weather.current;
  const daily = weather.daily;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8 overflow-y-auto">

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <p className="text-cyan-400 uppercase tracking-[0.2em] text-xs font-bold">
              LifeSync Premium
            </p>

            <h1 className="text-4xl md:text-5xl font-extrabold mt-2">
              🌤️ LifeSync Weather
            </h1>

            <p className="text-slate-400 mt-2">
              Smart weather insights for your everyday life.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-xl">
            <p className="text-sm text-slate-400">
              📍 Location
            </p>

            <p className="font-bold text-lg">
              {location}
            </p>
          </div>

        </div>

        {/* Current Weather */}
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-cyan-500/10 via-white/5 to-purple-500/10 backdrop-blur-2xl p-6 md:p-10 shadow-2xl">

          <div className="grid lg:grid-cols-2 gap-8 items-center">

            <div>

              <p className="text-cyan-300 font-semibold">
                CURRENT WEATHER
              </p>

              <div className="flex items-center gap-5 mt-4">

                <div className="text-7xl">
                  {current.is_day ? "☀️" : "🌙"}
                </div>

                <div>
                  <div className="text-6xl font-black">
                    {Math.round(current.temperature_2m)}°
                  </div>

                  <p className="text-xl text-slate-300 mt-1">
                    {weatherText(current.weather_code)}
                  </p>

                  <p className="text-slate-400">
                    Feels like{" "}
                    {Math.round(current.apparent_temperature)}°
                  </p>
                </div>

              </div>

            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">

              <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <div className="text-3xl">💧</div>
                <p className="text-slate-400 mt-2">
                  Humidity
                </p>
                <p className="text-2xl font-bold">
                  {current.relative_humidity_2m}%
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <div className="text-3xl">💨</div>
                <p className="text-slate-400 mt-2">
                  Wind
                </p>
                <p className="text-2xl font-bold">
                  {Math.round(current.wind_speed_10m)} km/h
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <div className="text-3xl">🌧️</div>
                <p className="text-slate-400 mt-2">
                  Rain
                </p>
                <p className="text-2xl font-bold">
                  {daily.precipitation_probability_max?.[0] ?? 0}%
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <div className="text-3xl">☀️</div>
                <p className="text-slate-400 mt-2">
                  Today High
                </p>
                <p className="text-2xl font-bold">
                  {Math.round(daily.temperature_2m_max[0])}°
                </p>
              </div>

            </div>

          </div>

        </div>

        {/* Smart Alert */}
        <div className="mt-8 rounded-3xl border border-cyan-400/20 bg-cyan-400/5 p-6">

          <div className="flex items-start gap-4">

            <div className="text-4xl">
              🔔
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Smart Weather Alert
              </h2>

              <p className="text-slate-300 mt-2">

                {(daily.precipitation_probability_max?.[0] ?? 0) >= 60
                  ? "Rain probability is high today. Carry an umbrella and plan outdoor activities carefully."
                  : current.temperature_2m >= 35
                  ? "High temperature detected. Stay hydrated and avoid prolonged outdoor exposure."
                  : "Weather conditions look relatively comfortable today."}

              </p>
            </div>

          </div>

        </div>

        {/* Forecast */}
        <div className="mt-10">

          <div className="flex items-center justify-between mb-5">

            <div>
              <p className="text-cyan-400 text-xs font-bold tracking-[0.2em]">
                FORECAST
              </p>

              <h2 className="text-3xl font-bold mt-1">
                7 Day Forecast
              </h2>
            </div>

          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">

            {daily.time.slice(0, 7).map((date, index) => (

              <div
                key={date}
                className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 hover:bg-white/10 transition"
              >

                <p className="text-sm text-slate-400">
                  {index === 0
                    ? "Today"
                    : new Date(date).toLocaleDateString(
                        "en-US",
                        { weekday: "short" }
                      )}
                </p>

                <div className="text-4xl my-4">
                  {weatherText(daily.weather_code[index]).split(" ").pop()}
                </div>

                <p className="text-xl font-bold">
                  {Math.round(daily.temperature_2m_max[index])}°
                </p>

                <p className="text-slate-500">
                  {Math.round(daily.temperature_2m_min[index])}°
                </p>

                <div className="mt-3 text-sm text-cyan-300">
                  🌧️{" "}
                  {daily.precipitation_probability_max[index] ?? 0}%
                </div>

              </div>

            ))}

          </div>

        </div>

        {/* Farmer Insight */}
        <div className="mt-10 rounded-3xl border border-green-400/20 bg-green-400/5 p-6 md:p-8">

          <div className="flex gap-5 items-start">

            <div className="text-5xl">
              🌾
            </div>

            <div>

              <p className="text-green-400 text-xs font-bold tracking-[0.2em]">
                FARM ASSIST
              </p>

              <h2 className="text-2xl font-bold mt-2">
                Smart Farmer Insight
              </h2>

              <p className="text-slate-300 mt-3 leading-relaxed">

                {(daily.precipitation_probability_max?.[0] ?? 0) >= 60
                  ? "Rain is likely today. Consider checking drainage and avoid unnecessary irrigation."
                  : current.relative_humidity_2m >= 75
                  ? "Humidity is high. Monitor crops for moisture-related fungal disease risk."
                  : "Current conditions appear suitable for normal field activities. Continue monitoring local crop conditions."}

              </p>

            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="text-center text-slate-500 text-sm mt-10 pb-6">
          LifeSync AI • Smart Weather • Student + Farmer Intelligence 🌱
        </div>

      </div>

    </div>
  );
}

export default Weather;