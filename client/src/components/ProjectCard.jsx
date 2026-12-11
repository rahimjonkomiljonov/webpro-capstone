import { Link } from 'react-router-dom';

// A project in the grid. The title link covers the whole card.
function ProjectCard({ project }) {
  return (
    <li className="card project">
      <p className="kind">{project.kind}</p>
      <h2><Link to={`/projects/${project.id}`} className="cover">{project.title}</Link></h2>
      <p>{project.short}</p>
      <ul className="chips" aria-label="Technologies">
        {project.tech.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </li>
  );
}

export default ProjectCard;
