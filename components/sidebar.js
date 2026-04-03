import { userRole, currentUser, logoutUser } from '../auth.js';
import { navigate } from '../router.js';

export const renderSidebar = () => {
    let links = '';
    
    const currentHash = window.location.hash || '#home';
    const isActive = (path) => currentHash === path ? 'active' : '';

    if (userRole === 'admin') {
        links = `
            <a href="#admin" class="sidebar-link ${isActive('#admin')}">Dashboard</a>
            <a href="#admin" class="sidebar-link">Users</a>
            <a href="#admin" class="sidebar-link">Courses</a>
        `;
    } else if (userRole === 'reception') {
        links = `
            <a href="#reception" class="sidebar-link ${isActive('#reception')}">Payments & Students</a>
        `;
    } else if (userRole === 'teacher') {
        links = `
            <a href="#teacher" class="sidebar-link ${isActive('#teacher')}">My Courses</a>
            <a href="#teacher" class="sidebar-link">Tasks</a>
            <a href="#teacher" class="sidebar-link">Submissions</a>
        `;
    } else {
        links = `
            <a href="#student" class="sidebar-link ${isActive('#student')}">My Courses</a>
            <a href="#student-grades" class="sidebar-link ${isActive('#student-grades')}">Grades</a>
            <a href="#student-payments" class="sidebar-link ${isActive('#student-payments')}">Payments</a>
        `;
    }

    const container = document.createElement('div');
    container.className = 'sidebar';
    container.innerHTML = `
        <div style="padding-bottom: 2rem; border-bottom: 1px solid var(--border-color); margin-bottom: 1rem;">
            <h3 style="margin-bottom: 0.5rem;">${currentUser ? currentUser.email : 'User'}</h3>
            <span style="font-size: 0.8rem; background: var(--bg-light); padding: 0.2rem 0.5rem; border-radius: 0.2rem; text-transform: uppercase; border: 1px solid var(--border-color);">
                ${userRole || 'Student'}
            </span>
        </div>
        ${links}
        <div style="margin-top: auto;">
            <button id="logoutBtn" class="btn btn-outline" style="width: 100%;">Logout</button>
        </div>
    `;

    // Attach event listener
    container.querySelector('#logoutBtn').addEventListener('click', async () => {
        await logoutUser();
        navigate('#home');
    });

    return container;
};
