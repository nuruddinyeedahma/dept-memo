import { useRef } from 'react';

export default function SearchBox({ value, onChange, placeholder = 'ค้นหาสินค้า', autoFocus }) {
  const inputRef = useRef(null);

  return (
    <div className="search-box">
      <span style={{ color: 'var(--muted-faint)' }}>⌕</span>
      <input
        ref={inputRef}
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className="icon-btn-light search-clear"
          aria-label="ล้างคำค้นหา"
          onClick={() => {
            onChange('');
            inputRef.current.focus();
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}
