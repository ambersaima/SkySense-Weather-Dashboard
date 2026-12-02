
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity, Bell, CalendarDays, ChartNoAxesColumn, ChevronDown,
  Cloud, CloudRain, Compass, Droplets, Eye, Gauge, MapPin,
  Menu, Moon, Search, Settings, Sun, Sunrise, Sunset,
  Thermometer, Wind, X, Trash2, Bookmark, RefreshCw,
  CloudSun, CloudLightning, ArrowUpRight, Heart, Plus,
  CheckCircle2, AlertCircle, CloudFog, CloudSnow
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis, BarChart, Bar
} from 'recharts'

const API_KEY = (import.meta.env.VITE_WEATHER_API_KEY || '').trim()
const BASE_URL = 'https://api.openweathermap.org/data/2.5'

const initialWeather = {
  name: 'Dhaka',
  sys: { country: 'BD', sunrise: 0, sunset: 0 },
  timezone: 0,
  main: { temp: 23, feels_like: 22, humidity: 65, pressure: 1012 },
  weather: [{ main: 'Clouds', description: 'scattered clouds', icon: '02d' }],
  wind: { speed: 4.8 },
  clouds: { all: 28 },
  visibility: 9000,
  dt: Math.floor(Date.now() / 1000)
}

const sampleForecast = [
  { label: 'Today', temp: 23, icon: '02d', description: 'Cloudy', date: 'Today' },
  { label: 'Tomorrow', temp: 25, icon: '01d', description: 'Clear sky', date: 'Tomorrow' },
  { label: 'Friday', temp: 26, icon: '03d', description: 'Clouds', date: 'Friday' },
  { label: 'Saturday', temp: 24, icon: '10d', description: 'Rain', date: 'Saturday' },
  { label: 'Sunday', temp: 21, icon: '04d', description: 'Cloudy', date: 'Sunday' }
]

function getDate(unix, offset = 0, options = {}) {
  return new Date((unix + offset) * 1000).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    ...options
  })
}

function getTime(unix, offset = 0) {
  if (!unix) return '--:--'
  return new Date((unix + offset) * 1000).toLocaleTimeString('en-US', {
    timeZone: 'UTC',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function displayTemp(value, unit) {
  const celsius = Number(value)
  return Math.round(unit === 'F' ? (celsius * 9) / 5 + 32 : celsius)
}

/* WEATHER ICONS: Based on OpenWeather icon codes */

function WeatherIcon({ code, size = 55 }) {
  const isNight = code?.endsWith('n')
  const condition = code?.slice(0, 2)

  const iconProps = {
    size,
    strokeWidth: 1.7,
    className: 'weather-condition-icon'
  }

  switch (condition) {
    case '01':
      return isNight
        ? <Moon {...iconProps} fill="#C7D2FE" stroke="#818CF8" />
        : <Sun {...iconProps} fill="#FFD166" stroke="#F59E0B" />

    case '02':
      return <CloudSun {...iconProps} color="#F5A623" />

    case '03':
    case '04':
      return <Cloud {...iconProps} color="#94A3B8" fill="#CBD5E1" />

    case '09':
    case '10':
      return <CloudRain {...iconProps} color="#5398D5" />

    case '11':
      return <CloudLightning {...iconProps} color="#8B70D6" />

    case '13':
      return <CloudSnow {...iconProps} color="#69A9D5" />

    case '50':
      return <CloudFog {...iconProps} color="#94A3B8" />

    default:
      return <Sun {...iconProps} color="#F59E0B" />
  }
}

function ZapMark() {
  return (
    <svg viewBox="0 0 24 28" width="25" height="29" fill="none" aria-hidden="true">
      <path
        d="M13.8 1 3.7 15.1h7.1L9.5 27 20.4 11.8h-7.2L13.8 1Z"
        fill="currentColor"
      />
    </svg>
  )
}

async function requestWeather(endpoint, city) {
  const params = new URLSearchParams({
    q: city,
    appid: API_KEY,
    units: 'metric'
  })

  const response = await fetch(`${BASE_URL}/${endpoint}?${params}`)
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Invalid API key (401). Check your OpenWeather key and activation status.')
    }
    if (response.status === 404) {
      throw new Error('City not found. Check the spelling and try again.')
    }
    if (response.status === 429) {
      throw new Error('API request limit reached. Please try again later.')
    }
    throw new Error(data.message || `Weather request failed (${response.status}).`)
  }

  return data
}

function processForecast(data) {
  const days = new Map()

  data.list.forEach((item) => {
    const date = getDate(item.dt, data.city.timezone, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })

    if (!days.has(date)) days.set(date, item)
  })

  return [...days.values()].slice(0, 5).map((item, index) => ({
    label: index === 0
      ? 'Today'
      : getDate(item.dt, data.city.timezone, { weekday: 'long' }),
    date: getDate(item.dt, data.city.timezone, { month: 'short', day: 'numeric' }),
    temp: Math.round(item.main.temp),
    min: Math.round(item.main.temp_min),
    max: Math.round(item.main.temp_max),
    icon: item.weather[0].icon,
    description: item.weather[0].description,
    humidity: item.main.humidity,
    wind: item.wind.speed
  }))
}

function Sidebar({ active, setActive, mobileOpen, setMobileOpen }) {
  const links = [
    { id: 'dashboard', label: 'Dashboard', icon: ChartNoAxesColumn },
    { id: 'analytics', label: 'Analytics', icon: Activity },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'locations', label: 'Locations', icon: MapPin },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays }
  ]

  return (
    <>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><ZapMark /></span>
          <span>SkySense</span>
        </div>

        <nav className="side-nav" aria-label="Main navigation">
          {links.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${active === id ? 'active' : ''}`}
              onClick={() => {
                setActive(id)
                setMobileOpen(false)
              }}
              title={label}
            >
              <Icon size={21} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <button
          className={`nav-item settings-link ${active === 'settings' ? 'active' : ''}`}
          onClick={() => {
            setActive('settings')
            setMobileOpen(false)
          }}
          title="Settings"
        >
          <Settings size={21} />
          <span>Settings</span>
        </button>

        <div className="sidebar-bottom">
          <button
            className="back-button"
            onClick={() => setActive('dashboard')}
            title="Back to dashboard"
          >
            ↶
          </button>
        </div>
      </aside>
    </>
  )
}

function MetricCard({ icon: Icon, title, status, value, unit, tone = 'blue' }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon size={29} />
      </div>
      <div className="metric-copy">
        <div className="metric-title">{title}</div>
        <div className="metric-status">{status}</div>
      </div>
      <div className="metric-value">
        {value}<span>{unit}</span>
      </div>
    </div>
  )
}

function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="page-heading">
      <div>
        <span className="page-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  )
}

function EmptyMessage({ icon: Icon = Cloud, title, description }) {
  return (
    <div className="empty-message">
      <Icon size={38} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

function App() {
  const [weather, setWeather] = useState(initialWeather)
  const [forecast, setForecast] = useState(sampleForecast)
  const [cityInput, setCityInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(!API_KEY)
  const [active, setActive] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [unit, setUnit] = useState('C')
  const [savedCities, setSavedCities] = useState(['London', 'Dubai'])
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [chartPeriod, setChartPeriod] = useState('5 days')
  const [lastUpdated, setLastUpdated] = useState(null)

  const timezone = weather.timezone || 0
  const cityName = weather.name || 'Dhaka'
  const country = weather.sys?.country || ''
  const temp = displayTemp(weather.main?.temp ?? 23, unit)
  const condition = weather.weather?.[0]?.description || 'scattered clouds'

  const sunrise = getTime(weather.sys?.sunrise, timezone)
  const sunset = getTime(weather.sys?.sunset, timezone)

  const rainAmount = weather.rain?.['1h'] ?? weather.rain?.['3h'] ?? 0

  const chartData = useMemo(() => {
    return forecast.map((item) => ({
      time: item.label.length > 5 ? item.label.slice(0, 3) : item.label,
      temperature: displayTemp(item.temp, unit),
      humidity: item.humidity ?? 0
    }))
  }, [forecast, unit])

  const loadWeather = useCallback(async (city) => {
    if (!API_KEY) {
      setNotice(true)
      setError('API key missing. Add VITE_WEATHER_API_KEY to your root .env file.')
      return
    }

    if (!city.trim()) return

    setLoading(true)
    setError('')
    setNotice(false)

    try {
      const [currentData, forecastData] = await Promise.all([
        requestWeather('weather', city),
        requestWeather('forecast', city)
      ])

      setWeather(currentData)
      setForecast(processForecast(forecastData))
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message || 'Unable to load weather. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (API_KEY) loadWeather('Dhaka')
  }, [loadWeather])

  function handleSearch(e) {
    e.preventDefault()
    const city = cityInput.trim()
    if (city) {
      loadWeather(city)
      setCityInput('')
    }
  }

  function saveCurrentCity() {
    setSavedCities((previous) =>
      previous.some((name) => name.toLowerCase() === cityName.toLowerCase())
        ? previous
        : [...previous, cityName]
    )
  }

  function removeCity(city) {
    setSavedCities((previous) => previous.filter((name) => name !== city))
  }

  const metrics = [
    {
      icon: Thermometer,
      title: 'Feels Like',
      status: 'Perceived temperature',
      value: displayTemp(weather.main?.feels_like ?? 22, unit),
      unit: `°${unit}`
    },
    {
      icon: Wind,
      title: 'Wind',
      status: 'Current wind speed',
      value: Math.round((weather.wind?.speed ?? 4.8) * 3.6),
      unit: ' km/h',
      tone: 'teal'
    },
    {
      icon: CloudRain,
      title: 'Rain Amount',
      status: 'Recent precipitation',
      value: rainAmount,
      unit: ' mm'
    },
    {
      icon: Droplets,
      title: 'Humidity',
      status: 'Relative humidity',
      value: weather.main?.humidity ?? 65,
      unit: '%'
    },
    {
      icon: Gauge,
      title: 'Pressure',
      status: 'Atmospheric pressure',
      value: weather.main?.pressure ?? 1012,
      unit: ' hPa',
      tone: 'pink'
    },
    {
      icon: Cloud,
      title: 'Cloud Cover',
      status: 'Sky coverage',
      value: weather.clouds?.all ?? 28,
      unit: '%'
    }
  ]

  const visibleChartData = chartPeriod === 'Today'
    ? chartData.slice(0, 1)
    : chartData

  function renderChart(title = 'Temperature predictions') {
    return (
      <section className="chart-card">
        <div className="chart-heading">
          <div>
            <h2>{title}</h2>
            <p>Weather outlook · °{unit}</p>
          </div>
          <select
            className="period-button"
            value={chartPeriod}
            onChange={(e) => setChartPeriod(e.target.value)}
            aria-label="Chart period"
          >
            <option>Today</option>
            <option>5 days</option>
          </select>
        </div>

        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={visibleChartData} margin={{ top: 12, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6668ed" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#6668ed" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#edf0fa" strokeDasharray="4 5" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#a0a4b5', fontSize: 11 }} />
              <YAxis hide domain={['dataMin - 3', 'dataMax + 3']} />
              <Tooltip formatter={(value) => [`${value}°${unit}`, 'Temperature']} />
              <Area
                type="monotone"
                dataKey="temperature"
                stroke="#6566e9"
                strokeWidth={3}
                fill="url(#tempFill)"
                dot={{ r: 4, fill: '#6566e9', stroke: '#fff', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    )
  }

  function renderDashboard() {
    return (
      <div className="dashboard-grid">
        <section className="center-column">
          <section className="hero-weather">
            <div className="current-weather">
              <div className="current-top">
                <div className="current-temp">
                  {temp}<span>°{unit}</span>
                </div>
                <WeatherIcon code={weather.weather?.[0]?.icon} size={95} />
              </div>
              <div className="today-label">
                Today · {getDate(weather.dt || Date.now() / 1000, timezone, {
                  weekday: 'long', month: 'long', day: 'numeric'
                })}
              </div>
              <h1>{condition.charAt(0).toUpperCase() + condition.slice(1)}</h1>
              <div className="current-place">
                <MapPin size={14} /> {cityName}, {country}
              </div>
            </div>

            <div className="forecast-cards">
              {forecast.slice(0, 3).map((item, index) => (
                <div className="forecast-card" key={`${item.label}-${index}`}>
                  <WeatherIcon code={item.icon} size={55} />
                  <strong>{displayTemp(item.temp, unit)}°</strong>
                  <b>{item.label}</b>
                  <span>{item.description || 'Forecast'}</span>
                </div>
              ))}
            </div>

            <button className="stats-card" onClick={() => setActive('analytics')}>
              <span>Check<br />Full Stats</span>
              <span className="stats-arrow"><ArrowUpRight size={19} /></span>
            </button>
          </section>

          <div className="section-heading">
            <h2>Today’s Highlights</h2>
            <span>{lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Weather insights'}</span>
          </div>

          <section className="metrics-grid">
            {metrics.map((metric) => (
              <MetricCard key={metric.title} {...metric} />
            ))}
          </section>

          {renderChart('Today Temperature predictions')}
        </section>

        <aside className="right-column">
          <section className="cities-panel">
            <div className="panel-heading">
              <h2>Saved Cities</h2>
              <button onClick={() => setActive('locations')}>View All</button>
            </div>
            <div className="city-list">
              {savedCities.slice(0, 4).map((city, index) => (
                <button
                  className={`city-card city-bg-${index % 4}`}
                  key={city}
                  onClick={() => loadWeather(city)}
                >
                  <span className="city-info">
                    <strong>{city}</strong>
                    <small>Click to view weather</small>
                    <small>Open city forecast</small>
                  </span>
                  <ArrowUpRight size={19} />
                </button>
              ))}
              {savedCities.length === 0 && (
                <p className="muted-text">No saved cities yet.</p>
              )}
            </div>
          </section>

          <section className="sun-card">
            <div className="sun-arc">
              <div className="arc-track" />
              <div className="sun-dot"><Sun size={19} /></div>
              <div className="sun-time">Sunrise & Sunset</div>
            </div>
            <div className="sun-labels">
              <div>
                <span><Sunrise size={15} /> Sunrise</span>
                <strong>{sunrise}</strong>
              </div>
              <div>
                <span><Sunset size={15} /> Sunset</span>
                <strong>{sunset}</strong>
              </div>
            </div>
            <div className="sun-tomorrow">
              <div><span>Sunrise</span><strong>{sunrise}</strong></div>
              <div className="tomorrow">Today</div>
              <div><span>Sunset</span><strong>{sunset}</strong></div>
            </div>
          </section>

          <section className="air-card">
            <div className="air-heading">
              <div><h2>Weather details</h2><p>Current conditions</p></div>
              <Gauge size={21} />
            </div>
            <div className="detail-row">
              <span><Eye size={16} /> Visibility</span>
              <strong>{((weather.visibility ?? 9000) / 1000).toFixed(1)} km</strong>
            </div>
            <div className="detail-row">
              <span><Gauge size={16} /> Pressure</span>
              <strong>{weather.main?.pressure ?? 1012} hPa</strong>
            </div>
            <div className="detail-row">
              <span><Droplets size={16} /> Humidity</span>
              <strong>{weather.main?.humidity ?? 65}%</strong>
            </div>
          </section>
        </aside>
      </div>
    )
  }

  function renderAnalytics() {
    return (
      <section className="page-content">
        <PageHeading
          eyebrow="WEATHER INSIGHTS"
          title="Analytics"
          description={`Weather statistics and temperature trends for ${cityName}, ${country}.`}
        >
          <button className="primary-action" onClick={() => loadWeather(cityName)}>
            <RefreshCw size={16} /> Refresh data
          </button>
        </PageHeading>

        <div className="metrics-grid">
          {metrics.map((metric) => <MetricCard key={metric.title} {...metric} />)}
        </div>

        {renderChart('Temperature trend')}

        <section className="content-card">
          <h2>Forecast comparison</h2>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} stroke="#edf0fa" strokeDasharray="4 5" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip />
                <Bar dataKey="temperature" fill="#6566e9" radius={[7, 7, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </section>
    )
  }

  function renderExplore() {
    return (
      <section className="page-content">
        <PageHeading
          eyebrow="DISCOVER WEATHER"
          title="Explore cities"
          description="Search for a city to see its current weather and forecast."
        />

        <form className="explore-search" onSubmit={handleSearch}>
          <Search size={20} />
          <input
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Enter a city name, e.g. Mumbai..."
          />
          <button className="primary-action" type="submit" disabled={loading || !cityInput.trim()}>
            {loading ? 'Searching...' : 'Search weather'}
          </button>
        </form>

        <h2 className="subsection-title">Popular cities</h2>
        <div className="explore-grid">
          {['Mumbai', 'London', 'Dubai', 'New York', 'Tokyo', 'Istanbul'].map((city) => (
            <button className="explore-city-card" key={city} onClick={() => loadWeather(city)}>
              <span className="explore-city-icon"><CloudSun size={26} /></span>
              <span><strong>{city}</strong><small>Explore current weather</small></span>
              <ArrowUpRight size={18} />
            </button>
          ))}
        </div>

        <section className="content-card current-city-card">
          <div>
            <span className="page-eyebrow">CURRENTLY VIEWING</span>
            <h2>{cityName}, {country}</h2>
            <p>{condition}</p>
          </div>
          <div className="current-city-temp">
            <WeatherIcon code={weather.weather?.[0]?.icon} size={65} />
            <strong>{temp}°{unit}</strong>
          </div>
          <button className="secondary-action" onClick={saveCurrentCity}>
            <Bookmark size={16} /> Save this city
          </button>
        </section>
      </section>
    )
  }

  function renderLocations() {
    return (
      <section className="page-content">
        <PageHeading
          eyebrow="YOUR PLACES"
          title="Saved locations"
          description="Keep your favourite cities together and open their weather with one click."
        >
          <button className="primary-action" onClick={saveCurrentCity}>
            <Plus size={17} /> Save current city
          </button>
        </PageHeading>

        {savedCities.length === 0 ? (
          <EmptyMessage
            icon={MapPin}
            title="No saved locations"
            description="Search for a city and save it to see it here."
          />
        ) : (
          <div className="locations-list">
            {savedCities.map((city, index) => (
              <div className="location-item" key={city}>
                <div className="location-item-icon"><MapPin size={21} /></div>
                <div className="location-item-info">
                  <strong>{city}</strong>
                  <small>Saved location</small>
                </div>
                <button className="secondary-action" onClick={() => loadWeather(city)}>
                  View weather <ArrowUpRight size={15} />
                </button>
                <button className="delete-action" onClick={() => removeCity(city)} aria-label={`Remove ${city}`}>
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    )
  }

  function renderCalendar() {
    return (
      <section className="page-content">
        <PageHeading
          eyebrow="UPCOMING WEATHER"
          title="5-day forecast"
          description={`Daily weather forecast for ${cityName}, ${country}.`}
        >
          <button className="secondary-action" onClick={() => loadWeather(cityName)}>
            <RefreshCw size={16} /> Refresh
          </button>
        </PageHeading>

        <div className="calendar-list">
          {forecast.map((item, index) => (
            <div className="calendar-item" key={`${item.date}-${index}`}>
              <div className="calendar-day">
                <strong>{item.label}</strong>
                <small>{item.date}</small>
              </div>
              <WeatherIcon code={item.icon} size={58} />
              <div className="calendar-condition">
                <strong>{item.description}</strong>
                <small>Humidity: {item.humidity ?? '—'}%</small>
              </div>
              <div className="calendar-temperature">
                <strong>{displayTemp(item.max ?? item.temp, unit)}°</strong>
                <span>{displayTemp(item.min ?? item.temp, unit)}°</span>
              </div>
            </div>
          ))}
        </div>

        <div className="content-card">
          <h2>Temperature outlook</h2>
          {renderChart('5-day temperature outlook')}
        </div>
      </section>
    )
  }

  function renderSettings() {
    return (
      <section className="page-content">
        <PageHeading
          eyebrow="PREFERENCES"
          title="Settings"
          description="Personalise your SkySense dashboard."
        />

        <section className="settings-list">
          <div className="settings-row">
            <div className="settings-icon"><Thermometer size={21} /></div>
            <div className="settings-copy">
              <strong>Temperature unit</strong>
              <small>Choose Celsius or Fahrenheit.</small>
            </div>
            <div className="unit-switch">
              <button className={unit === 'C' ? 'selected' : ''} onClick={() => setUnit('C')}>°C</button>
              <button className={unit === 'F' ? 'selected' : ''} onClick={() => setUnit('F')}>°F</button>
            </div>
          </div>

          <div className="settings-row">
            <div className="settings-icon"><Moon size={21} /></div>
            <div className="settings-copy">
              <strong>Dark mode</strong>
              <small>Switch between light and dark appearance.</small>
            </div>
            <button
              className={`switch-control ${dark ? 'on' : ''}`}
              onClick={() => setDark((value) => !value)}
              aria-pressed={dark}
            >
              <span />
            </button>
          </div>

          <div className="settings-row">
            <div className="settings-icon"><MapPin size={21} /></div>
            <div className="settings-copy">
              <strong>Default city</strong>
              <small>Current dashboard location: {cityName}, {country}.</small>
            </div>
            <button className="secondary-action" onClick={() => setActive('explore')}>
              Change city
            </button>
          </div>

          <div className="settings-row">
            <div className="settings-icon"><RefreshCw size={21} /></div>
            <div className="settings-copy">
              <strong>Refresh weather</strong>
              <small>Fetch the latest weather data for the current city.</small>
            </div>
            <button className="secondary-action" onClick={() => loadWeather(cityName)}>
              Refresh now
            </button>
          </div>
        </section>
      </section>
    )
  }

  const pageContent = {
    dashboard: renderDashboard,
    analytics: renderAnalytics,
    explore: renderExplore,
    locations: renderLocations,
    calendar: renderCalendar,
    settings: renderSettings
  }

  return (
    <div className={`app-shell ${dark ? 'dark-mode' : ''}`}>
      <Sidebar
        active={active}
        setActive={setActive}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={23} />
          </button>

          <div className="location-label">
            <MapPin size={18} fill="currentColor" />
            <span>{cityName}, {country}</span>
          </div>

          <form className="search-form" onSubmit={handleSearch}>
            <Search size={19} />
            <input
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Search city..."
              aria-label="Search city"
            />
            <button type="submit" disabled={loading || !cityInput.trim()}>
              {loading ? 'Loading...' : 'Search'}
            </button>
          </form>

          <div className="top-actions">
            <div className="notification-wrap">
              <button
                className="icon-button notification"
                onClick={() => setNotificationsOpen((value) => !value)}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={20} />
                {error && <span className="notification-dot" />}
              </button>

              {notificationsOpen && (
                <div className="notification-panel">
                  <div className="notification-panel-heading">
                    <strong>Notifications</strong>
                    <button onClick={() => setNotificationsOpen(false)} aria-label="Close notifications">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="notification-item">
                    {error ? <AlertCircle size={19} /> : <CheckCircle2 size={19} />}
                    <div>
                      <strong>{error ? 'Weather request issue' : 'SkySense is ready'}</strong>
                      <p>{error || `Viewing weather for ${cityName}.`}</p>
                    </div>
                  </div>
                  {notice && <p className="notification-note">Add your OpenWeather API key to enable live data.</p>}
                </div>
              )}
            </div>

            <button
              className="theme-toggle"
              onClick={() => setDark((value) => !value)}
              aria-label="Toggle dark mode"
            >
              <Moon size={17} />
              <span className="toggle-sun"><Sun size={16} /></span>
            </button>
          </div>
        </header>

        {notice && (
          <div className="api-notice">
            <span><strong>Demo preview:</strong> Add your OpenWeather API key in the root <code>.env</code> file to enable live weather.</span>
            <button onClick={() => setNotice(false)} aria-label="Dismiss notice"><X size={16} /></button>
          </div>
        )}

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button onClick={() => setError('')} aria-label="Dismiss error"><X size={16} /></button>
          </div>
        )}

        <div className="page-transition" key={active}>
          {pageContent[active]()}
        </div>

        {loading && <div className="loading-bar"><span /></div>}

        <footer className="footer">
          SkySense Weather <span>·</span> Weather data powered by OpenWeather
        </footer>
      </main>
    </div>
  )
}

export default App
