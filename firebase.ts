import { initializeApp } from "firebase/app";
import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signOut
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
    DocumentData,
    doc,
    setDoc,
    getDoc
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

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
const storage = getStorage(app);

const messagesCollection = collection(db, "messages") as CollectionReference<DocumentData>;

export {
    auth,
    db,
    storage,
    messagesCollection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    ref,
    uploadBytes,
    getDownloadURL,
    doc,
    setDoc,
    getDoc
};