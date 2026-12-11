import { useSearchParams } from 'react-router-dom';
import { useApi } from '../api.js';
import ProjectCard from '../components/ProjectCard.jsx';
import { Loading, ErrorMessage } from '../components/Status.jsx';

// The list comes from the API; the chosen technology is kept in the address (?tech=Python),
// and the server does the filtering.
function Projects() {
  const [params, setParams] = useSearchParams();
  const tech = params.get('tech') || 'All';
  const all = useApi('/api/projects'); // for the list of buttons
  const shown = useApi(tech === 'All' ? '/api/projects' : `/api/projects?tech=${encodeURIComponent(tech)}`);

  const options = all.data ? ['All', ...[...new Set(all.data.data.flatMap((p) => p.tech))].sort()] : [];

  return (
    <>
      <h1>My <span className="marker">projects</span></h1>
      {options.length > 0 && (
        <div className="filters" role="group" aria-label="Filter by technology">
          {options.map((t) => (
            <button key={t} type="button" aria-pressed={t === tech} onClick={() => setParams(t === 'All' ? {} : { tech: t })}>{t}</button>
          ))}
        </div>
      )}
      {shown.loading && <Loading slow={shown.slow} />}
      {shown.error && <ErrorMessage message={shown.error} retry={() => { all.retry(); shown.retry(); }} />}
      {shown.data && (
        <>
          <p className="muted" role="status">{shown.data.total} {shown.data.total === 1 ? 'project' : 'projects'}</p>
          <ul className="grid">
            {shown.data.data.map((p) => <ProjectCard key={p.id} project={p} />)}
          </ul>
        </>
      )}
    </>
  );
}

export default Projects;
