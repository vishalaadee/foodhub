// FoodHub settings. Fill in your Firebase web app config, then redeploy.
// These values are not secret: every Firebase web app sends them to the browser.
// Your data is protected by firestore.rules, not by hiding this file.
window.FOODHUB_CONFIG = {
  // Firebase console → Project settings → General → Your apps → Web app → SDK setup and configuration → Config
  firebase: {
    apiKey: "PASTE_API_KEY",
    authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
    projectId: "PASTE_PROJECT_ID",
    storageBucket: "PASTE_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "PASTE_SENDER_ID",
    appId: "PASTE_APP_ID"
  },

  // Hub admins can remove any comment or recipe.
  // After you sign in, open the Me tab, copy your user ID and paste it here, e.g. ["Ab12Cd34..."].
  // Put the same ID in firestore.rules → isAdmin().
  adminUids: [],

  // Show the 15 sample recipes from sample kitchens. Set to false once real cooks have posted enough.
  showSamples: true
};
