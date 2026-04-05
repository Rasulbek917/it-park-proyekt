import { renderSidebar } from '../components/sidebar.js';
import { getAllUsers } from '../auth.js';
import { addPayment, getPayments, addApplication } from '../db.js';

export const renderReception = async () => {
    const container = document.createElement('div');
    container.className = 'dashboard-layout fade-in';
    container.appendChild(renderSidebar());

    // Filter only students from all users
    const allUsers = await getAllUsers();
    const students = allUsers.filter(u => u.role === 'student');
    const payments = await getPayments();

    const contentHTML = `
        <div class="dashboard-content fade-in-up">
            <h2 class="mb-8 slide-right">Qabulxona (Reception) To'lovlar bo'limi</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 mb-8">
                <div class="card hover-scale"><div class="card-body"><h3>Jami O'quvchilar Soni</h3><p style="font-size: 2rem; font-weight: bold; color: var(--accent-color);">${students.length}</p></div></div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2" style="gap: 2rem; margin-bottom: 2rem;">
                <div class="card hover-scale">
                    <div class="card-body">
                        <h3 class="mb-4">O'quvchidan to'lov qabul qilish</h3>
                        <form id="paymentForm">
                            <div class="form-group">
                                <label class="form-label">O'quvchini tanlang</label>
                                <select id="studentSelect" class="form-input" required>
                                    ${students.length === 0 ? '<option value="">Talabalar topilmadi (Admin qo\'shmagan)</option>' : ''}
                                    ${students.map(s => `<option value="${s.email}">${s.name} (${s.email})</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">To'lov summasi (UZS)</label>
                                <input type="number" id="paymentAmount" class="form-input" placeholder="Masalan: 500000" required>
                            </div>
                            <button type="submit" class="btn btn-primary">To'lovni Tasdiqlash</button>
                        </form>
                    </div>
                </div>

                <div class="card hover-scale">
                    <div class="card-body">
                        <h3 class="mb-4">Yangi Ariza Yuborish</h3>
                        <form id="leadForm">
                            <div class="form-group">
                                <label class="form-label">Ism Familiya</label>
                                <input type="text" id="leadName" class="form-input" required placeholder="To'liq ismini kiriting">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Telefon Raqami</label>
                                <input type="text" id="leadPhone" class="form-input" required placeholder="+998 90 123 45 67">
                            </div>
                            <button type="submit" class="btn btn-outline" style="border-color:var(--accent-color); color:var(--accent-color);">Arizani Yuborish</button>
                        </form>
                    </div>
                </div>
            </div>

            <h3 class="mb-4">So'nggi qabul qilingan to'lovlar</h3>
            <div class="table-container fade-in-up" style="animation-delay: 0.2s;">
                <table style="width: 100%;">
                    <thead>
                        <tr>
                            <th>O'quvchi Logini</th>
                            <th>Summa</th>
                            <th>Status/Sana</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${payments.map(p => `
                            <tr>
                                <td>${p.studentEmail}</td>
                                <td style="font-weight: 600; color: var(--accent-color);">${p.amount} UZS</td>
                                <td><span style="background:var(--bg-main); padding: 0.2rem 0.6rem; border-radius: 0.5rem;">${new Date(p.date).toLocaleDateString()}</span></td>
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

    // Form Event Listener
    container.querySelector('#paymentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const sEmail = container.querySelector('#studentSelect').value;
        const amount = container.querySelector('#paymentAmount').value;

        if(!sEmail) return alert("Talaba tanlanmagan!");

        await addPayment(sEmail, amount);
        alert("To'lov muvaffaqiyatli saqlandi!");
        window.dispatchEvent(new HashChangeEvent("hashchange"));
    });

    container.querySelector('#leadForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const leadName = container.querySelector('#leadName').value;
        const leadPhone = container.querySelector('#leadPhone').value;

        if(!leadName || !leadPhone) return alert("Barcha maydonlarni to'ldiring!");

        await addApplication({ name: leadName, phone: leadPhone });
        alert("Ariza muvaffaqiyatli yuborildi!");
        window.dispatchEvent(new HashChangeEvent("hashchange"));
    });

    return container;
};
