// Loading and error states for everything that comes from the API.
export function Loading({ slow }) {
  return (
    <p className="loading" role="status">
      Loading...{slow && ' The server is waking up; this can take up to a minute.'}
    </p>
  );
}

export function ErrorMessage({ message, retry }) {
  return (
    <div className="card problem" role="alert">
      <p className="error">{message}</p>
      <button type="button" onClick={retry}>Try again</button>
    </div>
  );
}
