import { useEffect, useState } from 'react';
import { RefreshCw, Smile } from 'lucide-react';

export default function JokeWidget({
  joke,
  category,
  onCategoryChange,
  loading,
  onRefresh,
}) {
  const [showPunchline, setShowPunchline] = useState(true);

  useEffect(() => {
    setShowPunchline(true);
  }, [joke]);

  return (
    <section className="card fun-card">
      <div className="card-header">
        <div className="header-with-icon">
          <Smile size={18} />
          <h3>Weather &amp; Dev Joke</h3>
        </div>

        <div className="widget-controls">
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Joke category"
          >
            <option value="any">Random</option>
            <option value="weather">Weather</option>
            <option value="programming">Programming</option>
          </select>

          <button
            type="button"
            className="icon-btn"
            onClick={onRefresh}
            disabled={loading}
            title="Fetch another joke"
            aria-label="Next joke"
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {loading && !joke ? (
        <p className="muted-meta">Loading a fresh joke...</p>
      ) : joke ? (
        <div className="joke-body">
          <p className="joke-setup">{joke.setup}</p>
          {showPunchline ? (
            <p className="joke-punchline">{joke.punchline}</p>
          ) : (
            <button
              type="button"
              className="btn-link"
              onClick={() => setShowPunchline(true)}
            >
              Reveal punchline
            </button>
          )}
          <div className="card-footer-note">Source: {joke.source}</div>
        </div>
      ) : null}
    </section>
  );
}
