// Calculator-mode sale lines: amounts typed first, items named later. Every
// operation here must keep the sale total unchanged - money and debt were
// already recorded when the sale was saved.
export const UNASSIGNED_NAME = 'ยังไม่ระบุสินค้า';

const round2 = (n) => Math.round(n * 100) / 100;

export function unassignedEntry(unitPrice, quantity) {
  return { itemId: null, itemName: UNASSIGNED_NAME, unitPrice, quantity, unassigned: true, fromCalc: false };
}

function addEntry(entries, entry) {
  const same = entries.find(
    (e) =>
      !!e.unassigned === !!entry.unassigned &&
      !!e.fromCalc === !!entry.fromCalc &&
      String(e.itemId) === String(entry.itemId) &&
      e.unitPrice === entry.unitPrice
  );
  if (same) same.quantity += entry.quantity;
  else entries.push({ ...entry });
}

// Moves one unit of the `amount` unassigned line onto `item`. An item cheaper
// than the amount leaves the difference unassigned; a pricier one is recorded
// at `amount`, so any amount can always be worked down to zero.
export function assignOne(entries, amount, item) {
  const next = entries.map((e) => ({ ...e }));
  const target = next.find((e) => e.unassigned && e.unitPrice === amount);
  const price = Math.min(item.price, amount);
  if (!target || !(price > 0)) return null;

  target.quantity -= 1;
  addEntry(next, { itemId: item.id, itemName: item.name, unitPrice: price, quantity: 1, unassigned: false, fromCalc: true });
  const rest = round2(amount - price);
  if (rest > 0) addEntry(next, unassignedEntry(rest, 1));
  return next.filter((e) => e.quantity > 0);
}

// Back to exactly what was typed; items picked from the grid are left alone.
export function resetCalc(entries, calcLines) {
  return [
    ...entries.filter((e) => !e.unassigned && !e.fromCalc),
    ...calcLines.map((l) => unassignedEntry(l.unitPrice, l.quantity)),
  ];
}
