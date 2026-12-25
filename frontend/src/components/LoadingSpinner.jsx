export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="center-loader">
      <div className="spinner" />
      <span style={{ fontSize: '0.9rem' }}>{text}</span>
    </div>
  );
}
