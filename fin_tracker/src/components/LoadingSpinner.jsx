// ONLY use this if src/components/LoadingSpinner.jsx does not exist yet.
export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{text}</span>
      </div>
      <div className="small text-muted mt-2">{text}</div>
    </div>
  );
}
