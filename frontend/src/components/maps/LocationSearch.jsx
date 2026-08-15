import React, { useState, useEffect, useRef } from 'react';
import { FiMapPin, FiSearch } from 'react-icons/fi';
import api from '../../services/api';
import Input from '../ui/Input';

const LocationSearch = ({ onLocationSelect, placeholder = 'Search location...' }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length > 2) {
        try {
          const res = await api.get(`/maps/autocomplete?input=${query}`);
          if (res.data.success) {
            setSuggestions(res.data.data || []);
            setIsOpen(true);
          }
        } catch (error) {
          console.error('Failed to fetch location suggestions', error);
        }
      } else {
        setSuggestions([]);
        setIsOpen(false);
      }
    };
    
    const timeoutId = setTimeout(() => {
      fetchSuggestions();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = async (place) => {
    setQuery(place.description || place.name);
    setIsOpen(false);
    
    try {
      // In a real app we'd get coordinates using Place Details,
      // but if the backend mock returns place details we might already have coordinates.
      // Assuming the backend has geocode or place-details:
      const res = await api.get(`/maps/geocode?address=${encodeURIComponent(place.description || place.name)}`);
      if (res.data.success && res.data.data.results?.[0]) {
        const location = res.data.data.results[0].geometry.location;
        if (onLocationSelect) {
          onLocationSelect({
            lat: location.lat,
            lng: location.lng,
            address: place.description || place.name
          });
        }
      }
    } catch (error) {
      console.error('Failed to geocode place', error);
    }
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
        <FiMapPin style={{ position: 'absolute', left: '1rem', color: 'var(--color-text-muted)', zIndex: 1 }} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: '1rem 1rem 1rem 3rem',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--color-border)',
            fontSize: '1rem',
            outline: 'none',
            boxShadow: 'var(--shadow-sm)'
          }}
          onFocus={() => query.length > 2 && setIsOpen(true)}
        />
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: '0.5rem',
          backgroundColor: 'white',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)',
          listStyle: 'none',
          padding: '0.5rem 0',
          zIndex: 50,
          maxHeight: '300px',
          overflowY: 'auto'
        }}>
          {suggestions.map((suggestion, index) => (
            <li 
              key={index}
              onClick={() => handleSelect(suggestion)}
              style={{
                padding: '0.75rem 1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                borderBottom: index !== suggestions.length - 1 ? '1px solid var(--color-border)' : 'none'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-surface)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <FiMapPin color="var(--color-text-muted)" />
              <span style={{ fontSize: '0.875rem' }}>{suggestion.description || suggestion.name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LocationSearch;
