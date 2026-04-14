// Controller - Application Logic and Coordination

import cultureContent from '../data/culture.js';
import timelineEvents from '../data/timelineEvents.js';
import View from './view.js';
import Model from './model.js';
import Router from './router.js';
import QuizGame from '../games/quizGame.js';
import MatchGame from '../games/matchGame.js';
import XOGame from '../games/xoGame.js';
import { displayChannel } from './displayChannel.js';
import particles from '../bgParticles.js';

class Controller {
    constructor() {
        this.view = new View();
        this.model = new Model();
        this.router = new Router();
        this.currentGame = null;
        this.selectedCultureId = null;
        this.selectedXODifficulty = 'medium';
        // Dual-window display
        this.displayMode = JSON.parse(localStorage.getItem('innovateDisplayMode') || 'false');
        this.displayWindow = null;
        this.displayChannel = displayChannel;
        this.currentDisplayScreen = null;
        this.touchStartY = null;
        this.lastDisplayScrollAt = 0;

        const canProxyDisplayScroll = () => {
            return this.displayMode && ['timeline', 'culture', 'culture-detail'].includes(this.currentDisplayScreen);
        };

        const proxyDisplayScroll = (direction) => {
            const now = Date.now();
            // Small throttle to keep swipe/wheel smooth and avoid flooding messages.
            if (now - this.lastDisplayScrollAt < 100) return;
            this.lastDisplayScrollAt = now;
            this.broadcast('scroll-display', { direction });
        };

        // Arrow key scroll control for display window
        // capture: true — fires BEFORE scroll reaches any main-page element,
        // so preventDefault() stops the main page from scrolling.
        document.addEventListener('keydown', (e) => {
            if (!canProxyDisplayScroll()) return;
            const scrollKeys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'];
            if (!scrollKeys.includes(e.key)) return;
            e.preventDefault();
            e.stopPropagation();
            proxyDisplayScroll((e.key === 'ArrowDown' || e.key === 'PageDown') ? 'down' : 'up');
        }, { capture: true });

        // Mouse wheel / touchpad scroll from main screen controls extended screen.
        document.addEventListener('wheel', (e) => {
            if (!canProxyDisplayScroll()) return;
            if (Math.abs(e.deltaY) < 6) return;
            e.preventDefault();
            e.stopPropagation();
            proxyDisplayScroll(e.deltaY > 0 ? 'down' : 'up');
        }, { capture: true, passive: false });

        // Touch swipe on main screen controls extended screen.
        document.addEventListener('touchstart', (e) => {
            if (!canProxyDisplayScroll()) return;
            if (!e.touches || !e.touches.length) return;
            this.touchStartY = e.touches[0].clientY;
        }, { capture: true, passive: false });

        document.addEventListener('touchmove', (e) => {
            if (!canProxyDisplayScroll()) return;
            if (this.touchStartY == null || !e.touches || !e.touches.length) return;
            const currentY = e.touches[0].clientY;
            const delta = this.touchStartY - currentY;
            if (Math.abs(delta) < 20) return;

            e.preventDefault();
            e.stopPropagation();
            proxyDisplayScroll(delta > 0 ? 'down' : 'up');
            this.touchStartY = currentY;
        }, { capture: true, passive: false });

        document.addEventListener('touchend', () => {
            this.touchStartY = null;
        }, { capture: true, passive: false });
    }

    init() {
        this.view.updateScoreDisplay(this.model.getScore());
        this._updateDisplayModeButton();
        this._wireDisplayButtons();
        this.setupHomePageListeners();
        this.goHome();
    }

    /* ── Dual-Window Display Methods ───────────────────── */

    // Send a typed broadcast only when extended mode is active
    broadcast(type, data = {}) {
        if (this.displayMode) {
            this.displayChannel.send(type, data);
        }
    }

    // Broadcast the current score to the display window
    broadcastScore() {
        this.broadcast('score', { score: this.model.getScore() });
    }

    toggleDisplayMode() {
        this.displayMode = !this.displayMode;
        localStorage.setItem('innovateDisplayMode', JSON.stringify(this.displayMode));
        this._updateDisplayModeButton();
        this._updateScrollControlsVisibility();
        if (!this.displayMode) {
            // Close display window if switching off
            if (this.displayWindow && !this.displayWindow.closed) {
                this.displayWindow.close();
            }
            this.displayWindow = null;
        } else {
            // Open display window when switching on
            this.openDisplayWindow();
        }
    }

    openDisplayWindow() {
        if (this.displayWindow && !this.displayWindow.closed) {
            this.displayWindow.focus();
            this._syncDisplayState();
            return;
        }
        this.displayWindow = window.open(
            'display.html',
            'innovate-display',
            'width=1280,height=720'
        );

        // The popup can miss the first BroadcastChannel message while loading.
        // Re-sync the active screen a few times after opening so timeline data arrives.
        [250, 600, 1200].forEach((delay) => {
            window.setTimeout(() => {
                if (this.displayMode && this.displayWindow && !this.displayWindow.closed) {
                    this._syncDisplayState();
                }
            }, delay);
        });
    }

    _syncDisplayState() {
        this.broadcastScore();

        if (this.currentDisplayScreen === 'timeline') {
            this.broadcast('timeline', { events: timelineEvents });
            return;
        }

        if (this.currentDisplayScreen === 'culture') {
            this.broadcast('culture', {
                cards: cultureContent.map(c => ({ id: c.id, title: c.title, description: c.description }))
            });
            return;
        }

        if (this.currentDisplayScreen === 'culture-detail') {
            const selectedContent = cultureContent.find(c => c.id === this.selectedCultureId);
            if (selectedContent) {
                this.broadcast('culture-detail', { content: selectedContent });
                return;
            }
        }

        this.broadcast('idle', { page: 'Home' });
    }

    _updateDisplayModeButton() {
        const modeBtn = document.getElementById('displayModeBtn');
        const label   = document.getElementById('displayToggleLabel');
        if (modeBtn) {
            if (this.displayMode) {
                modeBtn.classList.add('display-active');
                if (label) label.textContent = 'Display ON';
            } else {
                modeBtn.classList.remove('display-active');
                if (label) label.textContent = 'Display';
            }
        }
    }

    _wireDisplayButtons() {
        const modeBtn = document.getElementById('displayModeBtn');
        if (modeBtn) {
            modeBtn.addEventListener('click', () => this.toggleDisplayMode());
        }
    }

    _updateScrollControlsVisibility() {
        const cultureControls = document.getElementById('cultureScrollControls');
        const timelineControls = document.getElementById('timelineScrollControls');

        if (cultureControls) {
            cultureControls.classList.remove('visible');
        }
        if (timelineControls) {
            timelineControls.classList.remove('visible');
        }
    }

    _setScreenVisualMood(screen) {
        document.body.dataset.screen = screen;
        particles.setTheme(screen);
    }

    _setHomeTheme(themeClass = '') {
        const homeContainer = document.querySelector('.home-container');
        if (!homeContainer) return;
        homeContainer.classList.remove('theme-culture', 'theme-timeline', 'theme-games');
        if (themeClass) homeContainer.classList.add(themeClass);
        // Update particle colour palette
        const map = { 'theme-culture': 'culture', 'theme-timeline': 'timeline', 'theme-games': 'games' };
        particles.setTheme(map[themeClass] || 'home');
    }

    goHome() {
        this.router.navigate('home');
        this.view.renderHome();
        this._setScreenVisualMood('home');
        this.setupHomePageListeners();
        this.currentDisplayScreen = null;
        this.broadcast('idle', { page: 'Home' });
    }

    setupHomePageListeners() {
        const homeBtn = document.getElementById('homeBtn');
        const cultureCard = document.getElementById('cultureCard');
        const timelineCard = document.getElementById('timelineCard');
        const gamesCard = document.getElementById('gamesCard');

        if (homeBtn) {
            homeBtn.addEventListener('click', () => this.goHome());
        }

        const themeBindings = [
            { card: cultureCard, theme: 'theme-culture', action: () => this.goToCulture() },
            { card: timelineCard, theme: 'theme-timeline', action: () => this.goToTimeline() },
            { card: gamesCard, theme: 'theme-games', action: () => this.goToGames() }
        ];

        themeBindings.forEach(({ card, theme, action }) => {
            if (!card) return;

            card.addEventListener('mouseenter', () => {
                this._setHomeTheme(theme);
                // Gently attract particles toward the hovered card
                const rect = card.getBoundingClientRect();
                particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2);
            });
            card.addEventListener('focusin', () => this._setHomeTheme(theme));
            card.addEventListener('mouseleave', () => this._setHomeTheme());
            card.addEventListener('focusout', () => this._setHomeTheme());

            card.addEventListener('click', () => {
                this._setHomeTheme(theme);
                // Bigger burst on click
                const rect = card.getBoundingClientRect();
                particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2);
                action();
            });
        });
    }

    goToTimeline() {
        this.router.navigate('timeline');
        this._setScreenVisualMood('timeline');
        this.currentDisplayScreen = 'timeline';
        this.view.renderTimeline();
        this.setupTimelinePageListeners();
        this.broadcast('timeline', { events: timelineEvents });
    }

    setupTimelinePageListeners() {
        const breadcrumbHome = document.getElementById('breadcrumbHomeTimeline');
        const scrollUpBtn = document.getElementById('timelineScrollUp');
        const scrollDownBtn = document.getElementById('timelineScrollDown');
        const scrollControls = document.getElementById('timelineScrollControls');

        if (breadcrumbHome) {
            breadcrumbHome.addEventListener('click', () => this.goHome());
        }

        if (scrollUpBtn) {
            scrollUpBtn.addEventListener('click', () => {
                this.broadcast('scroll-display', { direction: 'up' });
            });
        }

        if (scrollDownBtn) {
            scrollDownBtn.addEventListener('click', () => {
                this.broadcast('scroll-display', { direction: 'down' });
            });
        }

        // Show/hide scroll controls based on display mode
        this._updateScrollControlsVisibility();
    }

    goToCulture() {
        this.router.navigate('culture');
        this._setScreenVisualMood('culture');
        this.currentDisplayScreen = 'culture';
        this.view.renderCulture(cultureContent);
        this.setupCulturePageListeners();
        this.broadcast('culture', {
            cards: cultureContent.map(c => ({ id: c.id, title: c.title, description: c.description }))
        });
    }

    setupCulturePageListeners() {
        const breadcrumbHome = document.getElementById('breadcrumbHome');
        const cultureCards = document.querySelectorAll('.culture-card');
        const scrollUpBtn = document.getElementById('cultureScrollUp');
        const scrollDownBtn = document.getElementById('cultureScrollDown');
        const scrollControls = document.getElementById('cultureScrollControls');

        if (breadcrumbHome) {
            breadcrumbHome.addEventListener('click', () => {
                this.goHome();
            });
        }

        cultureCards.forEach(card => {
            card.addEventListener('click', () => {
                const cardId = card.dataset.id;
                const content = cultureContent.find(c => c.id === cardId);
                if (content) {
                    this.selectedCultureId = cardId;
                    this.view.renderCultureDetail(content);
                    this.setupCultureDetailListeners();
                    this.currentDisplayScreen = 'culture-detail';
                    this.broadcast('culture-detail', { content });
                }
            });
        });

        if (scrollUpBtn) {
            scrollUpBtn.addEventListener('click', () => {
                this.broadcast('scroll-display', { direction: 'up' });
            });
        }

        if (scrollDownBtn) {
            scrollDownBtn.addEventListener('click', () => {
                this.broadcast('scroll-display', { direction: 'down' });
            });
        }

        // Show/hide scroll controls based on display mode
        this._updateScrollControlsVisibility();
    }

    setupCultureDetailListeners() {
        const backBtn = document.getElementById('backFromDetail');

        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.goToCulture();
            });
        }
    }

    goToGames() {
        this.router.navigate('games');
        this._setScreenVisualMood('games');
        this.view.renderGames();
        this.setupGamesPageListeners();
        this.broadcast('idle', { page: 'Choose a Game' });
    }

    setupGamesPageListeners() {
        const quizOption = document.getElementById('quizOption');
        const matchOption = document.getElementById('matchOption');
        const xoOption = document.getElementById('xoOption');

        if (quizOption) {
            quizOption.addEventListener('click', () => {
                this.startQuizGame();
            });
        }

        if (matchOption) {
            matchOption.addEventListener('click', () => {
                this.startMatchGame();
            });
        }

        if (xoOption) {
            xoOption.addEventListener('click', () => {
                this.showXOGameModeSelection();
            });
        }
    }

    showXODifficultySelection(isHardMode = false) {
        this._setScreenVisualMood('xo');
        this.view.renderXODifficultySelection(isHardMode);
        
        // Confirm hard button (shown only when challenge note is displayed)
        const confirmHardBtn = document.getElementById('confirmHardBtn');
        if (confirmHardBtn) {
            confirmHardBtn.addEventListener('click', () => {
                this.selectedXODifficulty = 'hard';
                this.startXOGame();
            });
        }

        // Easy button
        const easyBtn = document.querySelector('#easyDiff .difficulty-btn');
        if (easyBtn) {
            easyBtn.addEventListener('click', () => {
                this.selectedXODifficulty = 'easy';
                this.startXOGame();
            });
        }

        // Medium button
        const mediumBtn = document.querySelector('#mediumDiff .difficulty-btn');
        if (mediumBtn) {
            mediumBtn.addEventListener('click', () => {
                this.selectedXODifficulty = 'medium';
                this.startXOGame();
            });
        }

        // Hard button - show challenge note instead of starting immediately
        const hardBtn = document.querySelector('#hardDiff .difficulty-btn');
        if (hardBtn) {
            hardBtn.addEventListener('click', () => {
                // Show challenge note
                this.showXODifficultySelection(true);
            });
        }

        // Back button
        const backBtn = document.getElementById('backFromDifficulty');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.showXOGameModeSelection();
            });
        }
    }

    showXOGameModeSelection() {
        this._setScreenVisualMood('xo');
        this.view.renderXOGameModeSelection();
        const singleBtn = document.querySelector('#singleMode .game-mode-btn');
        const multiBtn  = document.querySelector('#multiMode .game-mode-btn');
        const backBtn   = document.getElementById('backFromGameMode');

        if (singleBtn) {
            singleBtn.addEventListener('click', () => {
                this.selectedXOMultiplayer = false;
                this.showXODifficultySelection(false);
            });
        }

        if (multiBtn) {
            multiBtn.addEventListener('click', () => {
                this.selectedXOMultiplayer = true;
                this.startXOGame();
            });
        }

        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.goToGames();
            });
        }
    }

    startQuizGame() {
        this.currentGame = new QuizGame(this.view, this.model, this);
        this.currentGame.start();
    }

    startMatchGame() {
        this.currentGame = new MatchGame(this.view, this.model, this);
        this.currentGame.start();
    }

    startXOGame() {
        this.currentGame = new XOGame(this.view, this.model, this, this.selectedXODifficulty, this.selectedXOMultiplayer || false);
        this.currentGame.start();
    }
}

export default Controller;
