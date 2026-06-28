// config.js - ফায়ারবেস কানেকশন ফাইল

const firebaseConfig = {
  apiKey: "AIzaSyBwmmJMvJPpHQg-DwHfH9TNuU4Tl4JtS10",
  authDomain: "my-sports-4e5ec.firebaseapp.com",
  projectId: "my-sports-4e5ec",
  storageBucket: "my-sports-4e5ec.firebasestorage.app",
  messagingSenderId: "265719922260",
  appId: "1:265719922260:web:dd73874ea03aa3234eb7c1",
  measurementId: "G-GLY93E5QFQ"
};

// ফায়ারবেস অ্যাপ ইনিশিয়ালাইজ করা
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// অথেন্টিকেশন এবং ডাটাবেজ অবজেক্ট তৈরি
const auth = firebase.auth();
const db = firebase.firestore();