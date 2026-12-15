import styled, { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  :root {
    font-family: system-ui, sans-serif;
    color: #162820;
    background: #f5f7f2;
    line-height: 1.5;
  }
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }
  h1, h2, p { margin-block-start: 0; }
  a { color: #12553c; }
  :focus-visible { outline: 3px solid #357f56; outline-offset: 3px; }
`

export const Shell = styled.div`
  max-width: 52rem;
  margin-inline: auto;
  padding: 0 1.25rem 3rem;
`

export const Navigation = styled.nav`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  border-bottom: 1px solid #cad5ca;
  padding: 1.25rem 0;
  margin-bottom: 2rem;

  a { text-decoration: none; }
  a[aria-current='page'] { text-decoration: underline; text-underline-offset: .3em; }
  span { margin-inline-start: auto; }
`

export const Button = styled.button`
  appearance: none;
  border: 1px solid #276246;
  background: #f9fffa;
  color: #144330;
  padding: .5rem .9rem;
  font: inherit;
  border-radius: .45rem;
  cursor: pointer;

  &:hover:not(:disabled) { background: #e4f3e8; }
  &:disabled { opacity: .65; cursor: wait; }
`

export const Panel = styled.section`
  border: 1px solid #cad5ca;
  background: #fff;
  border-radius: .75rem;
  padding: 1.25rem;
  margin-bottom: .75rem;
  overflow-wrap: anywhere;
`

export const Form = styled.form`
  display: grid;
  gap: 1rem;
  max-width: 28rem;

  label { display: grid; gap: .25rem; }
  input {
    background: white;
    border: 1px solid #7d9285;
    border-radius: .35rem;
    padding: .5rem .65rem;
    font: inherit;
  }
  button { justify-self: start; }
`

export const Notice = styled.div`
  margin-bottom: 1rem;
  padding: .75rem 1rem;
  border-radius: .35rem;
  background: #e3f2e6;
  color: #153c28;

  &[role='alert'] {
    background: #fbe5e4;
    color: #831b19;
  }
`

export const List = styled.ul`
  display: grid;
  gap: .7rem;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    padding: .8rem 1rem;
    border: 1px solid #cad5ca;
    background: white;
    border-radius: .45rem;
  }
  a { font-weight: 600; }
`

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: .65rem;
  align-items: center;
`
