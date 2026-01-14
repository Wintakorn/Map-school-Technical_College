import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

/**
 * SearchBar Component - แถบค้นหาสถานที่
 */
const SearchBar = ({ onSearch, onClear }) => {
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    const value = e.target.value;
    setQuery(value);
    onSearch(value);
  };

  const handleClear = () => {
    setQuery('');
    onClear();
  };

  return (
    <div className="search-bar">
      <div className="search-input-wrapper">
        <Search size={20} className="search-icon" />
        <input
          type="text"
          placeholder="ค้นหาสถานที่ในโรงเรียน..."
          value={query}
          onChange={handleSearch}
          className="search-input"
        />
        {query && (
          <button onClick={handleClear} className="clear-button">
            <X size={20} />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;