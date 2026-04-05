import { rtdb } from './firebase-config.js';
import { ref, get, set, child } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

// Basic state wrapper
export let currentUser = null;
export let userRole = null; // 'student', 'teacher', 'admin', 'reception'

// We no longer initialize a 'mockUsersDB' locally.
// Instead, if the cloud DB holds no users, we will seed an admin on first run dynamically.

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
    
    // In Realtime DB:
    let dbUsers = await getAllUsers();
    if(dbUsers.find(u => u.email === email)) throw new Error("This login already exists.");
    
    const newUser = { uid: "user_" + Date.now(), email, password, role, name };
    dbUsers.push(newUser);
    
    await set(ref(rtdb, 'mockUsersDB'), dbUsers);
    return newUser;
};

export const loginUser = async (email, password) => {
    // Check Realtime DB
    const dbUsers = await getAllUsers();
    const foundUser = dbUsers.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
        const sessionUser = { uid: foundUser.uid, email: foundUser.email, role: foundUser.role, name: foundUser.name };
        localStorage.setItem('mockUserSession', JSON.stringify(sessionUser));
        currentUser = sessionUser;
        userRole = foundUser.role;
        return sessionUser;
    }
    
    throw new Error("Invalid login credentials!");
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

export const getAllUsers = async () => {
    const dbRef = ref(rtdb);
    try {
        const snapshot = await get(child(dbRef, 'mockUsersDB'));
        if (snapshot.exists()) {
            return snapshot.val();
        } else {
            // Seed default admin specifically for first deployment
            const defaultAdmin = [{ uid: 'admin_1', email: 'admin', password: 'admin', role: 'admin', name: 'Maxsus Admin' }];
            await set(ref(rtdb, 'mockUsersDB'), defaultAdmin);
            return defaultAdmin;
        }
    } catch (e) {
        console.error("Auth DB Error:", e);
        return [];
    }
};

export const updateUserCredentials = async (uid, newEmail, newPassword, extraData = {}) => {
    if(userRole !== 'admin') throw new Error("Only admins can update accounts!");
    const dbUsers = await getAllUsers();
    const userIndex = dbUsers.findIndex(u => u.uid === uid);
    if(userIndex > -1) {
        if(newEmail && dbUsers.find(u => u.email === newEmail && u.uid !== uid)) throw new Error("This login is already used by another account.");
        if(newEmail) dbUsers[userIndex].email = newEmail;
        if (newPassword) dbUsers[userIndex].password = newPassword;
        
        // Merge extra data (like dob)
        dbUsers[userIndex] = { ...dbUsers[userIndex], ...extraData };
        
        await set(ref(rtdb, 'mockUsersDB'), dbUsers);
    } else {
        throw new Error("User not found!");
    }
};

export const deleteUserAccount = async (uid) => {
    if(userRole !== 'admin') throw new Error("Only admins can delete accounts!");
    const dbUsers = await getAllUsers();
    const newUsers = dbUsers.filter(u => u.uid !== uid);
    if(newUsers.length === dbUsers.length) {
        throw new Error("User not found!");
    }
    await set(ref(rtdb, 'mockUsersDB'), newUsers);
};
