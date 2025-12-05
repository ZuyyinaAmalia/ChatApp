import { initializeApp } from "firebase/app";
import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signOut // Tambah ini
} from "firebase/auth";
import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot,
    CollectionReference,
    DocumentData
} from "firebase/firestore";
// Tambah Import Storage
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

// PASTE CONFIG KAMU YANG LAMA DI SINI (JANGAN DIHAPUS)
const firebaseConfig = {
    apiKey: "AIzaSyDZIrgLPw9pxL59LYEQ68f0yS8-ppVG1Po",
    authDomain: "chatapp-bb18e.firebaseapp.com",
    projectId: "chatapp-bb18e",
    storageBucket: "chatapp-bb18e.firebasestorage.app",
    messagingSenderId: "527868315220",
    appId: "1:527868315220:web:55a6c02a19fe00d8988fc1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app); // Inisialisasi Storage
const messagesCollection = collection(db, "messages") as CollectionReference<DocumentData>;

export {
    auth,
    db,
    storage, // Export storage
    messagesCollection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot,
    signInWithEmailAndPassword, // Ganti login anonim jadi ini
    createUserWithEmailAndPassword, // Tambah register
    signOut, // Tambah logout
    onAuthStateChanged,
    ref, // Export fungsi storage
    uploadBytes,
    getDownloadURL
};