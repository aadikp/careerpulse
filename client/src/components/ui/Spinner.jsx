export default function Spinner({ size = 'md', color = 'var(--cp-primary)' }) {
  const sizeMap = {
    sm: '1rem',
    md: '2rem',
    lg: '3rem'
  };

  const spinnerSize = sizeMap[size] || sizeMap.md;

  return (
    <div 
      style={{
        width: spinnerSize,
        height: spinnerSize,
        border: `3px solid ${color}33`, // 20% opacity
        borderTop: `3px solid ${color}`,
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
        margin: '0 auto'
      }}
    />
  );
}
