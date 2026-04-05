import { renderSidebar } from '../components/sidebar.js';
import { renderModal } from '../components/modal.js';
import { getAllUsers, createSystemAccount, updateUserCredentials, deleteUserAccount } from '../auth.js';
import { getApplications, deleteApplication, getCourses, addCourse, deleteCourse } from '../db.js';

export const renderAdmin = async () => {
    const container = document.createElement('div');
    container.className = 'dashboard-layout fade-in';
    
    // Mount Sidebar
    container.appendChild(renderSidebar());

    const users = getAllUsers();
    const leads = await getApplications();
    const courses = await getCourses();
    const assignments = JSON.parse(localStorage.getItem('mockStudentAssignments')) || [];
    const students = users.filter(u => u.role === 'student');
    const teachers = users.filter(u => u.role === 'teacher');
    
    const stats = {
        student: students.length,
        teacher: teachers.length,
        admin: users.filter(u => u.role === 'admin').length,
        reception: users.filter(u => u.role === 'reception').length,
    };

    const currentHash = window.location.hash || '#admin';
    const isTabActive = (targetHash) => currentHash === targetHash ? 'active fade-in' : '';

    // --- Dynamic Statistics Calculations ---
    let expectedRevenue = 0;
    assignments.forEach(a => {
        const c = courses.find(cr => cr.id === a.courseId);
        if (c) expectedRevenue += c.price;
    });
    
    const payments = JSON.parse(localStorage.getItem('mockPayments')) || [];
    let totalPaid = 0;
    payments.forEach(p => { totalPaid += Number(p.amount) || 0; });
    const unpaid = Math.max(0, expectedRevenue - totalPaid);

    const paidPct = expectedRevenue > 0 ? Math.min(100, (totalPaid / expectedRevenue) * 100) : 0;
    const unpaidPct = expectedRevenue > 0 ? Math.min(100, (unpaid / expectedRevenue) * 100) : 0;

    const courseRevenues = {};
    assignments.forEach(a => {
        const c = courses.find(cr => cr.id === a.courseId);
        if(c) courseRevenues[c.id] = (courseRevenues[c.id] || 0) + c.price;
    });
    let topCourse = courses.length > 0 ? courses[0] : null;
    let maxRev = -1;
    for(const cid in courseRevenues) {
        if(courseRevenues[cid] > maxRev) {
            maxRev = courseRevenues[cid];
            topCourse = courses.find(cr => cr.id === cid);
        }
    }

    const contentHTML = `
        <div class="dashboard-content fade-in-up">
            <div class="flex justify-between items-center mb-8">
                <h2 class="slide-right text-gradient">Tizim Boshqaruvi (Admin)</h2>
            </div>
            
            <!-- TAB: STATS (Dashboard) -->
            <div id="tab-stats" class="tab-content ${isTabActive('#admin')}">
                <div class="grid grid-cols-1 md:grid-cols-4 mb-8 gap-6">
                    <div class="card premium-card hover-scale custom-gradient-1"><div class="card-body flex justify-between items-center p-6">
                        <div><p class="text-sm opacity-80 uppercase tracking-wider mb-2 font-bold">O'quvchilar</p><h3 class="text-4xl font-black">${stats.student}</h3></div>
                        <div class="text-6xl opacity-30">🎓</div>
                    </div></div>
                    <div class="card premium-card hover-scale custom-gradient-2"><div class="card-body flex justify-between items-center p-6">
                        <div><p class="text-sm opacity-80 uppercase tracking-wider mb-2 font-bold">O'qituvchilar</p><h3 class="text-4xl font-black">${stats.teacher}</h3></div>
                        <div class="text-6xl opacity-30">👨‍🏫</div>
                    </div></div>
                    <div class="card premium-card hover-scale custom-gradient-3"><div class="card-body flex justify-between items-center p-6">
                        <div><p class="text-sm opacity-80 uppercase tracking-wider mb-2 font-bold">Adminlar</p><h3 class="text-4xl font-black">${stats.admin}</h3></div>
                        <div class="text-6xl opacity-30">🛡️</div>
                    </div></div>
                    <div class="card premium-card hover-scale custom-gradient-4"><div class="card-body flex justify-between items-center p-6">
                        <div><p class="text-sm opacity-80 uppercase tracking-wider mb-2 font-bold">Qabulxona</p><h3 class="text-4xl font-black">${stats.reception}</h3></div>
                        <div class="text-6xl opacity-30">👩‍💼</div>
                    </div></div>
                </div>

                <!-- Extended Charts/Statistics Section -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    <div class="card premium-card lg:col-span-2">
                        <div class="card-body p-8">
                            <h3 class="mb-8 font-bold text-xl flex items-center gap-2"><span class="text-blue-500 bg-white bg-opacity-10 p-2 rounded-lg">📈</span> O'quvchilar O'sishi (Oxirgi 6 oy)</h3>
                            <div style="display: flex; align-items: flex-end; gap: 1.5rem; height: 16rem; padding-bottom: 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.1);">
                                ${[25, 40, 55, 30, 85, 100, stats.student > 0 ? stats.student * 15 : 10].map((h, i) => `
                                    <div style="flex: 1; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; position: relative; height: 100%; cursor: pointer;" title="${h} ta">
                                        <div style="width: 100%; min-width: 2rem; height: ${Math.min(h, 100)}%; background: linear-gradient(to top, #2563eb, #60a5fa); border-top-left-radius: 0.5rem; border-top-right-radius: 0.5rem; transition: opacity 0.3s;">
                                            <div style="text-align: center; font-size: 0.85rem; font-weight: bold; margin-top: -1.8rem; color: #fff;">${h}</div>
                                        </div>
                                        <span style="font-size: 0.85rem; margin-top: 0.8rem; opacity: 0.7; font-weight: bold; letter-spacing: 0.05em;">${['Okt', 'Noy', 'Dek', 'Yan', 'Fev', 'Mar', 'Apr'][i]}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="card premium-card">
                        <div class="card-body p-8">
                            <h3 style="margin-bottom: 1.5rem; font-weight: bold; font-size: 1.25rem; display: flex; align-items: center; gap: 0.5rem;"><span style="color: #22c55e; background: rgba(255,255,255,0.1); padding: 0.5rem; border-radius: 0.5rem;">💰</span> Daromad Statistikasi</h3>
                            
                            <div style="display: flex; flex-direction: column; gap: 2rem; margin-top: 1.5rem;">
                                <div>
                                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem; font-size: 0.875rem;">
                                        <span style="opacity: 0.8; font-weight: bold;">Kutilayotgan tushum (Hamma O'quvchilardan)</span>
                                        <span style="font-weight: 900; color: #4ade80;">+${expectedRevenue.toLocaleString()} UZS</span>
                                    </div>
                                    <div style="width: 100%; border-radius: 9999px; height: 0.5rem; overflow: hidden; background: rgba(255,255,255,0.1);">
                                        <div style="height: 100%; border-radius: 9999px; background: #22c55e; width: 100%; box-shadow: 0 0 10px rgba(34,197,94,0.8);"></div>
                                    </div>
                                </div>
                                <div>
                                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem; font-size: 0.875rem;">
                                        <span style="opacity: 0.8; font-weight: bold;">To'langan amaliy tushum</span>
                                        <span style="font-weight: 900; color: #60a5fa;">${totalPaid.toLocaleString()} UZS</span>
                                    </div>
                                    <div style="width: 100%; border-radius: 9999px; height: 0.5rem; overflow: hidden; background: rgba(255,255,255,0.1);">
                                        <div style="height: 100%; border-radius: 9999px; background: #3b82f6; width: ${paidPct}%; box-shadow: 0 0 10px rgba(59,130,246,0.8);"></div>
                                    </div>
                                </div>
                                <div>
                                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem; font-size: 0.875rem;">
                                        <span style="opacity: 0.8; font-weight: bold;">To'lanmagan qarzdorlik</span>
                                        <span style="font-weight: 900; color: #ef4444;">-${unpaid.toLocaleString()} UZS</span>
                                    </div>
                                    <div style="width: 100%; border-radius: 9999px; height: 0.5rem; overflow: hidden; background: rgba(255,255,255,0.1);">
                                        <div style="height: 100%; border-radius: 9999px; background: #ef4444; width: ${unpaidPct}%; box-shadow: 0 0 10px rgba(239,68,68,0.8);"></div>
                                    </div>
                                </div>
                            </div>
                            
                            <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid rgba(255,255,255,0.1); text-align: center;">
                                <p style="font-size: 0.875rem; opacity: 0.6; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: bold;">Eng serdaromad Yo'nalish:</p>
                                <h4 style="font-weight: 900; font-size: 1.25rem; background: linear-gradient(135deg, #a855f7, #6366f1); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${topCourse ? topCourse.title : 'Yo\'q'}</h4>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB: USERS -->
            <div id="tab-users" class="tab-content ${isTabActive('#admin-users')}">
                <div class="card premium-card max-w-2xl mx-auto" style="max-width: 600px; margin: 0 auto;">
                    <div class="card-body p-8">
                        <h3 class="mb-6 border-b pb-2 text-xl font-bold flex items-center gap-2"><span class="text-accent bg-white bg-opacity-10 p-2 rounded-lg">👤</span> Yangi Foydalanuvchi Qo'shish</h3>
                        <div id="adminError" class="alert alert-danger mb-4" style="display:none;"></div>
                        <div id="adminSuccess" class="alert alert-success mb-4" style="display:none;"></div>
                        <form id="createUserForm">
                            <div class="form-group">
                                <label class="form-label font-bold opacity-90 text-sm">To'liq ism</label>
                                <input type="text" id="newUserName" class="form-input premium-input" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label font-bold opacity-90 text-sm">Login (Pochta/Nomer)</label>
                                <input type="text" id="newUserLogin" class="form-input premium-input" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label font-bold opacity-90 text-sm">Parol</label>
                                <input type="password" id="newUserPwd" class="form-input premium-input" required>
                            </div>
                            <div class="form-group mb-4">
                                <label class="form-label font-bold opacity-90 text-sm">JSHIR yoki Pasport</label>
                                <input type="text" id="newUserPassport" class="form-input premium-input" placeholder="AA1234567 yoki 312...0012">
                            </div>
                            <div class="form-group mb-4">
                                <label class="form-label font-bold opacity-90 text-sm">Rasm / Pasport nushasi (Ixtiyoriy)</label>
                                <input type="file" id="newUserPhoto" class="form-input premium-input" accept="image/*">
                            </div>
                            <div class="form-group mb-6">
                                <label class="form-label font-bold opacity-90 text-sm">Foydalanuvchi Roli</label>
                                <select id="newUserRole" class="form-input premium-input">
                                    <option value="student">O'quvchi</option>
                                    <option value="teacher">O'qituvchi</option>
                                    <option value="reception">Qabulxona</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <button type="submit" class="btn btn-accent w-full py-4 text-lg mt-4 font-bold uppercase tracking-wider shadow-lg">Foydalanuvchi Qo'shish ➕</button>
                        </form>
                    </div>
                </div>
            </div>

            <!-- TAB: PEOPLE -->
            <div id="tab-people" class="tab-content ${isTabActive('#admin-people')}">
                <div class="card premium-card">
                    <div class="card-body p-0">
                        <div style="padding: 1.5rem 2rem; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.2); flex-wrap: wrap; gap: 1rem; border-top-left-radius: 1rem; border-top-right-radius: 1rem;">
                            <h3 style="margin: 0; font-size: 1.5rem; font-weight: bold; display: flex; align-items: center; gap: 0.75rem;">Barcha Foydalanuvchilar <span style="background: linear-gradient(135deg, #6366f1, #a855f7); padding: 0.2rem 0.8rem; border-radius: 1rem; font-size: 1rem; color: white;">${users.length}</span></h3>
                            <input type="text" placeholder="Qidirish... (Login yoki Ism)" class="form-input premium-input" style="width: 100%; max-width: 300px; padding: 0.8rem 1rem; border: 1px solid rgba(255,255,255,0.2); border-radius: 0.5rem; background: rgba(0,0,0,0.3); color: white;">
                        </div>
                        <div class="table-container premium-table-wrapper" style="max-height: 70vh; overflow-y: auto;">
                            <table class="premium-table" style="width: 100%; text-align: left; border-collapse: collapse;">
                                <thead style="position: sticky; top: 0; background: rgba(10, 15, 30, 0.95); backdrop-filter: blur(8px); z-index: 10;">
                                    <tr>
                                        <th style="padding: 1.5rem; opacity: 0.6; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; font-size: 0.85rem; border-bottom: 1px solid rgba(255,255,255,0.1);">Foydalanuvchi</th>
                                        <th style="padding: 1.5rem; opacity: 0.6; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; font-size: 0.85rem; border-bottom: 1px solid rgba(255,255,255,0.1);">Kontakt & Rol</th>
                                        <th style="padding: 1.5rem; opacity: 0.6; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; font-size: 0.85rem; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.1);">Harakatlar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${users.map(u => `
                                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); transition: background 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.03)'" onmouseout="this.style.background='transparent'">
                                            <td style="padding: 1.5rem;">
                                                <div style="display: flex; align-items: center; gap: 1rem;">
                                                    <div style="background: linear-gradient(135deg, ${u.role === 'admin' ? '#9333ea, #4f46e5' : '#22c55e, #3b82f6'}); color: white; border-radius: 50%; width: 3rem; height: 3rem; display: flex; align-items: center; justify-content: center; font-weight: bold; box-shadow: 0 4px 10px rgba(0,0,0,0.3); flex-shrink: 0; font-size: 1.1rem;">
                                                        ${(u.name || u.email).substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <strong style="display: block; font-size: 1.1rem; margin-bottom: 0.2rem;">${u.name || 'Noma\'lum'}</strong>
                                                        ${u.dob ? `<small style="opacity: 0.6; display: block; font-family: monospace;">🎂 ${u.dob}</small>` : ''}
                                                    </div>
                                                </div>
                                            </td>
                                            <td style="padding: 1.5rem;">
                                                <div style="font-size: 0.9rem; margin-bottom: 0.5rem; font-family: monospace; opacity: 0.8;">${u.email}</div>
                                                <span class="role-badge role-${u.role}" style="padding: 0.3rem 0.8rem; border-radius: 0.5rem; font-size: 0.75rem; text-transform: uppercase; font-weight: bold; background: rgba(255,255,255,0.1); display: inline-block;">${u.role}</span>
                                            </td>
                                            <td style="padding: 1.5rem; text-align: right;">
                                                <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
                                                    <button class="edit-user-btn" data-uid="${u.uid}" data-email="${u.email}" title="Tahrirlash" style="background: transparent; border: 1px solid #3b82f6; color: #3b82f6; padding: 0.5rem 1.2rem; border-radius: 0.5rem; cursor: pointer; font-weight: bold; transition: 0.3s;" onmouseover="this.style.background='#3b82f6'; this.style.color='#fff';" onmouseout="this.style.background='transparent'; this.style.color='#3b82f6';">Tahrirlash</button>
                                                    <button class="delete-user-btn" data-uid="${u.uid}" title="O'chirish" style="background: transparent; border: 1px solid #ef4444; color: #ef4444; padding: 0.5rem 1.2rem; border-radius: 0.5rem; cursor: pointer; font-weight: bold; transition: 0.3s;" onmouseover="this.style.background='#ef4444'; this.style.color='#fff';" onmouseout="this.style.background='transparent'; this.style.color='#ef4444';">O'chirish</button>
                                                </div>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB: COURSES & ASSIGNMENT -->
            <div id="tab-courses" class="tab-content ${isTabActive('#admin-courses')}">
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    <!-- Create Course Card -->
                    <div class="card premium-card">
                        <div class="card-body p-8">
                            <h3 class="mb-6 font-bold flex items-center gap-2 text-xl"><span class="text-accent bg-white bg-opacity-10 p-2 rounded-lg">📚</span> Yangi Kurs Qo'shish</h3>
                            <form id="createCourseForm">
                                <label class="form-label font-bold text-sm opacity-90">Kurs Nomlanishi</label>
                                <input type="text" id="courseTitle" class="form-input premium-input mb-4 w-full" placeholder="Masalan: Frontend, Backend..." required>
                                
                                <label class="form-label font-bold text-sm opacity-90">Qisqacha Ma'lumot</label>
                                <textarea id="courseDesc" class="form-input premium-input mb-4 w-full" placeholder="Kurs nimalarni o'z ichiga oladi?" rows="2"></textarea>
                                
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <div>
                                        <label class="form-label font-bold text-sm opacity-90">Narxi (UZS)</label>
                                        <input type="number" id="coursePrice" class="form-input premium-input w-full" placeholder="500000" required>
                                    </div>
                                    <div>
                                        <label class="form-label font-bold text-sm opacity-90">O'qituvchi</label>
                                        <select id="courseTeacher" class="form-input premium-input w-full" required>
                                            <option value="" disabled selected>Tanlang...</option>
                                            ${teachers.map(t => `<option value="${t.uid}">${t.name || t.email}</option>`).join('')}
                                        </select>
                                    </div>
                                </div>
                                <button type="submit" class="btn btn-accent w-full py-4 text-lg mt-2 font-bold uppercase tracking-wider">Kursni Yaratish ➕</button>
                            </form>
                        </div>
                    </div>

                    <!-- Assign Student to Teacher/Course -->
                    <div class="card premium-card">
                        <div class="card-body p-8">
                            <h3 class="mb-6 font-bold flex items-center gap-2 text-xl"><span class="text-green-500 bg-white bg-opacity-10 p-2 rounded-lg">🔗</span> O'quvchini Biriktirish</h3>
                            <form id="assignStudentForm">
                                <label class="form-label font-bold text-sm opacity-90">Kimni (O'quvchi ismi yoki pochtasi)?</label>
                                <input list="studentsList" id="assignStudentEmail" class="form-input premium-input mb-6 w-full" placeholder="Ismni yoki pochtani kiriting/tanlang..." required autocomplete="off">
                                <datalist id="studentsList">
                                    ${students.map(s => `<option value="${s.email}">${s.name ? s.name + ' (' + s.email + ')' : s.email}</option>`).join('')}
                                </datalist>
                                
                                <label class="form-label font-bold text-sm opacity-90">Qaysi kursga va o'qituvchiga?</label>
                                <select id="assignCourseId" class="form-input premium-input mb-8 w-full" required>
                                    <option value="" disabled selected>Kursni tanlang...</option>
                                    ${courses.map(c => {
                                        const teacher = teachers.find(t => t.uid === c.teacher);
                                        const tName = teacher ? (teacher.name || teacher.email) : 'Biriktirilmagan';
                                        return `<option value="${c.id}">${c.title} (👨‍🏫 ${tName})</option>`;
                                    }).join('')}
                                </select>
                                
                                <button type="submit" class="btn w-full btn-primary py-4 text-lg font-bold uppercase tracking-wider shadow-lg" style="background: linear-gradient(135deg, #10b981, #059669); color: white; border:none;">Guruhga Qo'shish ✔️</button>
                            </form>
                        </div>
                    </div>
                </div>

                <!-- Active Assignments / All Courses Table -->
                <div class="card premium-card">
                    <div class="card-body">
                        <h3 class="mb-4 border-b pb-2">Mavjud Kurslar va Biriktirilgan O'quvchilar</h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            ${courses.map(c => {
                                const teacher = teachers.find(t => t.uid === c.teacher);
                                const tName = teacher ? (teacher.name || teacher.email) : 'Noma\'lum';
                                // Find students in this course
                                const courseAssignments = assignments.filter(a => a.courseId === c.id);
                                return `
                                    <div class="p-4 rounded-xl border" style="background: var(--bg-main); border-color: var(--border-color);">
                                        <div class="flex justify-between items-start mb-3">
                                            <div>
                                                <h4 class="font-bold text-lg text-gradient-primary m-0">${c.title}</h4>
                                                <span class="text-xs text-muted">Aholi: ${courseAssignments.length} o'quvchi</span>
                                            </div>
                                            <span class="role-badge" style="background: rgba(59, 130, 246, 0.1); color: #3b82f6;">${c.price.toLocaleString()} UZS</span>
                                        </div>
                                        <p class="text-sm opacity-80 mb-3"><span class="font-semibold text-accent">👨‍🏫 Ustoz:</span> ${tName}</p>
                                        <div class="mt-3 border-t pt-3 border-dashed" style="border-color: var(--border-color);">
                                            <p class="text-xs text-muted mb-2 uppercase tracking-wide">Yozilgan O'quvchilar:</p>
                                            ${courseAssignments.length > 0 ? 
                                                `<div class="flex flex-wrap gap-2">
                                                    ${courseAssignments.map(a => {
                                                        const s = students.find(st => st.uid === a.studentId);
                                                        return `<span class="badge" style="background: var(--bg-card); border: 1px solid var(--border-color);">${s ? s.name || s.email : 'Noma\'lum UserId'}</span>`;
                                                    }).join('')}
                                                </div>`
                                            : `<p class="text-sm opacity-50 italic m-0">Hozircha o'quvchi yo'q</p>`}
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                            ${courses.length === 0 ? '<p class="text-muted col-span-2 text-center py-8">Yangi kurslar kiritilmagan.</p>' : ''}
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB: LEADS -->
            <div id="tab-leads" class="tab-content ${isTabActive('#admin-leads')}">
                <div class="card premium-card border-l-4 border-orange-500">
                    <div class="card-body p-0">
                        <div class="p-6 border-b">
                            <h3 class="m-0 flex items-center gap-2">
                                <span class="bg-orange-100 text-orange-600 p-2 rounded-lg text-xl flex items-center justify-center">🔥</span> 
                                Yangi Arizalar (O'quvchiga Telefon qiling!)
                            </h3>
                        </div>
                        <div class="table-container premium-table-wrapper">
                            <table class="premium-table">
                                <thead>
                                    <tr>
                                        <th>Ism Familiya & Telefon</th>
                                        <th>Vaqti</th>
                                        <th class="text-right">Harakatlar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${leads.length === 0 ? '<tr><td colspan="3" class="text-center py-10 opacity-60">Yangi arizalar mavjud emas. Hammasi joyida! 😎</td></tr>' : ''}
                                    ${leads.map(l => `
                                        <tr class="hover-bg-light">
                                            <td>
                                                <div class="font-bold text-lg">${l.name}</div>
                                                <a href="tel:${l.phone}" class="text-accent underline text-sm hover:opacity-80 transition-opacity">📞 ${l.phone}</a>
                                            </td>
                                            <td><p class="text-sm opacity-70">${new Date(l.date).toLocaleString('uz-UZ')}</p></td>
                                            <td class="text-right">
                                                <button class="btn btn-outline text-accent border-accent accept-lead-btn hover:bg-accent hover:text-white transition-colors premium-btn" data-id="${l.id}" data-name="${l.name}">
                                                    O'quvchi qilish ✨
                                                </button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const contentDiv = document.createElement('div');
    contentDiv.style.flex = "1";
    contentDiv.innerHTML = contentHTML;
    container.appendChild(contentDiv);

    // --- LOGIC ---

    // 2. Accept Lead Logic
    container.querySelectorAll('.accept-lead-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const el = e.target.closest('button');
            const leadId = el.getAttribute('data-id');
            const leadName = el.getAttribute('data-name');
            
            const modalHTML = `
                <form id="leadAcceptForm">
                    <div class="p-4 bg-indigo-900 bg-opacity-30 border border-indigo-500 rounded-lg mb-6 text-sm text-indigo-100">
                        Siz <strong class="text-white text-lg">${leadName}</strong> arizachini rasmiy o'quvchiga aylantiryapsiz. Maxsus login va parol yarating.
                    </div>
                    <div class="form-group mb-4">
                        <label class="form-label font-bold">Tug'ilgan kuni (Majburiy)</label>
                        <input type="date" id="leadDob" class="form-input premium-input w-full" required>
                    </div>
                    <div class="form-group mb-4">
                        <label class="form-label font-bold">Guruh Login (Masalan: ali99)</label>
                        <input type="text" id="leadLogin" class="form-input premium-input w-full" required autocomplete="off">
                    </div>
                    <div class="form-group mb-6">
                        <label class="form-label font-bold">Parol</label>
                        <input type="password" id="leadPass" class="form-input premium-input w-full" required autocomplete="off">
                    </div>
                    <button type="submit" class="btn btn-primary w-full premium-btn py-3 text-lg" style="background: linear-gradient(to right, #f97316, #ea580c); color:white;">Tasdiqlash va Bazaga Qo'shish</button>
                </form>
            `;
            const modalNode = renderModal('Arizani Qabul Qilish', modalHTML);
            document.body.appendChild(modalNode);
            
            modalNode.querySelector('#leadAcceptForm').addEventListener('submit', async (formEvent) => {
                formEvent.preventDefault();
                try {
                    const btnSubmit = formEvent.target.querySelector('button[type="submit"]');
                    btnSubmit.disabled = true;
                    btnSubmit.innerHTML = "Qo'shilmoqda...";

                    const acc = await createSystemAccount(
                        modalNode.querySelector('#leadLogin').value,
                        modalNode.querySelector('#leadPass').value,
                        'student',
                        leadName
                    );
                    
                    const dbUsers = JSON.parse(localStorage.getItem('mockUsersDB'));
                    const createdU = dbUsers.find(u => u.uid === acc.uid);
                    createdU.dob = modalNode.querySelector('#leadDob').value;
                    localStorage.setItem('mockUsersDB', JSON.stringify(dbUsers));

                    await deleteApplication(leadId);

                    document.body.removeChild(modalNode);
                    alert("Arizachi rasmiy o'quvchi bazasiga qo'shildi!");
                    window.dispatchEvent(new HashChangeEvent("hashchange"));
                } catch(error) {
                    alert(error.message);
                    const b = formEvent.target.querySelector('button[type="submit"]');
                    b.disabled = false;
                    b.innerHTML = "Tasdiqlash va Bazaga Qo'shish";
                }
            });
        });
    });

    // 3. User Creation (From Add User Tab)
    const standardForm = container.querySelector('#createUserForm');
    if(standardForm) {
        standardForm.onsubmit = async (e) => {
            e.preventDefault();
            const errDiv = container.querySelector('#adminError');
            const sucDiv = container.querySelector('#adminSuccess');
            errDiv.style.display = 'none'; sucDiv.style.display = 'none';
            const btn = e.target.querySelector('button[type="submit"]');
            btn.disabled = true;
            btn.innerHTML = "Yaratilmoqda...";

            try {
                const acc = await createSystemAccount(
                    container.querySelector('#newUserLogin').value,
                    container.querySelector('#newUserPwd').value,
                    container.querySelector('#newUserRole').value,
                    container.querySelector('#newUserName').value
                );
                
                const dbUsersLoc = JSON.parse(localStorage.getItem('mockUsersDB'));
                const createdU = dbUsersLoc.find(u => u.uid === acc.uid);
                if(createdU) {
                    createdU.passport = container.querySelector('#newUserPassport').value;
                    localStorage.setItem('mockUsersDB', JSON.stringify(dbUsersLoc));
                }

                sucDiv.innerHTML = "<strong>✅ Muvaqaffiyatli!</strong> Tizimga yangi hisob qo'shildi.";
                sucDiv.style.display = 'block';
                setTimeout(() => { window.dispatchEvent(new HashChangeEvent("hashchange")); }, 1500);
            } catch (error) {
                errDiv.innerHTML = "<strong>⚠️ Xatolik:</strong> " + error.message;
                errDiv.style.display = 'block';
                btn.disabled = false;
                btn.innerHTML = "Akkaunt Yaratish";
            }
        };
    }

    // 4. User Deletion
    container.querySelectorAll('.delete-user-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const uid = e.target.closest('button').getAttribute('data-uid');
            if (confirm("Rostdan ham ushbu foydalanuvchini bazadan va tizimdan to'liq o'chirib tashlamoqchimisiz?")) {
                try {
                    deleteUserAccount(uid);
                    window.dispatchEvent(new HashChangeEvent("hashchange"));
                } catch(error) {
                    alert(error.message);
                }
            }
        });
    });

    // User Edit Logic
    container.querySelectorAll('.edit-user-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const uid = e.target.closest('button').getAttribute('data-uid');
            const email = e.target.closest('button').getAttribute('data-email');
            
            const modalHTML = `
                <form id="editUserForm">
                    <p class="text-muted mb-6 text-sm">Bu foydalanuvchining logini va parolini o'zgartirishingiz mumkin.</p>
                    <label class="form-label font-bold">Yangi Login (Email/Phone)</label>
                    <input type="text" id="editLogin" class="form-input premium-input mb-4 w-full" value="${email}" required>
                    <label class="form-label font-bold">Yangi Parol (ixtiyoriy)</label>
                    <input type="password" id="editPass" class="form-input premium-input mb-8 w-full" placeholder="Agar o'zgartirish kerak bo'lsa kiriting">
                    <button type="submit" class="btn btn-primary w-full premium-btn py-3 text-lg text-white" style="background:#3b82f6;">O'zgarishlarni Saqlash</button>
                </form>
            `;
            const modalNode = renderModal('Ma\'lumotlarni tahrirlash', modalHTML);
            document.body.appendChild(modalNode);
            
            modalNode.querySelector('#editUserForm').addEventListener('submit', async (formEvent) => {
                formEvent.preventDefault();
                try {
                    updateUserCredentials(uid, modalNode.querySelector('#editLogin').value, modalNode.querySelector('#editPass').value);
                    document.body.removeChild(modalNode);
                    window.dispatchEvent(new HashChangeEvent("hashchange"));
                } catch(error) {
                    alert(error.message);
                }
            });
        });
    });

    // 5. Course Creation
    const courseForm = container.querySelector('#createCourseForm');
    if(courseForm) {
        courseForm.onsubmit = async (e) => {
            e.preventDefault();
            const btn = e.target.querySelector('button[type="submit"]');
            btn.disabled = true;
            btn.innerHTML = "Saqlanmoqda...";
            
            const payload = {
                title: container.querySelector('#courseTitle').value,
                description: container.querySelector('#courseDesc').value,
                price: parseInt(container.querySelector('#coursePrice').value),
                teacher: container.querySelector('#courseTeacher').value
            };
            try {
                await addCourse(payload);
                window.dispatchEvent(new HashChangeEvent("hashchange"));
            } catch(error) {
                alert("Kurs qo'shishda xatolik: " + error.message);
                btn.disabled = false;
            }
        };
    }

    // 6. Assignment Logic
    const assignForm = container.querySelector('#assignStudentForm');
    if(assignForm) {
        assignForm.onsubmit = (e) => {
            e.preventDefault();
            const studentEmail = container.querySelector('#assignStudentEmail').value;
            const courseId = container.querySelector('#assignCourseId').value;
            
            const student = students.find(s => s.email === studentEmail);
            if(!student) {
                alert("O'quvchi topilmadi. To'g'ri ism yoki pochtani ro'yxatdan tanlang.");
                return;
            }
            const studentId = student.uid;
            
            // Validate if already assigned
            const existing = assignments.find(a => a.studentId === studentId && a.courseId === courseId);
            if(existing) {
                alert("Xatolik! Bu o'quvchi aynan shu guruhga oldin qabul qilingan.");
                return;
            }

            assignments.push({ id: 'ass_' + Date.now(), studentId, courseId, date: new Date().toISOString() });
            localStorage.setItem('mockStudentAssignments', JSON.stringify(assignments));
            
            alert(`Muvaffaqiyatli!\nO'quvchi guruh safiga qo'shildi.`);
            window.dispatchEvent(new HashChangeEvent("hashchange"));
        };
    }

    return container;
};

