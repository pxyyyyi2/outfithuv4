import {getAuth, GoogleAuthProvider} from "firebase/auth"
import { initializeApp } from "firebase/app";
const firebaseConfig = {
  apiKey: "AIzaSyCaniYkPBcC-TK3LzEKZ9NMcQI7aHKzccc",
  authDomain: "outfithuvlogin.firebaseapp.com",
  projectId: "outfithuvlogin",
  storageBucket: "outfithuvlogin.firebasestorage.app",
  messagingSenderId: "138713224911",
  appId: "1:138713224911:web:76a7f86092274fb16009ba"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()


export {auth , provider}

