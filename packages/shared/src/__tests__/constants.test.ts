import {
  FREE_PLAN_MONTHLY_PRODUCTS,
  OCR_TIMEOUT_MS,
  OCR_SLOW_THRESHOLD_MS,
  AUTOCOMPLETE_DEBOUNCE_MS,
  DASHBOARD_MAX_RESPONSE_MS,
} from '../constants/limits';

describe('Constants', () => {
  it('FREE_PLAN_MONTHLY_PRODUCTS is 25', () => {
    expect(FREE_PLAN_MONTHLY_PRODUCTS).toBe(25);
  });

  it('OCR_TIMEOUT_MS is 5000', () => {
    expect(OCR_TIMEOUT_MS).toBe(5000);
  });

  it('OCR_SLOW_THRESHOLD_MS is 8000', () => {
    expect(OCR_SLOW_THRESHOLD_MS).toBe(8000);
  });

  it('AUTOCOMPLETE_DEBOUNCE_MS is 300', () => {
    expect(AUTOCOMPLETE_DEBOUNCE_MS).toBe(300);
  });

  it('DASHBOARD_MAX_RESPONSE_MS is 2000', () => {
    expect(DASHBOARD_MAX_RESPONSE_MS).toBe(2000);
  });

  it('OCR_SLOW_THRESHOLD_MS > OCR_TIMEOUT_MS', () => {
    expect(OCR_SLOW_THRESHOLD_MS).toBeGreaterThan(OCR_TIMEOUT_MS);
  });
});
