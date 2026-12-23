// ffmpeg 9.1 rejects flat sums above 100 terms. Keep the expression tree balanced.
export function selectExpression(indexes) {
  if (!indexes.length) return '0';
  if (indexes.length === 1) return `eq(n\\,${indexes[0]})`;
  const mid = Math.floor(indexes.length / 2);
  return `(${selectExpression(indexes.slice(0, mid))}+${selectExpression(indexes.slice(mid))})`;
}
