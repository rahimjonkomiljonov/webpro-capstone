import { Link } from 'react-router-dom';
import { profile } from '../data.js';
import { useApi } from '../api.js';

// Hero plus three numbers from GET /api/stats.
function Home() {
  const { data, error } = useApi('/api/stats');
  const stats = [
    { value: data?.projects ?? '–', label: 'featured projects' },
    { value: data?.technologies ?? '–', label: 'technologies used in them' },
    { value: data?.messages ?? '–', label: 'messages received by the server' },
  ];

  return (
    <>
      <section className="hero">
        <p className="eyebrow">{profile.role}</p>
        <h1>Hi, I’m <span className="marker">Rahimjon</span></h1>
        <p className="lead">{profile.bio}</p>
        <div className="actions">
          <Link to="/projects" className="button">See my projects</Link>
          <Link to="/contact" className="button ghost">Contact me</Link>
        </div>
      </section>
      <ul className="stats">
        {stats.map((s) => (
          <li key={s.label} className="card">
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
      {error && <p className="muted" role="status">The live numbers are not available: {error}</p>}
    </>
  );
}

export default Home;
