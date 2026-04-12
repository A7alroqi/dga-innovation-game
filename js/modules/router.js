// Router - Navigation and Page Management

class Router {
    constructor() {
        this.currentPage = 'home';
        this.routes = {
            'home': 'home',
            'culture': 'culture',
            'games': 'games'
        };
    }

    navigate(page) {
        if (this.routes[page]) {
            this.currentPage = page;
            return true;
        }
        return false;
    }

    getCurrentPage() {
        return this.currentPage;
    }

    isHomePage() {
        return this.currentPage === 'home';
    }

    isCulturePage() {
        return this.currentPage === 'culture';
    }

    isGamesPage() {
        return this.currentPage === 'games';
    }
}

export default Router;
