import { NavLink, Route, Routes } from 'react-router-dom';

function Home() {
  return (
    <section className="card">
      <h1>Meal Plan</h1>
      <p>Choose recipes for your meals and stay within your budget.</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <header className="header">
        <nav className="container nav">
          <NavLink to="/" className="brand">Meal Plan</NavLink>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </main>
    </>
  );
}
