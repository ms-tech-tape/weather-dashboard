export default function StatusBanner({ loading, error }) {
  if (!loading && !error) {
    return null;
  }

  return (
    <div className={`status-banner ${error ? 'error' : 'loading'}`} role="status">
      {error ? error : 'Fetching latest forecast via oRPC...'}
    </div>
  );
}
