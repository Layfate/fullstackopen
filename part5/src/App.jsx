import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BlogDetails } from './Blog'
import Classic from './Classic'
import { BlogForm, LoginForm } from './forms'
import { Button, List, Navigation, Notice, Panel, Shell } from './styles'
import useBloglist from './useBloglist'

function Header({ user, logout }) {
  const navigate = useNavigate()
  function signOut() {
    logout()
    navigate('/')
  }

  return (
    <Navigation aria-label="Main navigation">
      <NavLink to="/" end>Blogs</NavLink>
      {user ? (
        <>
          <NavLink to="/new">New blog</NavLink>
          <span>Signed in as {user.name || user.username}</span>
          <Button onClick={signOut}>Log out</Button>
        </>
      ) : <NavLink to="/login">Log in</NavLink>}
    </Navigation>
  )
}

function BlogList({ blogs, loading }) {
  if (loading) return <p role="status">Loading blogs…</p>
  return (
    <>
      <h1>Blogs</h1>
      {blogs.length === 0 && <p>No blogs yet.</p>}
      <List aria-label="Blogs">
        {blogs.map((blog) => (
          <li key={blog.id}>
            <Link to={'/blogs/' + encodeURIComponent(blog.id)}>{blog.title}</Link>
            {' by ' + blog.author}
          </li>
        ))}
      </List>
    </>
  )
}

function SingleBlog({ model }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const blog = model.blogs.find((item) => item.id === id)

  if (model.loading) return <p role="status">Loading blog…</p>
  if (!blog) return <p>Blog not found.</p>

  async function remove(item) {
    if (await model.remove(item)) navigate('/')
  }

  return (
    <Panel as="article">
      <h1>{blog.title}</h1>
      <h2>{blog.author}</h2>
      <BlogDetails blog={blog} user={model.user} onLike={model.like} onDelete={remove} />
    </Panel>
  )
}

function LoginPage({ user, login }) {
  const navigate = useNavigate()
  if (user) return <Navigate to="/" replace />

  async function submit(credentials) {
    if (await login(credentials)) navigate('/')
  }

  return <Panel><h1>Log in</h1><LoginForm onLogin={submit} /></Panel>
}

function NewBlogPage({ user, create }) {
  const navigate = useNavigate()
  if (!user) return <Navigate to="/login" replace />

  async function submit(fields) {
    const saved = await create(fields)
    if (saved) navigate('/')
    return saved
  }

  return <Panel><h1>New blog</h1><BlogForm onCreate={submit} /></Panel>
}

export default function App() {
  const model = useBloglist()
  const location = useLocation()
  const currentNotice = model.notice

  return (
    <Shell>
      {location.pathname !== '/classic' && <Header user={model.user} logout={model.logout} />}
      {currentNotice && (
        <Notice role={currentNotice.kind === 'error' ? 'alert' : 'status'}>
          {currentNotice.text}
        </Notice>
      )}
      <main>
        <Routes>
          <Route path="/" element={<BlogList blogs={model.blogs} loading={model.loading} />} />
          <Route path="/login" element={<LoginPage user={model.user} login={model.login} />} />
          <Route path="/new" element={<NewBlogPage user={model.user} create={model.create} />} />
          <Route path="/blogs/:id" element={<SingleBlog model={model} />} />
          <Route path="/classic" element={<Classic model={model} />} />
          <Route path="*" element={<p>Page not found. <Link to="/">View blogs</Link></p>} />
        </Routes>
      </main>
    </Shell>
  )
}
