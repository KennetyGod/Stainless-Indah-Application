/**
 * Google Spreadsheet Integration Utility for Stainless Indah
 * Spreadsheet ID: 1acR_tmcfavUpRJt1j2IvI9VUReQn5mkdT-sAoCbr9rM
 */

export const GOOGLE_SPREADSHEET_URL =
  'https://docs.google.com/spreadsheets/d/1acR_tmcfavUpRJt1j2IvI9VUReQn5mkdT-sAoCbr9rM/edit?usp=sharing';

/**
 * Open the target Google Spreadsheet Live in browser
 */
export function openGoogleSpreadsheet() {
  window.open(GOOGLE_SPREADSHEET_URL, '_blank');
}
