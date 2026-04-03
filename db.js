// Advanced Mock DB for LMS Platform
const getMockData = (key, defaultVal) => JSON.parse(localStorage.getItem(key)) || defaultVal;
const setMockData = (key, val) => localStorage.setItem(key, JSON.stringify(val));

// Initialize default mock courses if empty
if (!localStorage.getItem('mockCourses')) {
    setMockData('mockCourses', [
        { id: 'c1', title: 'Frontend Development', description: 'React va Vue.', teacher: 'teacher', price: 500000 },
        { id: 'c2', title: 'English', description: 'IT mutaxassislari uchun.', teacher: 'teacher', price: 300000 }
    ]);
}

export const getCourses = async () => getMockData('mockCourses', []);
export const addCourse = async (courseData) => {
    const courses = await getCourses();
    const newCourse = { id: 'c_' + Date.now(), ...courseData };
    courses.push(newCourse);
    setMockData('mockCourses', courses);
    return newCourse;
};
export const deleteCourse = async (id) => {
    let courses = await getCourses();
    courses = courses.filter(c => c.id !== id);
    setMockData('mockCourses', courses);
};

// --- MOCK API FOR LMS: TASKS & SUBMISSIONS ---
export const getTasks = async (courseId) => {
    const tasks = getMockData('mockTasks', []);
    return tasks.filter(t => t.courseId === courseId);
};

export const addTask = async (taskData) => {
    const tasks = getMockData('mockTasks', []);
    const newTask = { id: 't_' + Date.now(), ...taskData };
    tasks.push(newTask);
    setMockData('mockTasks', tasks);
};

export const getSubmissions = async (taskId) => {
    const subs = getMockData('mockSubmissions', []);
    if(taskId) return subs.filter(s => s.taskId === taskId);
    return subs;
};

export const submitTask = async (submissionData) => {
    const subs = getMockData('mockSubmissions', []);
    subs.push({ id: 's_' + Date.now(), status: 'pending', ...submissionData });
    setMockData('mockSubmissions', subs);
};

export const gradeSubmission = async (subId, status) => {
    // status: 'done', 'incorrect'
    let subs = getMockData('mockSubmissions', []);
    const idx = subs.findIndex(s => s.id === subId);
    if(idx > -1) {
        subs[idx].status = status;
        setMockData('mockSubmissions', subs);
    }
};

// --- MOCK API FOR LMS: EXAMS & VIDEOS ---
export const getExamScores = async () => getMockData('mockExams', []);
export const addExamScore = async (studentEmail, courseId, score) => {
    const exams = getMockData('mockExams', []);
    exams.push({ id: 'e_' + Date.now(), studentEmail, courseId, score, date: new Date() });
    setMockData('mockExams', exams);
};

export const getVideos = async (courseId) => {
    const videos = getMockData('mockVideos', []);
    return videos.filter(v => v.courseId === courseId);
};
export const addVideo = async (videoData) => {
    const vids = getMockData('mockVideos', []);
    vids.push({ id: 'v_' + Date.now(), ...videoData });
    setMockData('mockVideos', vids);
};

// --- PAYMENTS & RECEPTION ---
export const getPayments = async () => getMockData('mockPayments', []);
export const addPayment = async (studentEmail, amount) => {
    const payments = getMockData('mockPayments', []);
    payments.push({ id: 'p_' + Date.now(), studentEmail, amount, status: 'Paid', date: new Date().toISOString() });
    setMockData('mockPayments', payments);
};

// --- ARIZALAR (LEADS) MOCK API ---
export const getApplications = async () => getMockData('mockApplications', []);
export const addApplication = async (appData) => {
    const apps = getMockData('mockApplications', []);
    apps.push({ id: 'a_' + Date.now(), ...appData, date: new Date().toISOString() });
    setMockData('mockApplications', apps);
};
export const deleteApplication = async (appId) => {
    let apps = getMockData('mockApplications', []);
    apps = apps.filter(a => a.id !== appId);
    setMockData('mockApplications', apps);
};
