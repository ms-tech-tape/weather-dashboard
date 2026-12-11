import { Quote, RefreshCw } from 'lucide-react';

export default function QuoteWidget({ quote, loading, onRefresh }) {
  return (
    <section className="card fun-card">
      <div className="card-header">
        <div className="header-with-icon">
          <Quote size={18} />
          <h3>Daily Inspiration</h3>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onRefresh}
          disabled={loading}
          title="Fetch another quote"
          aria-label="New quote"
        >
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
        </button>
      </div>

      {loading && !quote ? (
        <p className="muted-meta">Loading quote...</p>
      ) : quote ? (
        <blockquote className="quote-body">
          <p className="quote-text">&ldquo;{quote.text}&rdquo;</p>
          <footer className="quote-author">— {quote.author}</footer>
          <div className="card-footer-note">Source: {quote.source}</div>
        </blockquote>
      ) : null}
    </section>
  );
}
