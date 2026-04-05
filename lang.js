const translations = {
    uz: {
        dashboard: "Dashboard",
        users: "Foydalanuvchilar",
        people: "Odamlar (Ro'yxat)",
        courses: "Kurslar / Biriktirish",
        leads: "Yangi Arizalar",
        settings: "Sozlamalar ⚙️",
        logout: "Tizimdan Chiqish",
        settings_title: "Tizim Sozlamalari",
        general_settings: "Umumiy Sozlamalar",
        theme: "Tizim Mavzusi (Theme)",
        language: "Tizim Tili (Language)",
        save: "Saqlash va O'zgarishlarni Qo'llash ✅",
        dark: "Tungi (Dark) 🌙",
        light: "Kunduzgi (Light) ☀️",
        success: "Muvaffaqiyatli Saqlandi! 🎉"
    },
    en: {
        dashboard: "Dashboard",
        users: "Add User",
        people: "All People",
        courses: "Courses / Assign",
        leads: "New Leads",
        settings: "Settings ⚙️",
        logout: "Log Out",
        settings_title: "System Settings",
        general_settings: "General Settings",
        theme: "System Theme",
        language: "System Language",
        save: "Save and Apply Changes ✅",
        dark: "Dark Mode 🌙",
        light: "Light Mode ☀️",
        success: "Successfully Saved! 🎉"
    },
    ru: {
        dashboard: "Панель",
        users: "Добавить пользователя",
        people: "Все люди",
        courses: "Курсы / Назначение",
        leads: "Новые заявки",
        settings: "Настройки ⚙️",
        logout: "Выйти",
        settings_title: "Системные настройки",
        general_settings: "Общие настройки",
        theme: "Тема системы",
        language: "Язык системы",
        save: "Сохранить и Применить ✅",
        dark: "Темная тема 🌙",
        light: "Светлая тема ☀️",
        success: "Успешно сохранено! 🎉"
    }
};

export const t = (key) => {
    const lang = localStorage.getItem('lang') || 'uz';
    return translations[lang] && translations[lang][key] ? translations[lang][key] : key;
};
