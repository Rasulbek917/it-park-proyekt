import { renderNavbar } from '../components/navbar.js';
import { loginUser } from '../auth.js';
import { navigate } from '../router.js';

export const renderLogin = () => {
    const container = document.createElement('div');
    container.innerHTML = renderNavbar();

    const formHTML = `
        <div class="page-section fade-in" style="min-height: calc(100vh - 70px); display: flex; align-items: center; justify-content: center; background-color: var(--bg-main);">
            <div class="card hover-scale" style="padding: 2rem; width: 100%; max-width: 400px;">
                <h2 style="margin-bottom: 1.5rem; text-align: center;">Tizimga Kirish</h2>
                <div id="loginError" style="color: red; font-size: 0.875rem; margin-bottom: 1rem; display: none;"></div>
                <form id="loginForm">
                    <div class="form-group">
                        <label class="form-label">Login</label>
                        <input type="text" id="email" class="form-input" required placeholder="Masalan: admin yoki ali99">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Parol</label>
                        <input type="password" id="password" class="form-input" required placeholder="Parolni kiriting">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Kirish</button>
                </form>
                <div style="margin-top: 1.5rem; text-align: center; font-size: 0.875rem;">
                    Hali ro'yxatdan o'tmaganmisiz? <br>
                    <a href="#register" style="color: var(--accent-color); font-weight: bold; text-decoration: none;">Kursga Ariza Qoldirish</a>
                </div>
            </div>
        </div>
    `;

    // Append HTML
    const content = document.createElement('div');
    content.innerHTML = formHTML;
    container.appendChild(content);

    // Add event listener
    const form = container.querySelector('#loginForm');
    const errorDiv = container.querySelector('#loginError');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorDiv.style.display = 'none';
        
        const email = container.querySelector('#email').value;
        const password = container.querySelector('#password').value;

        try {
            await loginUser(email, password);
            navigate('#home'); // Router will redirect to correct dashboard via requireAnon and auth listener
        } catch (error) {
            errorDiv.textContent = error.message || 'Login failed';
            errorDiv.style.display = 'block';
        }
    });

    return container;
};
