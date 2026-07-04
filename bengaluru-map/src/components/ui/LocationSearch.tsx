import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, X } from 'lucide-react';
import { searchNominatim } from '../../lib/routing';
import type { NominatimResult, SelectedLocation } from '../../lib/routing';
import './LocationSearch.css';

interface LocationSearchProps {
  placeholder: string;
  value: SelectedLocation | null;
  onSelect: (loc: SelectedLocation | null) => void;
  id?: string;
}

/** Shorten a Nominatim display_name for display */
const shorten = (name: string, parts = 2) =>
  name.split(',').slice(0, parts).join(',').trim();

export const LocationSearch: React.FC<LocationSearchProps> = ({
  placeholder,
  value,
  onSelect,
  id,
}) => {
  const [query, setQuery]             = useState(value?.name ?? '');
  const [suggestions, setSuggestions] = useState<NominatimResult[]>([]);
  const [isOpen, setIsOpen]           = useState(false);
  const [isLoading, setIsLoading]     = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wrapperRef  = useRef<HTMLDivElement>(null);

  // Sync external value back into query box
  useEffect(() => {
    if (value) setQuery(value.name);
    else       setQuery('');
  }, [value]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node))
        setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);
    onSelect(null); // clear current selection when typing

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.trim().length < 2) { setSuggestions([]); setIsOpen(false); return; }

    setIsLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchNominatim(q);
        setSuggestions(results);
        setIsOpen(results.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 420);
  }, [onSelect]);

  const handleSelect = (result: NominatimResult) => {
    const loc: SelectedLocation = {
      name: shorten(result.display_name, 2),
      lat:  parseFloat(result.lat),
      lon:  parseFloat(result.lon),
    };
    setQuery(loc.name);
    onSelect(loc);
    setIsOpen(false);
    setSuggestions([]);
  };

  const handleClear = () => {
    setQuery('');
    onSelect(null);
    setSuggestions([]);
    setIsOpen(false);
  };

  return (
    <div className="location-search-wrapper" ref={wrapperRef}>
      <div className="location-input-row">
        <MapPin size={15} className="location-pin-icon" />
        <input
          id={id}
          className="location-input"
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={handleChange}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          autoComplete="off"
          spellCheck={false}
        />
        {isLoading && <span className="location-mini-spinner" />}
        {query && !isLoading && (
          <button className="location-clear-btn" onClick={handleClear} type="button" tabIndex={-1}>
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul className="location-suggestions" role="listbox">
          {suggestions.map((s) => {
            const parts = s.display_name.split(',');
            const primary   = parts.slice(0, 2).join(',').trim();
            const secondary = parts.slice(2, 5).join(',').trim();
            return (
              <li
                key={s.place_id}
                className="suggestion-item"
                onMouseDown={() => handleSelect(s)}
                role="option"
              >
                <MapPin size={13} className="suggestion-pin" />
                <div className="suggestion-text">
                  <div className="suggestion-primary">{primary}</div>
                  {secondary && <div className="suggestion-secondary">{secondary}</div>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
