// Model - Data Management and Storage

class Model {
    constructor() {
        this.score = this.loadScore();
        this.progress = this.loadProgress();
    }

    // Score Management
    addScore(points) {
        this.score += points;
        this.saveScore();
        return this.score;
    }

    setScore(score) {
        this.score = score;
        this.saveScore();
    }

    getScore() {
        return this.score;
    }

    resetScore() {
        this.score = 0;
        this.saveScore();
    }

    saveScore() {
        localStorage.setItem('innovationGameScore', JSON.stringify(this.score));
    }

    loadScore() {
        const saved = localStorage.getItem('innovationGameScore');
        return saved ? JSON.parse(saved) : 0;
    }

    // Progress Management
    updateProgress(gameId, results) {
        if (!this.progress[gameId]) {
            this.progress[gameId] = [];
        }
        this.progress[gameId].push({
            timestamp: new Date().toISOString(),
            results: results
        });
        this.saveProgress();
    }

    getProgress(gameId) {
        return this.progress[gameId] || [];
    }

    saveProgress() {
        localStorage.setItem('innovationGameProgress', JSON.stringify(this.progress));
    }

    loadProgress() {
        const saved = localStorage.getItem('innovationGameProgress');
        return saved ? JSON.parse(saved) : {};
    }

    // General Methods
    clearAllData() {
        localStorage.removeItem('innovationGameScore');
        localStorage.removeItem('innovationGameProgress');
        this.score = 0;
        this.progress = {};
    }
}

export default Model;
