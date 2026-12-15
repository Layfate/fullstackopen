import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_PHONEBOOK_API_URL || 'http://localhost:3001',
  timeout: 10000,
})

const personPath = (id) => `/persons/${encodeURIComponent(id)}`

export const getPersons = async (signal) => {
  const response = await api.get('/persons', { signal })
  return response.data
}

export const createPerson = async (person) => {
  const response = await api.post('/persons', person)
  return response.data
}

export const replacePerson = async (person) => {
  const response = await api.put(personPath(person.id), person)
  return response.data
}

export const deletePerson = (id) => api.delete(personPath(id))
