import { t } from '../lang.js';

export const renderNavbar = () => {
    // Determine current theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    const themeIcon = savedTheme === 'dark' ? '☀️' : '🌙';

    setTimeout(() => {
        const toggleBtn = document.getElementById('themeToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
                toggleBtn.textContent = newTheme === 'dark' ? '☀️' : '🌙';
            });
        }

        const langSelect = document.getElementById('navbarLangSelect');
        if (langSelect) {
            langSelect.value = localStorage.getItem('lang') || 'uz';
            langSelect.addEventListener('change', (e) => {
                localStorage.setItem('lang', e.target.value);
                window.location.reload();
            });
        }
    }, 100);

    return `
        <nav class="navbar fade-in">
            <div class="container">
                <div class="nav-brand flex items-center gap-2">
                    <span class="bg-white text-black px-2 py-0.5 rounded-md text-sm font-black">IT Park</span>
                </div>
                <div class="nav-links">
                    <a href="#" onclick="event.preventDefault(); document.getElementById('courses-section')?.scrollIntoView({behavior: 'smooth'});" class="btn btn-outline" style="border:none;">${t('nav_courses')}</a>
                    <a href="#" onclick="event.preventDefault(); document.getElementById('teachers-section')?.scrollIntoView({behavior: 'smooth'});" class="btn btn-outline" style="border:none;">${t('nav_teachers')}</a>
                    <a href="#" onclick="event.preventDefault(); document.getElementById('footer-section')?.scrollIntoView({behavior: 'smooth'});" class="btn btn-outline" style="border:none;">${t('nav_about')}</a>
                    <select id="navbarLangSelect" class="form-input language-selector" style="width:auto; padding: 0.3rem 2rem 0.3rem 1rem; border: none; background-color: rgba(100,100,100,0.1); cursor: pointer;">
                        <option value="uz">UZ 🇺🇿</option>
                        <option value="ru">RU 🇷🇺</option>
                        <option value="en">EN 🇬🇧</option>
                    </select>
                    <a href="#login" class="btn btn-primary" style="margin-left: 1rem;">${t('nav_login')}</a>
                    <button id="themeToggle" class="theme-toggle-btn" style="margin-left: 0.5rem; transition: transform 0.3s;" onmouseover="this.style.transform='scale(1.2)'" onmouseout="this.style.transform='scale(1)'">${themeIcon}</button>
                </div>
            </div>
        </nav>
    `;
};
