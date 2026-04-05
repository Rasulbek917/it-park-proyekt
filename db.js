import { rtdb } from './firebase-config.js';
import { ref, get, set, child } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

// Advanced Firebase Integration for LMS Platform
const getMockData = async (key, defaultVal) => {
    const dbRef = ref(rtdb);
    try {
        const snapshot = await get(child(dbRef, key));
        if (snapshot.exists()) {
            return snapshot.val();
        } else {
            // First time migration: if localStorage has it, write it to Firebase
            const local = JSON.parse(localStorage.getItem(key));
            if (local && local.length > 0) {
                await set(ref(rtdb, key), local);
                return local;
            }
            return defaultVal;
        }
    } catch(e) {
        console.error("Firebase read error", e);
        return defaultVal;
    }
};

const setMockData = async (key, val) => {
    try {
        await set(ref(rtdb, key), val);
        localStorage.setItem(key, JSON.stringify(val)); // local backup
    } catch(e) {
        console.error("Firebase write error", e);
    }
};

// Initialization check is no longer strictly needed in a synchronous manner,
// but we just let courses be fetched dynamically. If empty, the caller handles it.

export const getCourses = async () => {
    const defaultCourses = [
        { id: 'c1', title: 'Frontend Development', description: 'React va Vue.', teacher: 'teacher', price: 500000 },
        { id: 'c2', title: 'English', description: 'IT mutaxassislari uchun.', teacher: 'teacher', price: 300000 }
    ];
    return await getMockData('mockCourses', defaultCourses);
};
export const addCourse = async (courseData) => {
    const courses = await getCourses();
    const newCourse = { id: 'c_' + Date.now(), ...courseData };
    courses.push(newCourse);
    await setMockData('mockCourses', courses);
    return newCourse;
};
export const deleteCourse = async (id) => {
    let courses = await getCourses();
    courses = courses.filter(c => c.id !== id);
    await setMockData('mockCourses', courses);
};

// --- API FOR LMS: TASKS & SUBMISSIONS ---
export const getTasks = async (courseId) => {
    const tasks = await getMockData('mockTasks', []);
    return tasks.filter(t => t.courseId === courseId);
};

export const addTask = async (taskData) => {
    const tasks = await getMockData('mockTasks', []);
    const newTask = { id: 't_' + Date.now(), ...taskData };
    tasks.push(newTask);
    await setMockData('mockTasks', tasks);
};

export const getSubmissions = async (taskId) => {
    const subs = await getMockData('mockSubmissions', []);
    if(taskId) return subs.filter(s => s.taskId === taskId);
    return subs;
};

export const submitTask = async (submissionData) => {
    const subs = await getMockData('mockSubmissions', []);
    subs.push({ id: 's_' + Date.now(), status: 'pending', ...submissionData });
    await setMockData('mockSubmissions', subs);
};

export const gradeSubmission = async (subId, status) => {
    let subs = await getMockData('mockSubmissions', []);
    const idx = subs.findIndex(s => s.id === subId);
    if(idx > -1) {
        subs[idx].status = status;
        await setMockData('mockSubmissions', subs);
    }
};

// --- API FOR LMS: EXAMS & VIDEOS ---
export const getExamScores = async () => await getMockData('mockExams', []);
export const addExamScore = async (studentEmail, courseId, score) => {
    const exams = await getMockData('mockExams', []);
    exams.push({ id: 'e_' + Date.now(), studentEmail, courseId, score, date: new Date() });
    await setMockData('mockExams', exams);
};

export const getVideos = async (courseId) => {
    const videos = await getMockData('mockVideos', []);
    return videos.filter(v => v.courseId === courseId);
};
export const addVideo = async (videoData) => {
    const vids = await getMockData('mockVideos', []);
    vids.push({ id: 'v_' + Date.now(), ...videoData });
    await setMockData('mockVideos', vids);
};

// --- PAYMENTS & RECEPTION ---
export const getPayments = async () => await getMockData('mockPayments', []);
export const addPayment = async (studentEmail, amount) => {
    const payments = await getMockData('mockPayments', []);
    payments.push({ id: 'p_' + Date.now(), studentEmail, amount, status: 'Paid', date: new Date().toISOString() });
    await setMockData('mockPayments', payments);
};

// --- ARIZALAR (LEADS) MOCK API ---
export const getApplications = async () => await getMockData('mockApplications', []);
export const addApplication = async (appData) => {
    const apps = await getMockData('mockApplications', []);
    apps.push({ id: 'a_' + Date.now(), ...appData, date: new Date().toISOString() });
    await setMockData('mockApplications', apps);
};
export const deleteApplication = async (appId) => {
    let apps = await getMockData('mockApplications', []);
    apps = apps.filter(a => a.id !== appId);
    await setMockData('mockApplications', apps);
};

// --- COURSE ASSIGNMENTS ---
export const getAssignments = async () => await getMockData('mockStudentAssignments', []);
export const assignStudent = async (assignmentData) => {
    const assignments = await getAssignments();
    assignments.push({ id: 'as_' + Date.now(), ...assignmentData });
    await setMockData('mockStudentAssignments', assignments);
};
