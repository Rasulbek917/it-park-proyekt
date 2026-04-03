import { renderNavbar } from '../components/navbar.js';
import { addApplication } from '../db.js';
import { navigate } from '../router.js';

export const renderRegister = () => {
    const container = document.createElement('div');
    container.innerHTML = renderNavbar();

    const formHTML = `
        <div class="page-section fade-in" style="min-height: calc(100vh - 70px); display: flex; align-items: center; justify-content: center; background-color: var(--bg-main);">
            <div class="card hover-scale" style="width: 100%; max-width: 400px; padding: 2rem;">
                <h2 style="margin-bottom: 0.5rem; text-align: center;">Ariza Qoldirish</h2>
                <p class="text-muted text-center" style="margin-bottom: 1.5rem;">Ma'lumotlaringizni qoldiring, adminlarimiz tez orada aloqaga chiqishadi.</p>
                <div id="registerSuccess" style="color: var(--accent-color); font-weight:bold; font-size: 0.875rem; margin-bottom: 1rem; display: none; text-align:center;"></div>
                <form id="applicationForm">
                    <div class="form-group">
                        <label class="form-label">Ism Familiya</label>
                        <input type="text" id="appName" class="form-input" required placeholder="Masalan: Alisher Xoliqov">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Telefon Raqami</label>
                        <input type="tel" id="appPhone" class="form-input" required placeholder="+998 90 123 45 67">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Arizani Yuborish</button>
                </form>
                <div style="margin-top: 1.5rem; text-align: center; font-size: 0.875rem;">
                    Allaqaqachon oquvchimisiz? <a href="#login" style="color: var(--accent-color); font-weight:600;">Tizimga Kiriish</a>
                </div>
            </div>
        </div>
    `;

    const content = document.createElement('div');
    content.innerHTML = formHTML;
    container.appendChild(content);

    const form = container.querySelector('#applicationForm');
    const successDiv = container.querySelector('#registerSuccess');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = container.querySelector('#appName').value;
        const phone = container.querySelector('#appPhone').value;

        await addApplication({ name, phone });
        
        successDiv.textContent = "Arizangiz muvaffaqiyatli qabul qilindi!";
        successDiv.style.display = 'block';
        form.reset();
    });

    return container;
};
