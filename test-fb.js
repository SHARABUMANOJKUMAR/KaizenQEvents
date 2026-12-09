import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDJGP2zQUG8Ps09Z-GiSv4VbySbh2vvTbo",
  authDomain: "auth.kaizenqevents.click",
  projectId: "kaizen-q-events",
  storageBucket: "kaizen-q-events.firebasestorage.app",
  messagingSenderId: "629050383580",
  appId: "1:629050383580:web:11a72574300891314ae819",
  measurementId: "G-R6LJR5S5X0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function test() {
  try {
    const snapshot = await getDocs(collection(db, "registrations"));
    console.log("Docs found:", snapshot.size);
    snapshot.forEach(doc => {
      console.log(doc.id, "=>", doc.data());
    });
  } catch (e) {
    console.error("Error reading firestore:", e);
  }
}

test();
