import { useState, useRef, useEffect } from 'react';

/**
 * Searchable select dropdown - type to filter options
 * @param {Array} options - [{ value, label }] or [string] (value = label)
 * @param {string} value - current selected value
 * @param {function} onChange - (value) => void
 * @param {string} placeholder - placeholder when empty
 * @param {boolean} disabled
 * @param {string} className - extra classes for the container
 * @param {string} inputClassName - extra classes for input
 * @param {boolean} required
 */
export default function SearchableSelect({
  options = [],
  value = '',
  onChange,
  placeholder = 'Select...',
  disabled = false,
  className = '',
  inputClassName = '',
  required = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  const normalizedOptions = options.map(opt =>
    typeof opt === 'string' ? { value: opt, label: opt } : { value: opt.value, label: opt.label }
  );

  const selectedOption = normalizedOptions.find(o => String(o.value) === String(value));
  const displayValue = selectedOption ? selectedOption.label : '';

  const filteredOptions = search.trim()
    ? normalizedOptions.filter(o =>
        o.label.toLowerCase().includes(search.toLowerCase())
      )
    : normalizedOptions;

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearch('');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (opt) => {
    onChange(opt.value);
    setSearch('');
    setIsOpen(false);
  };

  const handleInputChange = (e) => {
    setSearch(e.target.value);
    if (!isOpen) setIsOpen(true);
  };

  const handleFocus = () => {
    if (!disabled) {
      setIsOpen(true);
      setSearch(displayValue);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setSearch('');
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <input
        type="text"
        value={isOpen ? search : displayValue}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        required={required && !value}
        className={`w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-green focus:border-brand-green outline-none disabled:bg-gray-50 disabled:cursor-not-allowed ${inputClassName}`}
        autoComplete="off"
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
        <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </span>

      {isOpen && (
        <ul className="absolute z-[9999] w-full mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto py-1">
          {filteredOptions.length === 0 ? (
            <li className="px-4 py-3 text-gray-500 text-sm">No matches</li>
          ) : (
            filteredOptions.map((opt) => (
              <li
                key={opt.value}
                onClick={() => handleSelect(opt)}
                className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-brand-green-50 ${String(opt.value) === String(value) ? 'bg-brand-green-100 text-brand-green-800 font-medium' : 'text-gray-800'}`}
              >
                {opt.label}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
