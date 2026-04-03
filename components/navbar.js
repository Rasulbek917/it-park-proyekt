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
                <div class="nav-brand">Najot Ta'lim</div>
                <div class="nav-links">
                    <a href="#home" class="btn btn-outline" style="border:none;">Asosiy</a>
                    <a href="#login" class="btn btn-outline" style="border:none;">Tizimga Kirish</a>
                    <a href="#register" class="btn btn-primary" style="margin-right: 0.5rem;">Ro'yxatdan o'tish</a>
                    <button id="themeToggle" class="theme-toggle-btn">${themeIcon}</button>
                </div>
            </div>
        </nav>
    `;
};
