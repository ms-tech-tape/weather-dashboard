import { useMemo, useState } from 'react';
import CurrentWeatherCard from './components/CurrentWeatherCard.jsx';
import ForecastList from './components/ForecastList.jsx';
import Header from './components/Header.jsx';
import JokeWidget from './components/JokeWidget.jsx';
import QuoteWidget from './components/QuoteWidget.jsx';
import SavedLocationsPanel from './components/SavedLocationsPanel.jsx';
import SearchBar from './components/SearchBar.jsx';
import StatusBanner from './components/StatusBanner.jsx';
import { useDailyFun } from './hooks/useDailyFun.js';
import { useSavedLocations } from './hooks/useSavedLocations.js';
import { useWeather } from './hooks/useWeather.js';

export default function App() {
  const [unit, setUnit] = useState('C');

  const {
    locations,
    recentLogs,
    dbAvailable,
    loading: locationsLoading,
    actionError,
    saveLocation,
    toggleFavorite,
    removeLocation,
    refreshLogs,
  } = useSavedLocations();

  const {
    weatherData,
    loading: weatherLoading,
    error: weatherError,
    searchQuery,
    setSearchQuery,
    suggestions,
    selectCityByName,
    selectCityByLocation,
    refreshWeather,
  } = useWeather({ onSearchLogged: refreshLogs });

  const {
    joke,
    jokeCategory,
    setJokeCategory,
    jokeLoading,
    refreshJoke,
    quote,
    quoteLoading,
    refreshQuote,
  } = useDailyFun();

  const isCurrentLocationSaved = useMemo(() => {
    if (!weatherData?.location) return false;
    const currentCity = weatherData.location.cityName.toLowerCase();
    const currentCountry = (weatherData.location.country || '').toLowerCase();

    return locations.some(
      (loc) =>
        loc.cityName.toLowerCase() === currentCity &&
        (loc.country || '').toLowerCase() === currentCountry
    );
  }, [locations, weatherData]);

  return (
    <div className="app-shell">
      <div className="dashboard-container">
        <Header
          unit={unit}
          onToggleUnit={setUnit}
          onRefresh={refreshWeather}
          isRefreshing={weatherLoading}
        />

        <SearchBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          suggestions={suggestions}
          onSelectSuggestion={selectCityByLocation}
          onSubmitCity={selectCityByName}
        />

        <StatusBanner loading={weatherLoading && !weatherData} error={weatherError} />

        <div className="dashboard-grid">
          <main className="main-column">
            <CurrentWeatherCard
              weatherData={weatherData}
              unit={unit}
              isSaved={isCurrentLocationSaved}
              onSaveLocation={saveLocation}
              dbAvailable={dbAvailable}
            />

            <ForecastList forecast={weatherData?.forecast || []} unit={unit} />

            <div className="fun-grid">
              <JokeWidget
                joke={joke}
                category={jokeCategory}
                onCategoryChange={setJokeCategory}
                loading={jokeLoading}
                onRefresh={refreshJoke}
              />

              <QuoteWidget
                quote={quote}
                loading={quoteLoading}
                onRefresh={refreshQuote}
              />
            </div>
          </main>

          <SavedLocationsPanel
            locations={locations}
            recentLogs={recentLogs}
            unit={unit}
            dbAvailable={dbAvailable}
            loading={locationsLoading}
            actionError={actionError}
            onSelectLocation={selectCityByLocation}
            onSelectCityName={selectCityByName}
            onToggleFavorite={toggleFavorite}
            onRemoveLocation={removeLocation}
          />
        </div>
      </div>
    </div>
  );
}
