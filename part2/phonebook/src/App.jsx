import { useEffect, useState } from 'react'
import { createPerson, deletePerson, getPersons, replacePerson } from './personService.js'
import './styles.css'

const Filter = ({ value, onChange }) => (
  <label>
    Find by name
    <input type="search" value={value} onChange={onChange} />
  </label>
)

const PersonForm = ({ name, number, onNameChange, onNumberChange, onSubmit, disabled }) => (
  <form onSubmit={onSubmit}>
    <label>
      Name
      <input value={name} onChange={onNameChange} autoComplete="name" required />
    </label>
    <label>
      Number
      <input type="tel" value={number} onChange={onNumberChange} autoComplete="tel" required />
    </label>
    <button type="submit" disabled={disabled}>Add</button>
  </form>
)

const Persons = ({ people, onDelete, disabled }) => {
  if (people.length === 0) return <p>No matching entries.</p>

  return (
    <ul className="people">
      {people.map((person) => (
        <li key={person.id}>
          <span>{person.name} {person.number}</span>
          <button type="button" onClick={() => onDelete(person)} disabled={disabled}>
            Delete {person.name}
          </button>
        </li>
      ))}
    </ul>
  )
}

const Notification = ({ notice }) => {
  if (!notice) return null

  return (
    <p className={`notification ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
      {notice.message}
    </p>
  )
}

const normalizeName = (name) => name.trim().toLowerCase()

const App = () => {
  const [people, setPeople] = useState([])
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notice, setNotice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getPersons(controller.signal)
      .then(setPeople)
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!notice) return undefined

    const timer = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(timer)
  }, [notice])

  const announce = (type, message) => setNotice({ type, message })

  const forgetPerson = (id) => {
    setPeople((previous) => previous.filter((person) => person.id !== id))
  }

  const addOrUpdatePerson = async (event) => {
    event.preventDefault()
    if (loading || loadError || saving) return

    const entry = { name: name.trim(), number: number.trim() }
    if (!entry.name || !entry.number) {
      announce('error', 'Enter both a name and a number.')
      return
    }

    const existing = people.find((person) => normalizeName(person.name) === normalizeName(entry.name))
    if (existing?.number === entry.number) {
      window.alert(`${existing.name} already has that number.`)
      return
    }
    if (existing && !window.confirm(`Replace the number for ${existing.name}?`)) return

    setSaving(true)
    try {
      if (existing) {
        const saved = await replacePerson({ ...existing, number: entry.number })
        setPeople((previous) => previous.map((person) => person.id === saved.id ? saved : person))
        announce('success', `Updated the number for ${saved.name}.`)
      } else {
        const saved = await createPerson(entry)
        setPeople((previous) => [...previous, saved])
        announce('success', `Added ${saved.name}.`)
      }
      setName('')
      setNumber('')
    } catch (error) {
      if (existing && error.response?.status === 404) {
        forgetPerson(existing.id)
        announce('error', `${existing.name} was removed from the server.`)
      } else {
        announce('error', 'The entry could not be saved. Try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  const removePerson = async (person) => {
    if (saving || !window.confirm(`Delete ${person.name}?`)) return

    setSaving(true)
    try {
      await deletePerson(person.id)
      forgetPerson(person.id)
      announce('success', `Deleted ${person.name}.`)
    } catch (error) {
      if (error.response?.status === 404) {
        forgetPerson(person.id)
        announce('error', `${person.name} was already removed from the server.`)
      } else {
        announce('error', `Could not delete ${person.name}. Try again.`)
      }
    } finally {
      setSaving(false)
    }
  }

  const visiblePeople = people.filter((person) => normalizeName(person.name).includes(normalizeName(filter)))

  return (
    <main>
      <h1>Phonebook</h1>
      <Notification notice={notice} />
      <Filter value={filter} onChange={(event) => setFilter(event.target.value)} />

      <h2>Add an entry</h2>
      <PersonForm
        name={name}
        number={number}
        onNameChange={(event) => setName(event.target.value)}
        onNumberChange={(event) => setNumber(event.target.value)}
        onSubmit={addOrUpdatePerson}
        disabled={loading || loadError || saving}
      />

      <h2>Numbers</h2>
      {loading && <p role="status">Loading numbers…</p>}
      {loadError && <p role="alert">Could not load the phonebook. Start the server and reload this page.</p>}
      {!loading && !loadError && <Persons people={visiblePeople} onDelete={removePerson} disabled={saving} />}
    </main>
  )
}

export default App
