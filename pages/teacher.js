import { renderSidebar } from '../components/sidebar.js';
import { getCourses, getTasks, addTask, getSubmissions, gradeSubmission, addVideo, getVideos, addExamScore } from '../db.js';
import { currentUser, getAllUsers } from '../auth.js';

export const renderTeacher = async () => {
    const container = document.createElement('div');
    container.className = 'dashboard-layout fade-in';
    container.appendChild(renderSidebar());

    // Main Content
    const allCourses = await getCourses();
    const students = getAllUsers().filter(u => u.role === 'student');
    // Simplified logic: Assume teacher has access to all courses, or filter by teacher role if needed.
    // For mock simplicity, we show courses and let teacher add stuff to them.
    
    // We will render a complex dashboard for LMS Teacher.
    const contentHTML = `
        <div class="dashboard-content fade-in-up">
            <h2 class="mb-4 slide-right">O'qituvchi Paneli</h2>

            <div class="grid grid-cols-1 md:grid-cols-2 mb-8">
                <div class="card hover-scale">
                    <div class="card-body">
                        <h3 class="mb-4">Yangi Video Yuklash</h3>
                        <form id="addVideoForm">
                            <div class="form-group">
                                <label class="form-label">Kursni Tanlang</label>
                                <select id="vidCourse" class="form-input" required>
                                    ${allCourses.map(c => `<option value="${c.id}">${c.title}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Video Nomi</label>
                                <input type="text" id="vidTitle" class="form-input" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Havola (URL)</label>
                                <input type="url" id="vidUrl" class="form-input" required>
                            </div>
                            <button type="submit" class="btn btn-primary">Yuklash</button>
                        </form>
                    </div>
                </div>

                <div class="card hover-scale">
                    <div class="card-body">
                        <h3 class="mb-4">Oylik Imtihon Bahosi</h3>
                        <form id="addExamForm">
                            <div class="form-group">
                                <label class="form-label">O'quvchini Tanlang</label>
                                <select id="examStudent" class="form-input" required>
                                    ${students.map(s => `<option value="${s.email}">${s.name} (${s.email})</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Olingan Ball (0-100)</label>
                                <input type="number" id="examScore" class="form-input" max="100" min="0" required>
                            </div>
                            <button type="submit" class="btn btn-primary">Baho qo'yish</button>
                        </form>
                        <p class="text-muted mt-4" style="font-size: 0.8rem;">Eslatma: Agar o'quvchi 60 balldan kam olsa, tizim uning darslik videolariga ruxsatini avtomatik qulflaydi.</p>
                    </div>
                </div>
            </div>

            <!-- Tasks Block -->
            <div class="card mb-8">
                <div class="card-body">
                    <h3 class="mb-4">Topshiriq (Vazifa) Qo'shish</h3>
                    <form id="addTaskForm" class="flex gap-4" style="align-items:flex-end;">
                        <div class="form-group" style="flex:1;">
                            <label class="form-label">Kurs</label>
                            <select id="taskCourse" class="form-input" required>
                                ${allCourses.map(c => `<option value="${c.id}">${c.title}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group" style="flex:2;">
                            <label class="form-label">Vazifa Sharti</label>
                            <input type="text" id="taskDesc" class="form-input" required>
                        </div>
                        <div class="form-group">
                            <button type="submit" class="btn btn-primary">Vazifa berish</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- Submissions to Review -->
            <h3 class="mb-4">Tekshirilishi kerak bo'lgan vazifalar</h3>
            <div class="table-container" id="submissionsWrapper">
                <!-- Loaded dynamically -->
            </div>
        </div>
    `;

    const contentDiv = document.createElement('div');
    contentDiv.style.flex = "1";
    contentDiv.innerHTML = contentHTML;
    container.appendChild(contentDiv);

    // Event Listeners
    container.querySelector('#addVideoForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await addVideo({
            courseId: container.querySelector('#vidCourse').value,
            title: container.querySelector('#vidTitle').value,
            url: container.querySelector('#vidUrl').value
        });
        alert('Video saqlandi!');
        container.querySelector('#addVideoForm').reset();
    });

    container.querySelector('#addExamForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await addExamScore(
            container.querySelector('#examStudent').value,
            'c1', // mock default
            parseInt(container.querySelector('#examScore').value)
        );
        alert('Imtihon bahosi saqlandi!');
        container.querySelector('#addExamForm').reset();
    });

    container.querySelector('#addTaskForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await addTask({
            courseId: container.querySelector('#taskCourse').value,
            description: container.querySelector('#taskDesc').value
        });
        alert("Topshiriq barcha o'quvchilarga yuborildi!");
        container.querySelector('#addTaskForm').reset();
    });

    // Submissions Loading
    const loadSubmissions = async () => {
        const subs = await getSubmissions();
        const pending = subs.filter(s => s.status === 'pending');
        const wrapper = container.querySelector('#submissionsWrapper');
        if(pending.length === 0) {
            wrapper.innerHTML = `<p style="padding:1rem;">Hozircha tekshiriladigan vazifalar yo'q.</p>`;
            return;
        }

        wrapper.innerHTML = `
            <table>
                <thead><tr><th>O'quvchi</th><th>Javob Havolasi</th><th>Harakatlar</th></tr></thead>
                <tbody>
                    ${pending.map(s => `
                        <tr>
                            <td>${s.studentEmail}</td>
                            <td><a href="${s.fileUrl}" style="color:var(--accent-color); text-decoration:underline;" target="_blank">Faylni ko'rish</a></td>
                            <td class="flex gap-4">
                                <button class="btn btn-outline btn-grade" data-id="${s.id}" data-action="Bajarildi" style="color:var(--accent-color); border-color:var(--accent-color);">Bajarildi</button>
                                <button class="btn btn-outline btn-grade" data-id="${s.id}" data-action="Xato" style="color:red; border-color:red;">Xato</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        wrapper.querySelectorAll('.btn-grade').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                await gradeSubmission(e.target.getAttribute('data-id'), e.target.getAttribute('data-action'));
                loadSubmissions();
            });
        });
    };
    
    await loadSubmissions();
    return container;
};
