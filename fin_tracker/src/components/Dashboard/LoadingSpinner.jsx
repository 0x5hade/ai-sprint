import { useEffect, useState } from 'react';

function LoadingSpinner({ text = 'Loading' }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((a) => (a + 1) % (text.length + 3)), 120);
    return () => clearInterval(id);
  }, [text]);

  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <div className="spinner-border text-primary mb-3" role="status">
        <span className="visually-hidden">Loading</span>
      </div>
      <div className="fw-semibold text-muted" aria-hidden="true">
        {text.split('').map((ch, i) => (
          <span
            key={i}
            className="d-inline-block"
            style={{
              transition: 'transform 0.12s ease',
              transform: active === i ? 'translateY(-6px)' : 'none',
            }}
          >
            {ch}
          </span>
        ))}
      </div>
    </div>
  );
}

export default LoadingSpinner;