window.PADYA_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCn1fLpIycGhoofVSzDJGiTYGNegKWaGCw",
  authDomain: "padya-manjari.firebaseapp.com",
  projectId: "padya-manjari",
  storageBucket: "padya-manjari.firebasestorage.app",
  messagingSenderId: "222343271609",
  appId: "1:222343271609:web:01df2d93af14efcdd13768",
  measurementId: "G-C8DW4K0SJV"
};

window.isFirebaseConfigured = function () {
  var cfg = window.PADYA_FIREBASE_CONFIG;
  return Boolean(
    cfg &&
    cfg.apiKey &&
    cfg.apiKey !== "YOUR_API_KEY" &&
    cfg.projectId &&
    cfg.projectId !== "YOUR_PROJECT_ID"
  );
};
