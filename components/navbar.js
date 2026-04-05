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
    }, 100);

    return `
        <nav class="navbar fade-in">
            <div class="container">
                <div class="nav-brand flex items-center gap-2">
                    <span class="bg-white text-black px-2 py-0.5 rounded-md text-sm font-black">IT Park</span>
                </div>
                <div class="nav-links">
                    <a href="#home" class="btn btn-outline" style="border:none;">Kurslar</a>
                    <a href="#home" class="btn btn-outline" style="border:none;">Mutaxassislar</a>
                    <a href="#home" class="btn btn-outline" style="border:none;">Tillar</a>
                    <a href="#home" class="btn btn-outline" style="border:none;">Biz haqimizda</a>
                    <select class="form-input language-selector" style="width:auto; padding: 0.3rem 2rem 0.3rem 1rem; border: none; background-color: rgba(255,255,255,0.05); color: #fff;">
                        <option value="uz">UZ</option>
                        <option value="ru">RU</option>
                        <option value="en">EN</option>
                    </select>
                    <a href="#login" class="btn btn-primary" style="margin-left: 1rem;">Login</a>
                    <button id="themeToggle" class="theme-toggle-btn" style="margin-left: 0.5rem;">${themeIcon}</button>
                </div>
            </div>
        </nav>
    `;
};
