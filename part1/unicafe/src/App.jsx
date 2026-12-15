import { useState } from 'react'

const Button = ({ onClick, children }) => (
  <button type="button" onClick={onClick}>{children}</button>
)

const StatisticLine = ({ label, value }) => (
  <tr>
    <th scope="row">{label}</th>
    <td>{value}</td>
  </tr>
)

const Statistics = ({ good, neutral, bad }) => {
  const total = good + neutral + bad

  if (total === 0) return <p>No feedback given</p>

  const average = (good - bad) / total
  const positive = (good / total) * 100

  return (
    <table aria-label="Feedback statistics">
      <tbody>
        <StatisticLine label="good" value={good} />
        <StatisticLine label="neutral" value={neutral} />
        <StatisticLine label="bad" value={bad} />
        <StatisticLine label="all" value={total} />
        <StatisticLine label="average" value={average.toFixed(2)} />
        <StatisticLine label="positive" value={`${positive.toFixed(1)}%`} />
      </tbody>
    </table>
  )
}

const App = () => {
  const [good, setGood] = useState(0)
  const [neutral, setNeutral] = useState(0)
  const [bad, setBad] = useState(0)

  return (
    <main>
      <h1>Give feedback</h1>
      <Button onClick={() => setGood((count) => count + 1)}>good</Button>{' '}
      <Button onClick={() => setNeutral((count) => count + 1)}>neutral</Button>{' '}
      <Button onClick={() => setBad((count) => count + 1)}>bad</Button>
      <h2>Statistics</h2>
      <Statistics good={good} neutral={neutral} bad={bad} />
    </main>
  )
}

export default App
