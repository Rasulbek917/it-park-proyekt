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
        success: "Muvaffaqiyatli Saqlandi! 🎉",
        nav_courses: "Kurslar",
        nav_teachers: "Mutaxassislar",
        nav_langs: "Tillar",
        nav_about: "Biz haqimizda",
        nav_login: "Tizimga Kirish"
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
        success: "Successfully Saved! 🎉",
        nav_courses: "Courses",
        nav_teachers: "Mentors",
        nav_langs: "Languages",
        nav_about: "About Us",
        nav_login: "Login"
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
        success: "Успешно сохранено! 🎉",
        nav_courses: "Курсы",
        nav_teachers: "Менторы",
        nav_langs: "Языки",
        nav_about: "О нас",
        nav_login: "Войти"
    }
};

export const t = (key) => {
    const lang = localStorage.getItem('lang') || 'uz';
    return translations[lang] && translations[lang][key] ? translations[lang][key] : key;
};
