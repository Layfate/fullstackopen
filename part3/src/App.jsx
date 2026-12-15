import { useEffect, useState } from 'react'
import * as personsApi from './persons.js'

const canReplaceNumber = import.meta.env.MODE !== 'memory'

export default function App() {
  const [people, setPeople] = useState([])
  const [query, setQuery] = useState('')
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    personsApi.list(controller.signal)
      .then(setPeople)
      .catch((error) => {
        if (!controller.signal.aborted) {
          setNotice({ error: true, text: `Could not load contacts. ${error.message}` })
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  const forgetPerson = (id) => {
    setPeople((current) => current.filter((person) => person.id !== id))
  }

  const savePerson = async (event) => {
    event.preventDefault()
    const entry = { name: name.trim(), number: number.trim() }
    const existing = canReplaceNumber && people.find((person) => person.name === entry.name)

    if (existing && !window.confirm(`Replace the number for ${existing.name}?`)) {
      return
    }

    setBusy(true)
    setNotice(null)

    try {
      if (existing) {
        const saved = await personsApi.update(existing.id, entry)
        setPeople((current) => current.map((person) => person.id === saved.id ? saved : person))
        setNotice({ text: `Updated the number for ${saved.name}.` })
      } else {
        const saved = await personsApi.create(entry)
        setPeople((current) => [...current, saved])
        setNotice({ text: `Added ${saved.name}.` })
      }

      setName('')
      setNumber('')
    } catch (error) {
      if (existing && error.status === 404) {
        forgetPerson(existing.id)
      }

      setNotice({ error: true, text: error.message })
    } finally {
      setBusy(false)
    }
  }

  const deletePerson = async (person) => {
    if (!window.confirm(`Delete ${person.name}?`)) {
      return
    }

    setBusy(true)
    setNotice(null)

    try {
      await personsApi.remove(person.id)
      forgetPerson(person.id)
      setNotice({ text: `Deleted ${person.name}.` })
    } catch (error) {
      if (error.status === 404) {
        forgetPerson(person.id)
      }

      setNotice({ error: true, text: error.message })
    } finally {
      setBusy(false)
    }
  }

  const visiblePeople = people
    .filter((person) => person.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((first, second) => first.name.localeCompare(second.name))

  return (
    <main>
      <h1>Phonebook</h1>
      <section aria-labelledby="add-heading">
        <h2 id="add-heading">Add a contact</h2>
        <form onSubmit={savePerson}>
          <label>
            Name
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" required />
          </label>
          <label>
            Phone number
            <input type="tel" value={number} onChange={(event) => setNumber(event.target.value)} placeholder="040-1234567" required />
          </label>
          <button type="submit" disabled={loading || busy}>Save contact</button>
        </form>
      </section>

      {notice && <p className={notice.error ? 'notice error' : 'notice'} role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}

      <section aria-labelledby="contacts-heading">
        <header>
          <h2 id="contacts-heading">Contacts</h2>
          <label>
            Find by name
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
        </header>

        {loading && <p role="status">Loading contacts…</p>}
        {!loading && visiblePeople.length === 0 && <p>{query.trim() ? 'No matching contacts.' : 'No contacts yet.'}</p>}

        {visiblePeople.length > 0 && (
          <ul aria-label="Contacts">
            {visiblePeople.map((person) => (
              <li key={person.id}>
                <div>
                  <strong>{person.name}</strong>
                  <span>{person.number}</span>
                </div>
                <button type="button" className="delete" disabled={busy} aria-label={`Delete ${person.name}`} onClick={() => deletePerson(person)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
