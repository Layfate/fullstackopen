import { useEffect, useState } from 'react'
import { getCountries } from './services.js'
import Weather from './Weather.jsx'

const CountryDetails = ({ country }) => {
  const capitals = country.capital ?? []
  const languages = Object.values(country.languages ?? {})
  const [latitude, longitude] = country.capitalInfo?.latlng ?? []
  const hasCapitalWeather = capitals.length > 0 && Number.isFinite(latitude) && Number.isFinite(longitude)

  return (
    <article>
      <h2>{country.name.common}</h2>
      <dl>
        <dt>Capital</dt>
        <dd>{capitals.join(', ') || 'No capital listed'}</dd>
        <dt>Area</dt>
        <dd>{country.area.toLocaleString()} km²</dd>
      </dl>
      <h3>Languages</h3>
      {languages.length > 0 ? (
        <ul>{languages.map((language) => <li key={language}>{language}</li>)}</ul>
      ) : <p>No languages listed.</p>}
      {country.flags?.png && (
        <img src={country.flags.png} alt={country.flags.alt || `Flag of ${country.name.common}`} width="180" />
      )}
      {hasCapitalWeather ? (
        <Weather capital={capitals[0]} latitude={latitude} longitude={longitude} />
      ) : <p>Capital weather is unavailable.</p>}
    </article>
  )
}

const SearchResults = ({ matches, onSelect }) => {
  if (matches.length > 10) return <p>Too many matches. Enter a more specific name.</p>
  if (matches.length === 0) return <p>No countries match your search.</p>

  return (
    <ul>
      {matches.map((country) => (
        <li key={country.cca3}>
          {country.name.common}{' '}
          <button type="button" aria-label={`Show ${country.name.common}`} onClick={() => onSelect(country.cca3)}>
            Show
          </button>
        </li>
      ))}
    </ul>
  )
}

const App = () => {
  const [countries, setCountries] = useState(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedCode, setSelectedCode] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    getCountries(controller.signal)
      .then(setCountries)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })

    return () => controller.abort()
  }, [])

  const changeQuery = (event) => {
    setQuery(event.target.value)
    setSelectedCode(null)
  }

  const search = query.trim().toLowerCase()
  const matches = (countries ?? []).filter((country) => country.name.common.toLowerCase().includes(search))
  const selected = matches.find((country) => country.cca3 === selectedCode)
    ?? (matches.length === 1 ? matches[0] : null)

  return (
    <main>
      <h1>Country explorer</h1>
      <label>
        Find countries{' '}
        <input type="search" value={query} onChange={changeQuery} />
      </label>
      {failed && <p role="alert">Country data could not be loaded.</p>}
      {!countries && !failed && <p role="status">Loading countries…</p>}
      {countries && search && (selected ? (
        <CountryDetails key={selected.cca3} country={selected} />
      ) : <SearchResults matches={matches} onSelect={setSelectedCode} />)}
    </main>
  )
}

export default App
