export const renderModal = (title, contentHTML) => {
    const modalOverlay = document.createElement('div');
    modalOverlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 100;
    `;

    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white; padding: 2rem; border-radius: 0.5rem; width: 90%; max-width: 500px;
    `;

    modalContent.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h3>${title}</h3>
            <button id="closeModalBtn" style="background: none; border: none; font-size: 1.5rem; cursor: pointer;">&times;</button>
        </div>
        <div>
            ${contentHTML}
        </div>
    `;

    modalOverlay.appendChild(modalContent);

    modalOverlay.querySelector('#closeModalBtn').addEventListener('click', () => {
        document.body.removeChild(modalOverlay);
    });

    return modalOverlay;
};
