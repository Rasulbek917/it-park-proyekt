import { renderNavbar } from '../components/navbar.js';

export const renderHome = async () => {
    const container = document.createElement('div');
    container.innerHTML = renderNavbar();

    // Hero Section (IT Park)
    const heroHTML = `
        <section class="hero fade-in" style="background: none; border: none; padding-top: 6rem;">
            <div class="container" style="display: flex; flex-direction: column; align-items: center; text-align: center;">
                <div style="display:inline-block; padding: 0.3rem 1rem; background: rgba(16,185,129,0.1); color: var(--accent-color); border-radius: 2rem; font-weight:700; margin-bottom: 1rem; border: 1px solid var(--accent-color);">
                    IT PARK UZBEKISTAN
                </div>
                <h1 style="color: var(--text-main); font-size: 3.5rem; letter-spacing:-0.05em; max-width: 800px; margin: 0 auto 1.5rem;">Zamonaviy IT Kasblar va Texnologiyalar Makani</h1>
                <p style="font-size: 1.2rem; max-width: 600px; margin: 0 auto 2.5rem; color: var(--text-muted);">IT Park bilan O'zbekistonning kelajagini quring. Frontend, Backend, Robototexnika va Sun'iy Zakovotni eng kuchli mentorlardan o'rganing.</p>
                <a href="#register" class="btn btn-primary shadow-hover" style="font-size: 1.125rem; padding: 0.8rem 2rem; border-radius: 2rem;">Markazga a'zo bo'lish</a>
            </div>
        </section>
    `;

    // Static Courses List based on prompt
    const coursesData = [
        { title: 'Frontend Development', price: '500,000 UZS/oy', desc: 'Zamonaviy veb interfeyslarni React va Vue orqali yaratish.' },
        { title: 'Backend Development', price: '500,000 UZS/oy', desc: 'NodeJS, Python va Ma\'lumotlar bazasi arxitekturasi.' },
        { title: 'English', price: '300,000 UZS/oy', desc: 'IT mutaxassislari uchun maxsus ingliz tili darslari.' },
        { title: 'Kompyuter Savodxonligi', price: '300,000 UZS/oy', desc: 'Kompyuterdan foydalanish, MS Office va boshlang\'ich ko\'nikmalar.' },
        { title: 'Robototexnika', price: '400,000 UZS/oy', desc: 'Arduino va Raspberry Pi yordamida robotlar yasash.' },
        { title: 'Mobil Grafika', price: '300,000 UZS/oy', desc: 'Mobil telefon orqali professional dizayn va montaj.' }
    ];

    const coursesHTML = `
        <section id="courses-section" class="page-section">
            <div class="container">
                <h2 style="text-align: center; margin-bottom: 3rem;" class="fade-in-up">Bizning Kurslar</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                    ${coursesData.map((course, i) => `
                        <div class="card hover-scale fade-in-up" style="animation-delay: ${0.1 * i}s;">
                            <div class="card-img" style="background: linear-gradient(135deg, rgba(16,185,129,0.2), transparent); height: 120px;"></div>
                            <div class="card-body">
                                <h3 class="card-title">${course.title}</h3>
                                <p class="card-text">${course.desc}</p>
                                <div style="font-weight: 700; color: var(--accent-color); font-size: 1.1rem;">
                                    ${course.price}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </section>
    `;

    // Teachers Section
    const teachersHTML = `
        <section id="teachers-section" class="page-section" style="background: rgba(0,0,0,0.02);">
            <div class="container">
                <h2 style="text-align: center; margin-bottom: 3rem;" class="fade-in-up">Tajribali O'qituvchilar</h2>
                <div class="grid grid-cols-1 md:grid-cols-4">
                    ${[1,2,3,4].map((i) => `
                        <div class="card hover-scale fade-in-up" style="text-align: center; padding-top: 1.5rem; animation-delay: ${0.1 * i}s;">
                            <div style="width: 80px; height: 80px; border-radius: 50%; background: var(--border-color); margin: 0 auto 1rem;"></div>
                            <div class="card-body" style="padding-top: 0;">
                                <h4 style="margin-bottom: 0.2rem;">Senior Mentor ${i}</h4>
                                <p class="text-muted" style="font-size: 0.8rem;">Yillar tajribasi: 5+ yil</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </section>
    `;

    // Footer
    const footerHTML = `
        <footer id="footer-section" style="background-color: var(--bg-card); border-top: 1px solid var(--border-color); padding: 3rem 0; margin-top: auto;">
            <div class="container flex justify-between items-center" style="gap:2rem; flex-wrap:wrap;">
                <div>
                    <h2 style="color: var(--accent-color); margin-bottom: 1rem;">IT PARK</h2>
                    <p class="text-muted">Innovatsiyalar va texnologiyalar markazi</p>
                </div>
                <div>
                    <h4 style="margin-bottom: 0.5rem;">Bog'lanish</h4>
                    <p class="text-muted" style="margin-bottom: 0.2rem;">📞 +998 71 209 99 99</p>
                    <p class="text-muted">📍 Toshkent sh, Mirzo Ulug'bek tumani, Tepamasjid ko'chasi 4-uy</p>
                </div>
            </div>
        </footer>
    `;

    container.innerHTML += heroHTML + coursesHTML + teachersHTML + footerHTML;
    return container;
};
