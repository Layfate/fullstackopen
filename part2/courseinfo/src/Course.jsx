const Header = ({ name }) => <h2>{name}</h2>

const Part = ({ part }) => <li>{part.name} {part.exercises}</li>

const Content = ({ parts }) => (
  <ul>
    {parts.map((part) => <Part key={part.id} part={part} />)}
  </ul>
)

const Total = ({ parts }) => {
  const total = parts.reduce((sum, part) => sum + part.exercises, 0)
  return <p><strong>Total of {total} exercises</strong></p>
}

const Course = ({ course }) => (
  <section>
    <Header name={course.name} />
    <Content parts={course.parts} />
    <Total parts={course.parts} />
  </section>
)

export default Course
