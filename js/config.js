// ============================================================
//  SNAP & WRAP — CONFIGURATION
//  Fill in your API keys here before deploying.
// ============================================================

const CONFIG = {

  // ----------------------------------------------------------
  // CLOUDINARY — for video uploads
  // Get these from: https://cloudinary.com/console
  // ----------------------------------------------------------
  CLOUDINARY: {
    CLOUD_NAME:   'YOUR_CLOUDINARY_CLOUD_NAME',   // e.g. 'snapandwrap'
    UPLOAD_PRESET: 'YOUR_UPLOAD_PRESET',          // Create an unsigned preset in your Cloudinary dashboard
    // Upload URL is auto-built: https://api.cloudinary.com/v1_1/{CLOUD_NAME}/video/upload
  },

  // ----------------------------------------------------------
  // IMGBB — for photo/image uploads
  // Get your key from: https://api.imgbb.com/
  // ----------------------------------------------------------
  IMGBB: {
    API_KEY: 'YOUR_IMGBB_API_KEY',                // e.g. 'abc123def456...'
    // Upload URL: https://api.imgbb.com/1/upload
  },

  // ----------------------------------------------------------
  // CASHFREE — payment gateway (connect after site is ready)
  // Get credentials from: https://merchant.cashfree.com/
  // ----------------------------------------------------------
  CASHFREE: {
    APP_ID:      'YOUR_CASHFREE_APP_ID',
    SECRET_KEY:  'YOUR_CASHFREE_SECRET_KEY',      // Keep this SERVER-SIDE only!
    ENV:         'sandbox',                        // Change to 'production' when live
    // Note: Never expose SECRET_KEY in frontend. Use a backend/serverless function.
  },

  // ----------------------------------------------------------
  // ADMIN PANEL — simple password protection
  // Change this to something secure!
  // ----------------------------------------------------------
  ADMIN_PASSWORD: 'snapwrap2025admin',

  // ----------------------------------------------------------
  // BUSINESS DETAILS
  // ----------------------------------------------------------
  BUSINESS: {
    WHATSAPP: '919876543210',   // Country code + number (no + or spaces)
    EMAIL:    'hello@snapandwrap.in',
    NAME:     'Snap & Wrap',
  },

};

// ============================================================
//  DO NOT EDIT BELOW THIS LINE
// ============================================================

// Build Cloudinary upload URL
CONFIG.CLOUDINARY.UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY.CLOUD_NAME}/video/upload`;
CONFIG.IMGBB.UPLOAD_URL = `https://api.imgbb.com/1/upload`;

// Freeze config to prevent accidental mutation
Object.freeze(CONFIG);
