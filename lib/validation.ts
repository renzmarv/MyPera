// Input validation utilities for security

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// Amount validation
export function validateAmount(value: string): ValidationResult {
  if (!value || value.trim() === '') {
    return { isValid: false, error: 'Amount is required' };
  }

  const numValue = parseFloat(value);
  
  if (isNaN(numValue)) {
    return { isValid: false, error: 'Amount must be a valid number' };
  }

  if (numValue <= 0) {
    return { isValid: false, error: 'Amount must be greater than 0' };
  }

  if (numValue > 1000000000) { // 1 billion max
    return { isValid: false, error: 'Amount is too large' };
  }

  return { isValid: true };
}

// Text input validation (names, notes, etc.)
export function validateText(value: string, options: {
  maxLength?: number;
  minLength?: number;
  required?: boolean;
  allowNumbers?: boolean;
} = {}): ValidationResult {
  const { maxLength = 500, minLength = 0, required = false, allowNumbers = true } = options;

  if (required && (!value || value.trim() === '')) {
    return { isValid: false, error: 'This field is required' };
  }

  if (value.length > maxLength) {
    return { isValid: false, error: `Text must be less than ${maxLength} characters` };
  }

  if (value.length < minLength) {
    return { isValid: false, error: `Text must be at least ${minLength} characters` };
  }

  // Basic XSS prevention - reject potential script tags
  if (/<script|javascript:|onerror=|onclick=/i.test(value)) {
    return { isValid: false, error: 'Invalid characters detected' };
  }

  return { isValid: true };
}

// Email validation
export function validateEmail(email: string): ValidationResult {
  if (!email || email.trim() === '') {
    return { isValid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Invalid email format' };
  }

  if (email.length > 254) { // RFC 5321 limit
    return { isValid: false, error: 'Email is too long' };
  }

  return { isValid: true };
}

// Date validation
export function validateDate(date: string): ValidationResult {
  if (!date) {
    return { isValid: false, error: 'Date is required' };
  }

  const dateObj = new Date(date);
  
  if (isNaN(dateObj.getTime())) {
    return { isValid: false, error: 'Invalid date' };
  }

  // Don't allow dates too far in the future or past
  const now = new Date();
  const yearFromNow = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
  const tenYearsAgo = new Date(now.getFullYear() - 10, now.getMonth(), now.getDate());

  if (dateObj > yearFromNow) {
    return { isValid: false, error: 'Date cannot be more than 1 year in the future' };
  }

  if (dateObj < tenYearsAgo) {
    return { isValid: false, error: 'Date cannot be more than 10 years in the past' };
  }

  return { isValid: true };
}

// Hex color validation
export function validateHexColor(color: string): ValidationResult {
  if (!color) {
    return { isValid: false, error: 'Color is required' };
  }

  const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  
  if (!hexColorRegex.test(color)) {
    return { isValid: false, error: 'Invalid color format' };
  }

  return { isValid: true };
}

// Sanitize input to prevent XSS
export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// Sanitize for display (less aggressive)
export function sanitizeForDisplay(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
