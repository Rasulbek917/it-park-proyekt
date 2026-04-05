import { initAuthListener, currentUser, userRole } from './auth.js';
import { initRouter, addRoute, navigate } from './router.js';

// Import Pages
import { renderHome } from './pages/home.js';
import { renderLogin } from './pages/login.js';
import { renderRegister } from './pages/register.js';
import { renderAdmin } from './pages/admin.js';
import { renderTeacher } from './pages/teacher.js';
import { renderStudent, renderStudentPayments, renderStudentGrades } from './pages/student.js';
import { renderReception } from './pages/reception.js';
import { renderSettings } from './pages/settings.js';

// Route Guards
const requireAuth = async () => {
    if (!currentUser) return '#login';
    return null; // OK
};

const requireAnon = async () => {
    if (currentUser) {
        if (userRole === 'admin') return '#admin';
        if (userRole === 'teacher') return '#teacher';
        if (userRole === 'reception') return '#reception';
        return '#student';
    }
    return null; // OK
};

const requireRole = (role) => async () => {
    if (!currentUser) return '#login';
    if (userRole !== role) return '#home'; // Unauthorized
    return null; // OK
};

// Setup Routes
addRoute('#home', renderHome, requireAnon);
addRoute('#login', renderLogin, requireAnon);
addRoute('#register', renderRegister, requireAnon);

// Dashboard routes with guards
addRoute('#admin', renderAdmin, requireRole('admin'));
addRoute('#admin-users', renderAdmin, requireRole('admin'));
addRoute('#admin-courses', renderAdmin, requireRole('admin'));
addRoute('#admin-leads', renderAdmin, requireRole('admin'));
addRoute('#admin-people', renderAdmin, requireRole('admin'));
addRoute('#reception', renderReception, requireRole('reception'));
addRoute('#teacher', renderTeacher, requireRole('teacher'));
addRoute('#student', renderStudent, requireRole('student'));
addRoute('#student-payments', renderStudentPayments, requireRole('student'));
addRoute('#student-grades', renderStudentGrades, requireRole('student'));

// Global Settings Route for all authenticated roles
addRoute('#settings', renderSettings, requireAuth);

// Initialize Application
const initApp = () => {
    // Restore User Preferences globally
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    initAuthListener((user, role) => {
        // Re-run the router to update view based on new auth state
        initRouter();
    });
};

document.addEventListener('DOMContentLoaded', initApp);
