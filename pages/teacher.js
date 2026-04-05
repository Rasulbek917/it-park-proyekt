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
    
    // 1. Teacher sees only their own courses
    const myCourses = allCourses.filter(c => c.teacher === currentUser.uid);
    const assignments = JSON.parse(localStorage.getItem('mockStudentAssignments')) || [];
    
    const contentHTML = `
        <div class="dashboard-content fade-in-up">
            <div class="flex justify-between items-center mb-6 border-b border-color pb-4">
                <h2 class="slide-right text-gradient m-0" style="font-size: 1.8rem;">O'qituvchi Paneli: Mening Guruhlarim</h2>
            </div>

            <!-- Stats: My Groups -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                ${myCourses.map(c => {
                    const studentCount = assignments.filter(a => a.courseId === c.id).length;
                    return `
                        <div class="card premium-card hover-scale custom-gradient-2 border-l-4 border-accent">
                            <div class="card-body p-6 flex justify-between items-center">
                                <div>
                                    <p class="text-xs uppercase tracking-widest font-bold text-white opacity-80 mb-2">${c.title}</p>
                                    <h3 class="text-4xl font-black">${studentCount} <span class="text-lg opacity-60 font-normal">ta o'quvchi</span></h3>
                                </div>
                                <div class="text-6xl opacity-20">👥</div>
                            </div>
                        </div>
                    `;
                }).join('')}
                ${myCourses.length === 0 ? `<div class="col-span-3 text-center py-10 opacity-50"><span class="text-4xl mb-4 d-block">📦</span> Hozircha sizga hech qanday guruh biriktirilmagan.</div>` : ''}
            </div>

            <!-- Unified Add Lesson Form -->
            ${myCourses.length > 0 ? `
            <div class="card premium-card mb-8 w-full">
                <div class="card-body p-8">
                    <h3 class="mb-6 font-bold text-xl flex items-center gap-2"><span class="text-accent bg-white bg-opacity-10 p-2 rounded-lg">📚</span> Yangi Dars va Uyga Vazifa Qo'shish</h3>
                    <form id="addLessonForm" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="form-group mb-0 md:col-span-2">
                            <label class="form-label font-bold text-sm uppercase tracking-wider opacity-80 mb-2">Qaysi Guruhga Pablis Qilamiz?</label>
                            <select id="lessonCourse" class="form-input premium-input" required>
                                ${myCourses.map(c => `<option value="${c.id}">${c.title}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group mb-0">
                            <label class="form-label font-bold text-sm">Dars Mavzusi</label>
                            <input type="text" id="lessonTitle" class="form-input premium-input" placeholder="Masalan: 5-Dars. React Hooks" required>
                        </div>
                        <div class="form-group mb-0">
                            <label class="form-label font-bold text-sm">Video Havola (URL)</label>
                            <input type="url" id="lessonVideo" class="form-input premium-input" placeholder="https://youtube.com/..." required>
                        </div>
                        <div class="form-group mb-0 md:col-span-2">
                            <label class="form-label font-bold text-sm">Uyga Vazifa Sharti</label>
                            <textarea id="lessonTaskDesc" class="form-input premium-input" placeholder="Amaliy mashg'ulot shartlarini batafsil yozing..." rows="3" required></textarea>
                        </div>
                        <div class="form-group mb-0 md:col-span-2">
                            <label class="form-label font-bold text-sm mb-2 d-block">Qo'shimcha Fayl (Ixtiyoriy)</label>
                            <div class="p-4 rounded-xl" style="background: rgba(0,0,0,0.2); border: 1px dashed rgba(255,255,255,0.2);">
                                <input type="file" id="lessonFile" class="text-sm w-full opacity-80" accept=".pdf,.zip,.docx,.rar,.png,.jpg">
                            </div>
                        </div>
                        <div class="md:col-span-2 mt-4 border-t border-color pt-6">
                            <button type="submit" class="btn btn-accent w-full py-4 text-lg uppercase tracking-wider shadow-lg">Darsni Saqlash va O'quvchilarga Yuborish 🚀</button>
                        </div>
                    </form>
                </div>
            </div>
            ` : ''}

            <!-- Submissions to Review -->
            <div class="card premium-card">
                <div class="card-body p-0">
                    <div class="p-6 border-b border-color flex items-center justify-between">
                        <h3 class="m-0 text-xl font-bold">Tekshirilishi kerak bo'lgan vazifalar</h3>
                    </div>
                    <div class="table-container premium-table-wrapper" id="submissionsWrapper">
                        <!-- Loaded dynamically -->
                    </div>
                </div>
            </div>
        </div>
    `;

    const contentDiv = document.createElement('div');
    contentDiv.style.flex = "1";
    contentDiv.innerHTML = contentHTML;
    container.appendChild(contentDiv);

    // Event Listeners
    const addLessonForm = container.querySelector('#addLessonForm');
    if(addLessonForm) {
        addLessonForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = e.target.querySelector('button[type="submit"]');
            btn.disabled = true;
            btn.innerHTML = "Yuklanmoqda...";

            try {
                const cId = container.querySelector('#lessonCourse').value;
                const title = container.querySelector('#lessonTitle').value;
                const url = container.querySelector('#lessonVideo').value;
                const desc = container.querySelector('#lessonTaskDesc').value;
                const fileInput = container.querySelector('#lessonFile');
                let fileName = null;
                if(fileInput.files.length > 0) {
                    fileName = fileInput.files[0].name; // Mocking file name presence
                }

                // Add Video
                await addVideo({
                    courseId: cId,
                    title: title,
                    url: url
                });
                // Add Task associated with the lesson
                await addTask({
                    courseId: cId,
                    description: desc + (fileName ? `\n(Biriktirilgan fayl: ${fileName})` : '')
                });

                alert("Dars va Vazifalar muvaffaqiyatli saqlandi va o'quvchilarga yuborildi!");
                addLessonForm.reset();
            } catch(e) {
                alert("Xatolik: " + e.message);
            } finally {
                btn.disabled = false;
                btn.innerHTML = "Darsni Saqlash va O'quvchilarga Yuborish 🚀";
            }
        });
    }

    // Submissions Loading
    const loadSubmissions = async () => {
        const subs = await getSubmissions();
        const pending = subs.filter(s => s.status === 'pending');
        const wrapper = container.querySelector('#submissionsWrapper');
        if(pending.length === 0) {
            wrapper.innerHTML = `<p class="p-8 text-center text-muted opacity-60 text-lg">Xotirjam bo'lishingiz mumkin, tekshiriladigan hamma narsa tekshirilgan. ✅</p>`;
            return;
        }

        wrapper.innerHTML = `
            <table class="premium-table w-full">
                <thead><tr><th class="py-4 px-6 text-left opacity-60">O'quvchi Email</th><th class="py-4 px-6 text-left opacity-60">Javob Havolasi</th><th class="py-4 px-6 text-right opacity-60">Harakatlar</th></tr></thead>
                <tbody>
                    ${pending.map(s => `
                        <tr class="hover-bg-light border-b border-color">
                            <td class="py-4 px-6 font-mono">${s.studentEmail}</td>
                            <td class="py-4 px-6"><a href="${s.fileUrl}" class="text-accent underline text-sm" target="_blank">Faylni/Manbani ko'rish</a></td>
                            <td class="py-4 px-6 text-right">
                                <div class="flex justify-end gap-3">
                                    <button class="btn btn-outline btn-grade text-green-400 border-green-500 hover:bg-green-500 hover:text-white" data-id="${s.id}" data-action="Bajarildi">Qabul qilish</button>
                                    <button class="btn btn-outline btn-grade text-red-500 border-red-500 hover:bg-red-600 hover:text-white" data-id="${s.id}" data-action="Xato">Xato / Qaytarish</button>
                                </div>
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
