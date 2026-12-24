import { useLayoutEffect, useRef } from 'react';
import SearchBox from './SearchBox.jsx';

// Item search + "new item" button, placed right above an .item-grid.
export default function ItemSearchRow({ search, onSearch, noMatch, onAdd }) {
  const ref = useRef(null);
  const name = search.trim();

  // While stuck to the top, a new search would leave its first matches scrolled out of
  // view above the row: bring them back down to just below it.
  useLayoutEffect(() => {
    const gap = ref.current.nextElementSibling.getBoundingClientRect().top - ref.current.getBoundingClientRect().bottom;
    if (gap < 0) window.scrollBy(0, gap);
  }, [search]);

  return (
    <>
      <div className="item-search-row" ref={ref}>
        <SearchBox value={search} onChange={onSearch} />
        <button type="button" className="btn btn-outline-gold" aria-label="เพิ่มสินค้าใหม่" onClick={onAdd}>
          + ใหม่
        </button>
      </div>
      {name && noMatch && (
        <button type="button" className="btn btn-outline-gold" onClick={onAdd}>
          + เพิ่ม "{name}"
        </button>
      )}
    </>
  );
}
