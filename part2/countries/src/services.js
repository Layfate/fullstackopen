import axios from 'axios'

export const getCountries = async (signal) => {
  const { data } = await axios.get('https://studies.cs.helsinki.fi/restcountries/api/all', {
    signal,
    timeout: 10000,
  })
  return data.toSorted((first, second) => first.name.common.localeCompare(second.name.common))
}

export const getCapitalWeather = async (latitude, longitude, signal) => {
  const { data } = await axios.get('https://api.open-meteo.com/v1/forecast', {
    signal,
    timeout: 10000,
    params: {
      latitude,
      longitude,
      current: 'temperature_2m,weather_code,wind_speed_10m',
      wind_speed_unit: 'ms',
    },
  })
  if (!data.current || !data.current_units) throw new Error('Current weather is unavailable')

  return { conditions: data.current, units: data.current_units }
}
