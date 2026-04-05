import { db } from './firebase-config.js';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// Basic state wrapper
export let currentUser = null;
export let userRole = null; // 'student', 'teacher', 'admin', 'reception'

// MOCK LOCAL DATABASE Initialization if not present
if (!localStorage.getItem('mockUsersDB')) {
    localStorage.setItem('mockUsersDB', JSON.stringify([
        { uid: 'admin_1', email: 'admin', password: 'admin', role: 'admin', name: 'Maxsus Admin' }
    ]));
}

export const mockLoginData = () => {
    const storedUser = localStorage.getItem('mockUserSession');
    if(storedUser) {
        let user = JSON.parse(storedUser);
        currentUser = { uid: user.uid, email: user.email, name: user.name };
        userRole = user.role;
    }
};

export const createSystemAccount = async (email, password, role, name) => {
    // Only admins should ideally call this, but we handle it safely.
    if(userRole !== 'admin') throw new Error("Only admins can create accounts!");
    
    // In Mock mode:
    const dbUsers = JSON.parse(localStorage.getItem('mockUsersDB') || '[]');
    if(dbUsers.find(u => u.email === email)) throw new Error("This login already exists.");
    
    const newUser = { uid: "user_" + Date.now(), email, password, role, name };
    dbUsers.push(newUser);
    localStorage.setItem('mockUsersDB', JSON.stringify(dbUsers));
    
    return newUser;
};

export const loginUser = async (email, password) => {
    // Check Mock DB
    const dbUsers = JSON.parse(localStorage.getItem('mockUsersDB') || '[]');
    const foundUser = dbUsers.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
        const sessionUser = { uid: foundUser.uid, email: foundUser.email, role: foundUser.role, name: foundUser.name };
        localStorage.setItem('mockUserSession', JSON.stringify(sessionUser));
        currentUser = sessionUser;
        userRole = foundUser.role;
        return sessionUser;
    }
    
    throw new Error("Invalid login credentials.");
};

export const logoutUser = async () => {
    localStorage.removeItem('mockUserSession');
    currentUser = null;
    userRole = null;
};

export const initAuthListener = (callback) => {
    // For pure vanilla SPA without real backend, we rely on local session immediately
    mockLoginData();
    callback(currentUser, userRole);
    
    // Firebase auth listener placeholder if real db is used
    /*
    onAuthStateChanged(auth, async (user) => { ... })
    */
};

export const getAllUsers = () => {
    return JSON.parse(localStorage.getItem('mockUsersDB') || '[]');
};

export const updateUserCredentials = (uid, newEmail, newPassword) => {
    if(userRole !== 'admin') throw new Error("Only admins can update accounts!");
    const dbUsers = JSON.parse(localStorage.getItem('mockUsersDB') || '[]');
    const userIndex = dbUsers.findIndex(u => u.uid === uid);
    if(userIndex > -1) {
        if(dbUsers.find(u => u.email === newEmail && u.uid !== uid)) throw new Error("This login is already used by another account.");
        dbUsers[userIndex].email = newEmail;
        if (newPassword) dbUsers[userIndex].password = newPassword;
        localStorage.setItem('mockUsersDB', JSON.stringify(dbUsers));
    } else {
        throw new Error("User not found!");
    }
};

export const deleteUserAccount = (uid) => {
    if(userRole !== 'admin') throw new Error("Only admins can delete accounts!");
    const dbUsers = JSON.parse(localStorage.getItem('mockUsersDB') || '[]');
    const newUsers = dbUsers.filter(u => u.uid !== uid);
    if(newUsers.length === dbUsers.length) {
        throw new Error("User not found!");
    }
    localStorage.setItem('mockUsersDB', JSON.stringify(newUsers));
};
