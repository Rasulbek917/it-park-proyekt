export const renderCourseCard = (course, actionsHTML = '') => {
    return `
        <div class="card">
            <div class="card-img" style="background: linear-gradient(135deg, #1e293b, #0f172a); min-height: 120px;"></div>
            <div class="card-body">
                <h4 class="card-title">${course.title}</h4>
                <p class="card-text">${course.description}</p>
                ${actionsHTML}
            </div>
        </div>
    `;
};
