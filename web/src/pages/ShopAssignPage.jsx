import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { shopApi } from '../shopApi.js';
import { formatMoney, formatDateTimeThai } from '../lib/format.js';
import Loader from '../components/Loader.jsx';
import SuccessCheck from '../components/SuccessCheck.jsx';
import useLockBodyScroll from '../hooks/useLockBodyScroll.js';
import useSheetDrag from '../hooks/useSheetDrag.js';

const openLines = (sale) => sale.items.filter((e) => e.unassigned);
const openTotal = (sale) => openLines(sale).reduce((s, e) => s + e.unitPrice * e.quantity, 0);

export default function ShopAssignPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const focusId = params.get('sale');
  const [sales, setSales] = useState(null);
  const [items, setItems] = useState([]);
  const [picking, setPicking] = useState(null); // { saleId, amount }
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  useLockBodyScroll(!!picking);
  const { sheetRef, sheetStyle, handleProps } = useSheetDrag(() => setPicking(null));

  function openPicker(saleId, amount) {
    setError('');
    setSearch('');
    setShowAll(false);
    setPicking({ saleId, amount });
  }

  useEffect(() => {
    Promise.all([shopApi.getUnassignedSales(), shopApi.getItems()])
      .then(([list, catalog]) => {
        const focused = list.find((s) => s._id === focusId);
        // Coming from a specific bill: put it first and start assigning right away.
        setSales(focused ? [focused, ...list.filter((s) => s !== focused)] : list);
        setItems(catalog);
        if (focused) openPicker(focused._id, openLines(focused)[0].unitPrice);
      })
      .catch((err) => {
        setError(err.message);
        setSales([]);
      });
  }, [focusId]);

  // Bills finished during this visit stay listed, so a mis-tap can still be reset.
  function replaceSale(updated) {
    setSales((list) => list.map((s) => (s._id === updated._id ? updated : s)));
  }

  async function pick(item) {
    const { saleId, amount } = picking;
    setBusy(true);
    setError('');
    try {
      const updated = await shopApi.assignSaleItem(saleId, amount, item.id);
      replaceSale(updated);
      const open = openLines(updated);
      const rest = Math.round((amount - Math.min(item.price, amount)) * 100) / 100;
      // Stay on this bill until it reaches zero: leftover first, then the same
      // price, then whatever is still open.
      const next = [rest, amount].find((a) => open.some((e) => e.unitPrice === a)) ?? open[0]?.unitPrice;
      if (next !== undefined) {
        openPicker(saleId, next);
      } else {
        setPicking(null);
        setDone(true);
        setTimeout(() => setDone(false), 1100);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function reset(saleId) {
    setBusy(true);
    setError('');
    try {
      replaceSale(await shopApi.resetSaleAssign(saleId));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const pickingSale = picking && sales?.find((s) => s._id === picking.saleId);
  const priced = items.filter((i) => i.price > 0).sort((a, b) => a.name.localeCompare(b.name, 'th'));
  const exact = picking ? priced.filter((i) => i.price === picking.amount) : [];
  const onlyExact = exact.length > 0 && !showAll;
  const q = search.trim().toLowerCase();
  const choices = (onlyExact ? exact : priced).filter((i) => i.name.toLowerCase().includes(q));

  return (
    <div className="app">
      <div className="light-header">
        <div className="back-row">
          <button className="back-arrow" onClick={() => navigate('/shop')}>
            ←
          </button>
          <div className="shop-title">ระบุสินค้า</div>
        </div>
      </div>

      <div className="section-pad">
        {error && !picking && (
          <p className="shake" style={{ color: 'var(--debt-red)', fontSize: 13, margin: 0 }}>{error}</p>
        )}
        {sales === null ? (
          <Loader />
        ) : sales.length === 0 ? (
          <p className="empty-state">ระบุสินค้าครบทุกบิลแล้ว</p>
        ) : (
          sales.map((sale) => (
            <div key={sale._id} className="assign-card">
              <div className="history-entry-top">
                <div>
                  <div className="history-entry-title">
                    {openLines(sale).length > 0 ? (
                      <span className="pending-badge">เหลือ {formatMoney(openTotal(sale))} บาท</span>
                    ) : (
                      <span className="paid-badge">ระบุครบแล้ว</span>
                    )}
                  </div>
                  <div className="history-entry-date">
                    {formatDateTimeThai(sale.createdAt)}
                    {sale.customerName ? ` · ${sale.customerName}` : ''}
                  </div>
                </div>
                <div className="history-entry-amount tabular">{formatMoney(sale.total)}</div>
              </div>

              {sale.items.map((e, i) =>
                e.unassigned ? (
                  <button key={i} className="assign-line" disabled={busy} onClick={() => openPicker(sale._id, e.unitPrice)}>
                    <span className="tabular">
                      {formatMoney(e.unitPrice)} บาท × {e.quantity}
                    </span>
                    <span>ระบุสินค้า ›</span>
                  </button>
                ) : (
                  <div key={i} className="assign-done-row">
                    <span>
                      ✓ {e.itemName} × {e.quantity}
                    </span>
                    <span className="tabular">{formatMoney(e.unitPrice * e.quantity)}</span>
                  </div>
                )
              )}

              {sale.items.some((e) => e.fromCalc) && (
                <button className="btn-danger-text" disabled={busy} onClick={() => reset(sale._id)}>
                  ล้างการระบุของบิลนี้
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {done && <SuccessCheck label="ระบุสินค้าครบแล้ว" />}

      {pickingSale && (
        <div className="sheet-backdrop" onClick={() => setPicking(null)}>
          <div className="sheet" ref={sheetRef} style={sheetStyle} onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" {...handleProps} />
            <div>
              <div className="sheet-title">ยอด {formatMoney(picking.amount)} บาท คือสินค้าอะไร</div>
              <div className="history-entry-date">บิลนี้ยังเหลือ {formatMoney(openTotal(pickingSale))} บาท</div>
            </div>
            {!onlyExact && (
              <>
                {exact.length === 0 && (
                  <div className="hint-text" style={{ textAlign: 'left' }}>
                    ไม่มีสินค้าราคานี้ จึงแสดงทั้งหมด - เลือกชิ้นที่ถูกกว่าได้ ยอดที่เหลือค่อยระบุต่อ
                  </div>
                )}
                <div className="search-box">
                  <span style={{ color: 'var(--muted-faint)' }}>⌕</span>
                  <input placeholder="ค้นหาสินค้า" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
              </>
            )}
            {error && <p className="shake" style={{ color: 'var(--debt-red)', fontSize: 13, margin: 0 }}>{error}</p>}

            {choices.length === 0 ? (
              <p className="empty-state">ไม่พบสินค้า</p>
            ) : (
              <div className="shop-list-panel" style={{ flexShrink: 0 }}>
                {choices.map((item) => (
                  <button key={item.id} className="shop-row" disabled={busy} onClick={() => pick(item)}>
                    <div>
                      <div className="shop-row-name">{item.name}</div>
                      {item.price !== picking.amount && (
                        <div className="shop-row-sub">
                          {item.price < picking.amount
                            ? `เหลืออีก ${formatMoney(picking.amount - item.price)} บาท`
                            : `บิลนี้คิดเป็น ${formatMoney(picking.amount)} บาท`}
                        </div>
                      )}
                    </div>
                    <div className="shop-row-amount tabular">{formatMoney(item.price)}</div>
                  </button>
                ))}
              </div>
            )}

            {onlyExact && (
              <button type="button" className="btn btn-outline-gold" onClick={() => setShowAll(true)}>
                ยอดนี้มีหลายชิ้น / ดูสินค้าทั้งหมด
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
