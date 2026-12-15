const Header = ({ name }) => <h1>{name}</h1>

const Part = ({ part }) => <p>{part.name} {part.exercises}</p>

const Content = ({ parts: [first, second, third] }) => (
  <section aria-label="Course parts">
    <Part part={first} />
    <Part part={second} />
    <Part part={third} />
  </section>
)

const Total = ({ parts: [first, second, third] }) => (
  <p>Number of exercises {first.exercises + second.exercises + third.exercises}</p>
)

const App = () => {
  const course = {
    name: 'Half Stack application development',
    parts: [
      { name: 'Fundamentals of React', exercises: 10 },
      { name: 'Using props to pass data', exercises: 7 },
      { name: 'State of a component', exercises: 14 },
    ],
  }

  return (
    <main>
      <Header name={course.name} />
      <Content parts={course.parts} />
      <Total parts={course.parts} />
    </main>
  )
}

export default App
