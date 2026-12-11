import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useApi } from '../api.js';
import { Loading, ErrorMessage } from '../components/Status.jsx';

// /projects/:id loads one project from GET /api/projects/:id
function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: project, loading, error, slow, retry } = useApi(`/api/projects/${encodeURIComponent(id)}`);

  const goBack = () => (location.key === 'default' ? navigate('/projects') : navigate(-1));

  return (
    <article>
      <button type="button" className="ghost" onClick={goBack}>← Back</button>
      {loading && <Loading slow={slow} />}
      {error && <ErrorMessage message={error} retry={retry} />}
      {project && (
        <>
          <p className="eyebrow">{project.kind} · {project.period}</p>
          <h1>{project.title}</h1>
          <p className="lead">{project.summary}</p>
          <h2>Highlights</h2>
          <ul className="points">
            {project.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <h2>Tech stack</h2>
          <ul className="chips big">
            {project.stack.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <div className="actions">
            {project.links.map((l) => (
              <a key={l.url} className="button" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
            ))}
            <Link to="/projects" className="button ghost">All projects</Link>
          </div>
        </>
      )}
    </article>
  );
}

export default ProjectDetail;
