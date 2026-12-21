import { usePortfolioData } from '../../hooks/usePortfolioData';

// Red rounded square with the initial + "SERIES" wordmark.
export default function Brand({ word = 'SERIES', size = 'md' }) {
  const { person } = usePortfolioData();
  return (
    <span className={`brand brand--${size}`}>
      <span className="brand__mark" aria-hidden="true">
        {person.initial}
      </span>
      <span className="brand__word">{word}</span>
    </span>
  );
}
