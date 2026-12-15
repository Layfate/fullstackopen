import { useState } from 'react'

const anecdotes = [
  'The team replaced a weekly status meeting with a dashboard. Now everyone comes to the dashboard review.',
  'A developer spent an hour debugging a missing icon. The icon was white, and so was the page.',
  'The migration test passed every time because the test database was empty.',
  'A midnight alert turned out to be a reminder the on-call engineer had set last month.',
  'The most popular feature in the new editor was the shortcut that opened the old one.',
  'A team traced an intermittent checkout failure to a test account whose birthday was February 29.',
]

const Anecdote = ({ text, votes }) => (
  <>
    <blockquote>{text}</blockquote>
    <p>{votes} {votes === 1 ? 'vote' : 'votes'}</p>
  </>
)

const App = () => {
  const [selected, setSelected] = useState(0)
  const [votes, setVotes] = useState(() => Array(anecdotes.length).fill(0))
  const leader = votes.indexOf(Math.max(...votes))

  const vote = () => {
    setVotes((previous) => {
      const updated = [...previous]
      updated[selected] += 1
      return updated
    })
  }

  const selectRandom = () => {
    // Sample the other anecdotes so clicking Next always changes the text.
    const index = Math.floor(Math.random() * (anecdotes.length - 1))
    setSelected(index >= selected ? index + 1 : index)
  }

  return (
    <main>
      <section aria-labelledby="current-anecdote">
        <h1 id="current-anecdote">Anecdote of the day</h1>
        <Anecdote text={anecdotes[selected]} votes={votes[selected]} />
        <button type="button" onClick={vote}>Vote</button>{' '}
        <button type="button" onClick={selectRandom}>Next anecdote</button>
      </section>
      <section aria-labelledby="leading-anecdote">
        <h2 id="leading-anecdote">Anecdote with the most votes</h2>
        <Anecdote text={anecdotes[leader]} votes={votes[leader]} />
      </section>
    </main>
  )
}

export default App
