import { useEffect, useState } from 'react'
import { getCapitalWeather } from './services.js'

const weatherConditions = [
  { codes: [0], icon: '☀️', label: 'Clear sky' },
  { codes: [1, 2, 3], icon: '☁️', label: 'Cloudy' },
  { codes: [45, 48], icon: '🌫️', label: 'Fog' },
  { codes: [51, 53, 55, 56, 57], icon: '🌦️', label: 'Drizzle' },
  { codes: [61, 63, 65, 66, 67, 80, 81, 82], icon: '🌧️', label: 'Rain' },
  { codes: [71, 73, 75, 77, 85, 86], icon: '❄️', label: 'Snow' },
  { codes: [95, 96, 99], icon: '⛈️', label: 'Thunderstorm' },
]

const Weather = ({ capital, latitude, longitude }) => {
  const [report, setReport] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getCapitalWeather(latitude, longitude, controller.signal)
      .then(setReport)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })

    return () => controller.abort()
  }, [latitude, longitude])

  const glyph = weatherConditions.find(({ codes }) => codes.includes(report?.conditions.weather_code))

  return (
    <section>
      <h3>Weather in {capital}</h3>
      {failed && <p role="alert">Weather could not be loaded.</p>}
      {!report && !failed && <p role="status">Loading weather…</p>}
      {report && (
        <>
          {glyph && <p><span aria-hidden="true">{glyph.icon}</span> {glyph.label}</p>}
          <p>Temperature {report.conditions.temperature_2m} {report.units.temperature_2m}</p>
          <p>Wind {report.conditions.wind_speed_10m} {report.units.wind_speed_10m}</p>
        </>
      )}
    </section>
  )
}

export default Weather
