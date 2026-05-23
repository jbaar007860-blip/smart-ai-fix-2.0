export const getHostname = (url: string | undefined): string => {
  if (!url) return '';
  try {
    // Add protocol if missing for URL constructor to word
    const safeUrl = url.startsWith('http') ? url : `https://${url}`;
    const urlObj = new URL(safeUrl);
    return urlObj.hostname;
  } catch (err) {
    console.warn('Invalid URL encountered:', url);
    return '';
  }
};

export const getReadingTime = (text: string | null | undefined): string => {
  if (!text) return '1 min read';
  const clean = text.trim();
  if (clean.length === 0) return '1 min read';
  const words = clean.split(/\s+/).filter(Boolean).length;
  // Standard human WPM
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
};
