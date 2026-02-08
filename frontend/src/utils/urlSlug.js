/**
 * Convert text to URL-friendly slug
 * @param {string} text - Text to convert
 * @returns {string} URL-friendly slug
 */
export function createSlug(text) {
  if (!text) return '';
  
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with hyphens
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars except hyphens
    .replace(/\-\-+/g, '-')         // Replace multiple hyphens with single hyphen
    .replace(/^-+/, '')             // Trim hyphens from start
    .replace(/-+$/, '');            // Trim hyphens from end
}

/**
 * Create SEO-friendly URL for IFSC code
 * @param {string} ifscCode - IFSC code
 * @returns {string} SEO-friendly URL
 */
export function createIFSCUrl(ifscCode) {
  if (!ifscCode) return '';
  const cleanIFSC = ifscCode.toUpperCase().trim();
  return `/ifsc-code/${cleanIFSC}`;
}

/**
 * Create SEO-friendly URL for IFSC search
 * @param {string} ifscCode - IFSC code to search
 * @returns {string} SEO-friendly URL
 */
export function createIFSCSearchUrl(ifscCode) {
  if (!ifscCode) return '';
  const cleanIFSC = ifscCode.toUpperCase().trim();
  return `/search/ifsc-code/${cleanIFSC}`;
}

/**
 * Create SEO-friendly URL for bank name search
 * @param {object} params - Search parameters
 * @returns {string} SEO-friendly URL
 */
export function createBankSearchUrl(params) {
  const { bank_id, bankName, state_id, state_name, district_id, district_name, branch_name } = params;
  const urlParams = new URLSearchParams();
  
  urlParams.set('type', 'bank-name');
  if (bank_id) {
    urlParams.set('bank-id', bank_id);
  }
  if (bankName) {
    urlParams.set('bank', createSlug(bankName));
  }
  if (state_id) {
    urlParams.set('state-id', state_id);
  }
  if (state_name) {
    urlParams.set('state', createSlug(state_name));
  }
  if (district_id) {
    urlParams.set('district-id', district_id);
  }
  if (district_name) {
    urlParams.set('district', createSlug(district_name));
  }
  if (branch_name) {
    urlParams.set('branch', createSlug(branch_name));
  }
  
  const queryString = urlParams.toString();
  return `/search/bank-branches${queryString ? `?${queryString}` : ''}`;
}

/**
 * Create SEO-friendly URL for location search
 * @param {object} params - Search parameters
 * @returns {string} SEO-friendly URL
 */
export function createLocationSearchUrl(params) {
  const { state_id, state_name, district_id, district_name, address } = params;
  const stateSlugVal = state_name || '';
  const districtSlugVal = district_name || '';
  
  // If we have both state and district names, use path-based URL for better SEO
  if (stateSlugVal && districtSlugVal) {
    const stateSlug = createSlug(stateSlugVal);
    const districtSlug = createSlug(districtSlugVal);
    const urlParams = new URLSearchParams();
    if (state_id) urlParams.set('state-id', state_id);
    if (district_id) urlParams.set('district-id', district_id);
    if (address) urlParams.set('address', createSlug(address));
    const queryString = urlParams.toString();
    return `/search/location/${stateSlug}/${districtSlug}${queryString ? `?${queryString}` : ''}`;
  }
  
  const urlParams = new URLSearchParams();
  if (state_id) urlParams.set('state-id', state_id);
  if (state_name) urlParams.set('state', createSlug(state_name));
  if (district_id) urlParams.set('district-id', district_id);
  if (district_name) urlParams.set('district', createSlug(district_name));
  if (address) urlParams.set('address', createSlug(address));
  
  const queryString = urlParams.toString();
  return `/search/location${queryString ? `?${queryString}` : ''}`;
}

/**
 * Parse slug back to readable text (for display purposes)
 * @param {string} slug - URL slug
 * @returns {string} Readable text
 */
export function slugToText(slug) {
  if (!slug) return '';
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Decode URL parameter (handles both slug format and original format)
 * @param {string} param - URL parameter value
 * @returns {string} Decoded parameter
 */
export function decodeUrlParam(param) {
  if (!param) return '';
  // If it contains hyphens (slug format), convert back to text
  if (param.includes('-')) {
    return slugToText(param);
  }
  // Otherwise return as-is (might be original format)
  return decodeURIComponent(param);
}

