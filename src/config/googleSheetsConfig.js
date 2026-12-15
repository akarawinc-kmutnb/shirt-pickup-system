export const DEFAULT_GOOGLE_SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbyGj3wyIwdhehoiQinpBTZfr6NQ6BByJK9w8sLy7k5RLBCPrHO1KiH4g7_-wiP5rKz2vA/exec";
export function getGoogleSheetsApiUrl() {
  try {
    const saved = localStorage.getItem('custom_google_sheets_api_url');
    if (saved && saved.startsWith('https://script.google.com/macros/s/')) return saved.trim();
  } catch (e) {}
  return DEFAULT_GOOGLE_SHEETS_API_URL;
}