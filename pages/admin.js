import { renderSidebar } from '../components/sidebar.js';
import { renderModal } from '../components/modal.js';
import { getAllUsers, createSystemAccount } from '../auth.js';
import { getApplications, deleteApplication } from '../db.js';

export const renderAdmin = async () => {
    const container = document.createElement('div');
    container.className = 'dashboard-layout fade-in';
    container.appendChild(renderSidebar());

    const users = getAllUsers();
    const leads = await getApplications();

    const contentHTML = `
        <div class="dashboard-content fade-in-up">
            <h2 class="mb-4 slide-right">Tizim Boshqaruvi (Admin)</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 mb-8">
                <div class="card hover-scale"><div class="card-body"><h3>Barcha Xodim va O'quvchilar</h3><p style="font-size: 2rem; font-weight: bold; color: var(--accent-color);">${users.length}</p></div></div>
                <div class="card hover-scale"><div class="card-body"><h3>Kutilayotgan Arizalar</h3><p style="font-size: 2rem; font-weight: bold; color: orange;">${leads.length}</p></div></div>
            </div>

            <!-- Leads Section -->
            <div class="card mb-8">
                <div class="card-body">
                    <h3 class="mb-4" style="color:orange;">Yangi Arizalar (Yodingizdami? O'quvchiga Telefon qiling!)</h3>
                    <div class="table-container">
                        <table style="width: 100%;">
                            <thead>
                                <tr>
                                    <th>Ism Familiya</th>
                                    <th>Telefon Nomeri</th>
                                    <th>Sana</th>
                                    <th>Harakatlar</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${leads.length === 0 ? '<tr><td colspan="4">Yangi arizalar mavjud emas.</td></tr>' : ''}
                                ${leads.map(l => `
                                    <tr>
                                        <td><strong>${l.name}</strong></td>
                                        <td>${l.phone}</td>
                                        <td>${new Date(l.date).toLocaleString()}</td>
                                        <td>
                                            <button class="btn btn-primary accept-lead-btn" data-id="${l.id}" data-name="${l.name}">Hisobochish (O'quvchi)</button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Normal Users Section -->
            <div class="card mb-8">
                <div class="card-body">
                    <h3 class="mb-4">To'g'ridan to'g'ri Yangi Foydalanuvchi Qo'shish</h3>
                    <div id="adminError" style="color: red; margin-bottom: 1rem; display:none;"></div>
                    <div id="adminSuccess" style="color: var(--accent-color); margin-bottom: 1rem; display:none;"></div>
                    <form id="createUserForm" style="max-width: 500px;">
                        <input type="text" id="newUserName" class="form-input mb-4" placeholder="To'liq ism" required>
                        <input type="text" id="newUserLogin" class="form-input mb-4" placeholder="Login (Email)" required>
                        <input type="password" id="newUserPwd" class="form-input mb-4" placeholder="Parol" required>
                        <select id="newUserRole" class="form-input mb-4">
                            <option value="student">O'quvchi (Student)</option>
                            <option value="teacher">O'qituvchi (Teacher)</option>
                            <option value="reception">Qabulxona (Receptionist)</option>
                            <option value="admin">Admin</option>
                        </select>
                        <button type="submit" class="btn btn-outline" style="border-color:var(--accent-color); color:var(--accent-color);">Foydalanuvchi Yaratish</button>
                    </form>
                </div>
            </div>

            <div class="table-container mb-8">
                <table style="width: 100%;">
                    <thead><tr><th>Ism & Tug'ilgan kun (Log)</th><th>Login</th><th>Rol</th></tr></thead>
                    <tbody>
                        ${users.map(u => `
                            <tr>
                                <td>${u.name || 'Noma\'lum'} ${u.dob ? `<br><small class="text-muted">DoB: ${u.dob}</small>` : ''}</td>
                                <td>${u.email}</td>
                                <td><span style="background:var(--bg-main); padding: 0.2rem 0.6rem; border-radius: 0.5rem; text-transform: uppercase; font-size: 0.75rem;">${u.role}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    const contentDiv = document.createElement('div');
    contentDiv.style.flex = "1";
    contentDiv.innerHTML = contentHTML;
    container.appendChild(contentDiv);

    // Accept Lead Logic
    container.querySelectorAll('.accept-lead-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const leadId = e.target.getAttribute('data-id');
            const leadName = e.target.getAttribute('data-name');
            
            // Generate Modal
            const modalHTML = `
                <form id="leadAcceptForm">
                    <p class="text-muted mb-4"><strong>${leadName}</strong> uchun rasmiy hisob ma'lumotlarini to'ldiring:</p>
                    <input type="date" id="leadDob" class="form-input mb-4" required placeholder="Tug'ilgan kuni">
                    <input type="text" id="leadLogin" class="form-input mb-4" required placeholder="Guruh Login yarating (Masalan: ali99)">
                    <input type="password" id="leadPass" class="form-input mb-4" required placeholder="Parol">
                    <button type="submit" class="btn btn-primary w-100">Tasdiqlash va Qo'shish</button>
                </form>
            `;
            const modalNode = renderModal('Arizani Qabul Qilish', modalHTML);
            document.body.appendChild(modalNode);
            
            modalNode.querySelector('#leadAcceptForm').addEventListener('submit', async (formEvent) => {
                formEvent.preventDefault();
                try {
                    // 1. Create account (extended standard mock object with DOB optionally handled or just saved onto the user)
                    const acc = await createSystemAccount(
                        modalNode.querySelector('#leadLogin').value,
                        modalNode.querySelector('#leadPass').value,
                        'student',
                        leadName
                    );
                    
                    // Sneak the DOB into the localStorage entry since auth.js mock isn't dynamically typed, 
                    // we'll just pull the data, modify it, and save it again for simplicity!
                    const dbUsers = JSON.parse(localStorage.getItem('mockUsersDB'));
                    const createdU = dbUsers.find(u => u.uid === acc.uid);
                    createdU.dob = modalNode.querySelector('#leadDob').value;
                    localStorage.setItem('mockUsersDB', JSON.stringify(dbUsers));

                    // 2. Delete the lead application
                    await deleteApplication(leadId);

                    document.body.removeChild(modalNode);
                    alert("Arizachi rasmiy o'quvchi bazasiga qo'shildi!");
                    window.dispatchEvent(new HashChangeEvent("hashchange"));
                } catch(error) {
                    alert(error.message);
                }
            });
        });
    });

    // Manual Creation listener
    const standardForm = container.querySelector('#createUserForm');
    standardForm.onsubmit = async (e) => {
        e.preventDefault();
        const errDiv = container.querySelector('#adminError');
        const sucDiv = container.querySelector('#adminSuccess');
        errDiv.style.display = 'none'; sucDiv.style.display = 'none';

        try {
            await createSystemAccount(
                container.querySelector('#newUserLogin').value,
                container.querySelector('#newUserPwd').value,
                container.querySelector('#newUserRole').value,
                container.querySelector('#newUserName').value
            );
            sucDiv.textContent = "Hisob muvaffaqiyatli yaratildi!";
            sucDiv.style.display = 'block';
            setTimeout(() => { window.dispatchEvent(new HashChangeEvent("hashchange")); }, 1000);
        } catch (error) {
            errDiv.textContent = error.message;
            errDiv.style.display = 'block';
        }
    };

    return container;
};
