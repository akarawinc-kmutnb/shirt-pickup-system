export const DEFAULT_GOOGLE_SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbyGj3wyIwdhehoiQinpBTZfr6NQ6BByJK9w8sLy7k5RLBCPrHO1KiH4g7_-wiP5rKz2vA/exec";

export function getGoogleSheetsApiUrl() {
  const custom = typeof window !== 'undefined' ? localStorage.getItem('custom_google_sheets_api_url') : '';
  return (custom && custom.trim()) || DEFAULT_GOOGLE_SHEETS_API_URL || "";
}