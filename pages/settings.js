import { renderSidebar } from '../components/sidebar.js';
import { t } from '../lang.js';

export const renderSettings = async () => {
    const container = document.createElement('div');
    container.className = 'dashboard-layout fade-in';
    
    // Mount Sidebar
    container.appendChild(renderSidebar());

    const currentTheme = localStorage.getItem('theme') || 'dark';
    const currentLang = localStorage.getItem('lang') || 'uz';

    const contentHTML = `
        <div class="dashboard-content fade-in-up">
            <div class="flex justify-between items-center mb-8">
                <h2 class="slide-right text-gradient">${t('settings_title')}</h2>
            </div>
            
            <div class="card premium-card max-w-2xl mx-auto mt-10">
                <div class="card-body p-8">
                    <h3 class="mb-8 border-b pb-4 text-2xl font-bold flex items-center gap-3"><span class="text-accent bg-white bg-opacity-10 p-3 rounded-lg">⚙️</span> ${t('general_settings')}</h3>
                    
                    <div class="form-group mb-8">
                        <label class="form-label font-bold text-sm opacity-90 uppercase tracking-wider mb-3 block">${t('theme')}</label>
                        <select id="themeSelect" class="form-input premium-input text-lg py-3" style="cursor: pointer;">
                            <option value="dark" ${currentTheme === 'dark' ? 'selected' : ''}>${t('dark')}</option>
                            <option value="light" ${currentTheme === 'light' ? 'selected' : ''}>${t('light')}</option>
                        </select>
                    </div>

                    <div class="form-group mb-10">
                        <label class="form-label font-bold text-sm opacity-90 uppercase tracking-wider mb-3 block">${t('language')}</label>
                        <select id="langSelect" class="form-input premium-input text-lg py-3" style="cursor: pointer;">
                            <option value="uz" ${currentLang === 'uz' ? 'selected' : ''}>O'zbek 🇺🇿</option>
                            <option value="ru" ${currentLang === 'ru' ? 'selected' : ''}>Русский 🇷🇺</option>
                            <option value="en" ${currentLang === 'en' ? 'selected' : ''}>English 🇬🇧</option>
                        </select>
                    </div>

                    <button id="saveSettingsBtn" class="btn btn-accent w-full py-4 text-lg mt-4 font-bold uppercase tracking-wider shadow-lg transition-transform hover:scale-105" style="border-radius: 0.75rem;">${t('save')}</button>
                </div>
            </div>
        </div>
    `;

    const contentWrapper = document.createElement('div');
    contentWrapper.style.flex = '1';
    contentWrapper.innerHTML = contentHTML;

    // Logic
    const themeSelect = contentWrapper.querySelector('#themeSelect');
    const langSelect = contentWrapper.querySelector('#langSelect');
    const saveBtn = contentWrapper.querySelector('#saveSettingsBtn');
    
    saveBtn.addEventListener('click', () => {
        const newTheme = themeSelect.value;
        const newLang = langSelect.value;
        
        localStorage.setItem('theme', newTheme);
        localStorage.setItem('lang', newLang);
        
        // Setup theme instantly without reloading to show smooth transition
        document.documentElement.setAttribute('data-theme', newTheme);
        
        // Show success
        saveBtn.innerHTML = t('success');
        saveBtn.style.background = '#22c55e'; // green success
        
        setTimeout(() => {
            // Reload page to apply full translation strings
            window.location.reload();
        }, 1000);
    });

    container.appendChild(contentWrapper.firstElementChild);
    return container;
};
