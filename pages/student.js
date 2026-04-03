import { renderSidebar } from '../components/sidebar.js';
import { getVideos, getExamScores, getTasks, submitTask, getSubmissions, getPayments } from '../db.js';
import { currentUser } from '../auth.js';

export const renderStudent = async () => {
    const container = document.createElement('div');
    container.className = 'dashboard-layout fade-in';
    container.appendChild(renderSidebar());

    // Analytics Calculation for Student
    const dbExams = await getExamScores();
    const myExams = dbExams.filter(e => e.studentEmail === currentUser.email);
    // Determine if locked
    // Finding last exam score
    let isLocked = false;
    let lastScore = "Hali Topshirilmagan";
    if(myExams.length > 0) {
        lastScore = myExams[myExams.length - 1].score;
        if(lastScore < 60) isLocked = true;
    }

    // Rank calculation (Leaderboard logic)
    const allScores = {};
    dbExams.forEach(e => {
        if(!allScores[e.studentEmail]) allScores[e.studentEmail] = [];
        allScores[e.studentEmail].push(e.score);
    });
    
    const averageScores = Object.keys(allScores).map(email => {
        const avg = allScores[email].reduce((a,b)=>a+b,0) / allScores[email].length;
        return { email, avg };
    }).sort((a,b) => b.avg - a.avg);

    const myRankIdx = averageScores.findIndex(a => a.email === currentUser.email);
    const myRank = myRankIdx === -1 ? 'N/A' : (myRankIdx + 1);

    const videos = await getVideos('c1'); // Assuming default course c1

    const contentHTML = `
        <div class="dashboard-content fade-in-up">
            <h2 class="mb-8 slide-right">Talaba Paneli: ${currentUser.name || currentUser.email}</h2>

            <div class="grid grid-cols-1 md:grid-cols-3 mb-8">
                <div class="card hover-scale"><div class="card-body"><h3>Sinfigi Reytingi</h3><p style="font-size: 2rem; font-weight: bold; color: var(--accent-color);">${myRank}</p></div></div>
                <div class="card hover-scale"><div class="card-body"><h3>Oxirgi Imtihon</h3><p style="font-size: 2rem; font-weight: bold; color: ${isLocked?'red':'var(--accent-color)'};">${lastScore}</p></div></div>
                <div class="card hover-scale"><div class="card-body"><h3>Tizim Holati</h3><p style="font-size: 1.5rem; font-weight: bold; color: ${isLocked?'red':'#10b981'}; mt-2">${isLocked ? '🔒 Qulflangan (<60 ball)' : '✅ Aktiv'}</p></div></div>
            </div>

            <h3 class="mb-4">O'quv Videolari</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mb-8">
                ${videos.length === 0 ? '<p>Hali videolar yuklanmagan.</p>' : ''}
                ${videos.map((v, i) => `
                    <div class="card hover-scale ${isLocked ? 'locked-video' : ''}" style="animation-delay: ${0.1 * i}s;">
                        <div class="card-img" style="background: ${isLocked ? '#333' : 'linear-gradient(135deg, rgba(16,185,129,0.2), transparent)'}; height: 120px; display:flex; align-items:center; justify-content:center;">
                            ${isLocked ? '<span style="font-size: 2rem;">🔒</span>' : '▶️'}
                        </div>
                        <div class="card-body">
                            <h4 class="card-title">${v.title}</h4>
                            ${isLocked ? '<p style="color:red; font-size:0.8rem;">Imtihondan yiqilganingiz uchun ochilmaydi.</p>' : `<a href="${v.url}" target="_blank" class="btn btn-outline mt-2" style="width:100%;">Ko'rish</a>`}
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <h3 class="mb-4">Uy Vazifalari</h3>
            <div class="table-container" id="studentTasks"></div>
        </div>
    `;

    const contentDiv = document.createElement('div');
    contentDiv.style.flex = "1";
    contentDiv.innerHTML = contentHTML;
    container.appendChild(contentDiv);

    // Render Tasks logic
    const renderTasks = async () => {
        const tasks = await getTasks('c1');
        const subs = await getSubmissions();
        const wrapper = container.querySelector('#studentTasks');

        wrapper.innerHTML = `
            <table>
                <thead><tr><th>Vazifa Sharti</th><th>Sizning Javobingiz (Holati)</th><th>Yuklash</th></tr></thead>
                <tbody>
                    ${tasks.map(t => {
                        const mySub = subs.find(s => s.taskId === t.id && s.studentEmail === currentUser.email);
                        let subStatus = "Topshirilmadi"; let color = "red";
                        if(mySub) {
                            subStatus = mySub.status;
                            if(subStatus==='pending') color = "orange";
                            if(subStatus==='Bajarildi') color = "#10b981";
                            if(subStatus==='Xato') color = "red";
                        }
                        
                        return `
                        <tr>
                            <td>${t.description}</td>
                            <td style="color:${color}; font-weight:600;">${mySub ? subStatus : 'Topshirilmadi'}</td>
                            <td>
                                ${!mySub || subStatus==='Xato' ? `
                                    <form class="submit-task-form flex gap-4" data-id="${t.id}">
                                        <input type="text" class="form-input" style="padding:0.2rem;" placeholder="Javob URL..." required>
                                        <button class="btn btn-primary" type="submit">Yuborish</button>
                                    </form>
                                ` : 'Qabul qilingan'}
                            </td>
                        </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;

        wrapper.querySelectorAll('.submit-task-form').forEach(f => {
            f.addEventListener('submit', async (e) => {
                e.preventDefault();
                await submitTask({
                    taskId: e.target.getAttribute('data-id'),
                    studentEmail: currentUser.email,
                    fileUrl: e.target.querySelector('input').value
                });
                alert('Javob yuborildi!');
                renderTasks();
            });
        });
    };
    
    await renderTasks();
    return container;
};

// Reuse previous sub-routes but fetch from DB for accurate payments
export const renderStudentPayments = async () => {
    const container = document.createElement('div');
    container.className = 'dashboard-layout fade-in';
    container.appendChild(renderSidebar());

    const payments = await getPayments();
    const myPayments = payments.filter(p => p.studentEmail === currentUser.email);

    const contentHTML = `
        <div class="dashboard-content fade-in-up">
            <h2 class="mb-8 slide-right">To'lovlar Tarixi</h2>
            <div class="card hover-scale">
                <div class="card-body">
                    <div class="table-container fade-in-up">
                        <table>
                            <thead>
                                <tr>
                                    <th>Sana</th>
                                    <th>Summa</th>
                                    <th>Status (Reception Orqali)</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${myPayments.map(p => `
                                <tr>
                                    <td>${new Date(p.date).toLocaleDateString()}</td>
                                    <td>${p.amount} UZS</td>
                                    <td style="color: #10b981; font-weight: 500;">O'tgan</td>
                                </tr>
                                `).join('')}
                                ${myPayments.length === 0 ? '<tr><td colspan="3">Hech qanday to\'lov yo\'q</td></tr>' : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;
    const contentDiv = document.createElement('div');
    contentDiv.style.flex = "1";
    contentDiv.innerHTML = contentHTML;
    container.appendChild(contentDiv);
    return container;
};

export const renderStudentGrades = async () => {
    // Basic wrapper pointing back to myRank stats if needed, or simply empty grades list
    return renderStudent(); 
};
