// Basic Hash Router
const routes = {};

export const addRoute = (path, renderFunction, guard = null) => {
    routes[path] = { renderFunction, guard };
};

export const navigate = (path) => {
    window.location.hash = path;
};

export const initRouter = () => {
    const handleRouteChange = async () => {
        const path = window.location.hash || '#home';
        const route = routes[path];

        if (!route) {
            document.getElementById('app').innerHTML = '<h2>404 - Page Not Found</h2>';
            return;
        }

        // Check authentication guard if exists
        if (route.guard) {
            const redirectPath = await route.guard();
            if (redirectPath) {
                navigate(redirectPath);
                return;
            }
        }

        const appDiv = document.getElementById('app');
        appDiv.innerHTML = ''; // clear

        // Some pages might return an HTML string, others might return a DOM Node
        const content = await route.renderFunction();
        
        if (typeof content === 'string') {
            appDiv.innerHTML = content;
        } else if (content instanceof Node) {
            appDiv.appendChild(content);
        }
    };

    window.addEventListener('hashchange', handleRouteChange);
    handleRouteChange(); // initial render
};
