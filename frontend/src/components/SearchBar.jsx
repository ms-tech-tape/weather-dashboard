import { MapPin, Search } from 'lucide-react';

export default function SearchBar({
  query,
  onQueryChange,
  suggestions,
  onSelectSuggestion,
  onSubmitCity,
}) {
  function handleSubmit(event) {
    event.preventDefault();
    if (query.trim()) {
      onSubmitCity(query);
    }
  }

  return (
    <div className="search-wrapper">
      <form className="search-form" onSubmit={handleSubmit}>
        <Search size={18} className="search-icon" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search any city worldwide (e.g. Tokyo, Paris, Mumbai, New York)..."
          aria-label="Search city"
        />
        <button type="submit" className="btn-primary">
          Get Weather
        </button>
      </form>

      {suggestions.length > 0 && (
        <ul className="suggestions-dropdown" role="listbox" aria-label="City suggestions">
          {suggestions.map((item) => (
            <li key={`${item.id}-${item.latitude}-${item.longitude}`}>
              <button
                type="button"
                className="suggestion-item"
                onClick={() => {
                  onSelectSuggestion(item);
                  onQueryChange('');
                }}
              >
                <MapPin size={15} />
                <span>
                  <strong>{item.cityName}</strong>
                  {item.admin1 ? `, ${item.admin1}` : ''}
                  {item.country ? ` • ${item.country}` : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
