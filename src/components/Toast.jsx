export default function Toast({ error, success }) {
  if (!error && !success) return null;

  return (
    <div className="toast-container">
      {error && (
        <div className="toast error">
          <span aria-hidden="true">•</span>
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="toast success">
          <span aria-hidden="true">✓</span>
          <span>{success}</span>
        </div>
      )}
    </div>
  );
}
