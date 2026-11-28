export const money = (n) => `$${n.toFixed(n % 1 === 0 ? 0 : 2)}`;

export const percent = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => Number((d.was - d.price).toFixed(2));

export const checkedAt = (iso) => {
  const date = new Date(iso);
  return `${date.getUTCDate()} ${date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })}, ${date.getUTCHours().toString().padStart(2, '0')}:${date.getUTCMinutes().toString().padStart(2, '0')} UTC`;
};
