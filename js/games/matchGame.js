// Match Game Implementation

import matchTerms from '../data/matchTerms.js';

class MatchGame {
    constructor(view, model, controller) {
        this.view = view;
        this.model = model;
        this.controller = controller;
        this.matchData = [];
        this.shuffledDefinitions = [];
        this.selectedTerm = null;
        this.matchedPairs = new Set();
        this.score = 0;
        this.startTime = null;
    }

    _shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    _pickRandomMatchData(count = 8) {
        return this._shuffle(matchTerms).slice(0, Math.min(count, matchTerms.length));
    }

    start() {
        this.matchData = this._pickRandomMatchData(8);
        this.shuffledDefinitions = this._shuffle(this.matchData);
        this.selectedTerm = null;
        this.matchedPairs = new Set();
        this.score = 0;
        this.startTime = Date.now();
        this.showGame();
    }

    showGame() {
        this.view.renderMatchGame(this.matchData, this.shuffledDefinitions);
        this.attachListeners();
        // Broadcast initial match state to display window
        this.controller.broadcast('match', this._buildMatchBroadcast());
    }

    // Build the serializable match state for broadcasting
    _buildMatchBroadcast() {
        const definitionsSource = this.shuffledDefinitions.length
            ? this.shuffledDefinitions
            : this.matchData;

        return {
            terms: this.matchData.map(({ id, term }) => ({ id, term })),
            definitions: definitionsSource.map(({ id, definition }) => ({ id, definition })),
            matchedIds: [...this.matchedPairs], // one entry per matched pair id
            selectedTermId: this.selectedTerm
        };
    }

    attachListeners() {
        const termsButtons = document.querySelectorAll('#termsColumn .match-item');
        const definitionButtons = document.querySelectorAll('#definitionsColumn .match-item');
        const quitBtn = document.getElementById('quitMatch');

        termsButtons.forEach(btn => {
            btn.addEventListener('click', () => this.selectTerm(btn));
        });

        definitionButtons.forEach(btn => {
            btn.addEventListener('click', () => this.selectDefinition(btn));
        });

        if (quitBtn) {
            quitBtn.addEventListener('click', () => {
                this.controller.goHome();
            });
        }
    }

    selectTerm(element) {
        if (this.matchedPairs.has(parseInt(element.dataset.id))) {
            return;
        }

        // Remove previous selection
        document.querySelectorAll('#termsColumn .match-item.selected').forEach(btn => {
            this.view.removeClass(btn, 'selected');
        });

        this.view.addClass(element, 'selected');
        this.selectedTerm = parseInt(element.dataset.id);

        // Broadcast updated selection
        this.controller.broadcast('match', this._buildMatchBroadcast());
    }

    selectDefinition(element) {
        const definitionId = parseInt(element.dataset.id);

        if (this.matchedPairs.has(definitionId)) {
            return;
        }

        if (!this.selectedTerm) {
            return;
        }

        if (this.selectedTerm === definitionId) {
            // Correct match
            this.score += 10;
            this.matchedPairs.add(this.selectedTerm); // one entry per matched pair

            // Mark as matched
            document.querySelector(`#termsColumn .match-item[data-id="${this.selectedTerm}"]`)
                .classList.add('matched');
            element.classList.add('matched');

            document.querySelector(`#termsColumn .match-item[data-id="${this.selectedTerm}"]`)
                .classList.remove('selected');

            this.selectedTerm = null;

            // Update count
            document.getElementById('matchCount').textContent =
                `${this.matchedPairs.size}/${this.matchData.length}`;

            // Broadcast updated match state after a correct pair
            this.controller.broadcast('match', this._buildMatchBroadcast());

            // Check if all matched
            if (this.matchedPairs.size === this.matchData.length) {
                setTimeout(() => this.endGame(), 600);
            }
        } else {
            // Wrong match
            element.style.animation = 'none';
            setTimeout(() => {
                element.style.animation = '';
            }, 10);
        }
    }

    endGame() {
        const totalPoints = this.matchData.length * 10;
        const timeTaken = Math.floor((Date.now() - this.startTime) / 1000);
        const percentage = (this.score / totalPoints) * 100;
        let message = '';

        if (percentage === 100) {
            message = `Perfect! You matched all pairs in ${timeTaken} seconds! 🎯`;
        } else if (timeTaken < 60) {
            message = `Excellent speed! You completed it in ${timeTaken} seconds. ⚡`;
        } else if (timeTaken < 120) {
            message = `Great job! You found all the matches. 👍`;
        } else {
            message = `Good work! Keep practicing to improve your speed. 💪`;
        }

        this.model.updateProgress('match', {
            score: this.score,
            total: totalPoints,
            timeTaken: timeTaken,
            percentage: percentage
        });

        this.model.addScore(this.score);
        this.view.updateScoreDisplay(this.model.getScore());
        this.view.renderResults('Match Game', this.score, totalPoints, message);

        // Broadcast results + updated score to display window
        this.controller.broadcast('results', {
            gameName: 'Match Game',
            score: this.score,
            totalPoints,
            message
        });
        this.controller.broadcastScore();

        this.attachResultListeners();
    }

    attachResultListeners() {
        const retryBtn = document.getElementById('retryBtn');
        const homeBtn = document.getElementById('homeBtn2');

        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.start();
            });
        }

        if (homeBtn) {
            homeBtn.addEventListener('click', () => {
                this.controller.goHome();
            });
        }
    }
}

export default MatchGame;
