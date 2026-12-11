import { profile } from '../data.js';

function About() {
  return (
    <>
      <h1>About <span className="marker">me</span></h1>
      <div className="about">
        <img src={`${import.meta.env.BASE_URL}photo.jpg`} alt={profile.name} width="220" height="220" />
        <p className="lead">{profile.bio}</p>
      </div>

      <h2>Education</h2>
      <ul className="plain">
        {profile.education.map((e) => (
          <li key={e.school} className="card">
            <strong>{e.school}</strong>
            <span>{e.detail}</span>
            <span className="muted">{e.when}</span>
          </li>
        ))}
      </ul>

      <h2>Skills</h2>
      <ul className="chips big">
        {profile.skills.map((s) => <li key={s}>{s}</li>)}
      </ul>
    </>
  );
}

export default About;
