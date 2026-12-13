// Splits a sorted item list into "in the bill" and "the rest", each keeping its order,
// with a null between them where the divider goes.
export function pickedFirst(items, picked) {
  const top = items.filter((i) => picked.has(i.id));
  return top.length ? [...top, null, ...items.filter((i) => !picked.has(i.id))] : items;
}
