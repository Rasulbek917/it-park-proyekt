export const renderModal = (title, contentHTML) => {
    const modalOverlay = document.createElement('div');
    modalOverlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.7); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center; z-index: 9999;
        opacity: 0; transition: opacity 0.3s ease;
    `;

    // Trigger fade in
    setTimeout(() => { modalOverlay.style.opacity = '1'; }, 10);

    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: var(--bg-card, #111827); padding: 2.5rem; border-radius: 1rem; width: 90%; max-width: 500px;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); border: 1px solid rgba(255,255,255,0.1);
        transform: translateY(20px) scale(0.95); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        color: var(--text-main, #fff);
    `;

    setTimeout(() => { modalContent.style.transform = 'translateY(0) scale(1)'; }, 10);

    modalContent.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 1rem;">
            <h3 style="margin: 0; font-size: 1.5rem; font-weight: bold; background: linear-gradient(to right, #60a5fa, #a855f7); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${title}</h3>
            <button id="closeModalBtn" style="background: rgba(255,255,255,0.05); color: var(--text-main, #fff); border: none; font-size: 1.5rem; width: 2.5rem; height: 2.5rem; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: 0.3s;">
                &times;
            </button>
        </div>
        <div style="font-size: 0.95rem; line-height: 1.6;">
            ${contentHTML}
        </div>
    `;

    modalOverlay.appendChild(modalContent);

    // Close logic
    const closeBtn = modalOverlay.querySelector('#closeModalBtn');
    closeBtn.onmouseover = () => { closeBtn.style.background = 'rgba(239, 68, 68, 0.8)'; closeBtn.style.transform = 'rotate(90deg)'; };
    closeBtn.onmouseout = () => { closeBtn.style.background = 'rgba(255,255,255,0.05)'; closeBtn.style.transform = 'rotate(0deg)'; };

    closeBtn.addEventListener('click', () => {
        modalOverlay.style.opacity = '0';
        modalContent.style.transform = 'translateY(20px) scale(0.95)';
        setTimeout(() => {
            if (document.body.contains(modalOverlay)) {
                document.body.removeChild(modalOverlay);
            }
        }, 300);
    });
    return modalOverlay;
};
