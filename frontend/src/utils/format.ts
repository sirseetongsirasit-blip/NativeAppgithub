export function formatPrice(price: string): string {
  const trimmed = price.trim();
  const match = /^(\d+)(?:\.(\d+))?$/.exec(trimmed);
  if (!match) {
    return `฿${trimmed}`;
  }

  const intPart = match[1].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const decPart = match[2];
  return decPart !== undefined ? `฿${intPart}.${decPart}` : `฿${intPart}`;
}

export function getSafeImageUrl(url: string | null): string | null {
  if (!url) {
    return null;
  }
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}
