export const DEFAULT_GOOGLE_SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbyGj3wyIwdhehoiQinpBTZfr6NQ6BByJK9w8sLy7k5RLBCPrHO1KiH4g7_-wiP5rKz2vA/exec";
export const CUSTOM_API_URL_KEY = 'custom_google_sheets_api_url';
export function getGoogleSheetsApiUrl() {
  try {
    const custom = localStorage.getItem(CUSTOM_API_URL_KEY);
    if (custom && custom.trim().startsWith('https://script.google.com/macros/s/')) {
      return custom.trim();
    }
  } catch (e) {}
  return DEFAULT_GOOGLE_SHEETS_API_URL;
}