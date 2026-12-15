const baseUrl = '/api/persons'

async function request(url, options) {
  const response = await fetch(url, options)

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw Object.assign(new Error(body?.error ?? `Request failed (${response.status}).`), {
      status: response.status,
    })
  }

  return response.status === 204 ? null : response.json()
}

const writePerson = (url, method, person) => request(url, {
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(person),
})

export const list = (signal) => request(baseUrl, { signal })
export const create = (person) => writePerson(baseUrl, 'POST', person)
export const update = (id, person) => writePerson(`${baseUrl}/${id}`, 'PUT', person)
export const remove = (id) => request(`${baseUrl}/${id}`, { method: 'DELETE' })
