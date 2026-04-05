import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBQE5WO_5ZKNYkWLlJRxe1TwipdwC3UfJY",
  authDomain: "it-park-7764a.firebaseapp.com",
  databaseURL: "https://it-park-7764a-default-rtdb.firebaseio.com",
  projectId: "it-park-7764a",
  storageBucket: "it-park-7764a.firebasestorage.app",
  messagingSenderId: "169420712215",
  appId: "1:169420712215:web:76a08a463ff5f96203ef52"
};

const app = initializeApp(firebaseConfig);
export const rtdb = getDatabase(app);
