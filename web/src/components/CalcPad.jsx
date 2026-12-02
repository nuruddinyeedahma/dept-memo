import { formatMoney } from '../lib/format.js';

// Same-price amounts collapse into one line: 5+5+5 -> 5 x 3.
export function groupAmounts(amounts) {
  const byPrice = new Map();
  for (const a of amounts) byPrice.set(a, (byPrice.get(a) ?? 0) + 1);
  return [...byPrice].map(([unitPrice, quantity]) => ({ unitPrice, quantity }));
}

const KEYS = ['7', '8', '9', '⌫', '4', '5', '6', 'ล้าง', '1', '2', '3', '+', '0', '.'];

// Own keypad instead of an <input>, so the phone keyboard never covers the page.
export default function CalcPad({ amounts, input, onChange, total }) {
  function press(key) {
    if (key === '+') {
      if (Number(input) > 0) onChange([...amounts, Number(input)], '');
    } else if (key === '⌫') {
      // With nothing half-typed, backspace takes back the last added amount.
      if (input) onChange(amounts, input.slice(0, -1));
      else onChange(amounts.slice(0, -1), '');
    } else if (key === 'ล้าง') {
      onChange([], '');
    } else if (key === '.') {
      if (!input.includes('.')) onChange(amounts, `${input || '0'}.`);
    } else if (input.length < 7 && !/\.\d\d$/.test(input)) {
      onChange(amounts, input === '0' ? key : input + key);
    }
  }

  const lines = groupAmounts(Number(input) > 0 ? [...amounts, Number(input)] : amounts);

  return (
    <div className="calc">
      <div className="calc-display">
        <div className="calc-expression tabular">
          {[...amounts, input].filter((v) => v !== '').join(' + ') || '0'}
          {!input && amounts.length > 0 && ' +'}
        </div>
        <div className="calc-total serif tabular">{formatMoney(total)} บาท</div>
        {lines.length > 0 && (
          <div className="calc-lines">
            {lines.map((l) => (
              <span key={l.unitPrice} className="calc-line tabular">
                {formatMoney(l.unitPrice)} บาท × {l.quantity}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="calc-keys">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={`calc-key ${key === '+' ? 'plus' : ''} ${key === '0' ? 'zero' : ''}`}
            onClick={() => press(key)}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}
