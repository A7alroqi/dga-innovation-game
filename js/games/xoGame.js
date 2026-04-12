// XO Game (Tic Tac Toe with Questions) Implementation

import quizQuestions from '../data/questions.js';

class XOGame {
    constructor(view, model, controller, difficulty = 'medium', isMultiplayer = false) {
        this.view = view;
        this.model = model;
        this.controller = controller;
        this.isMultiplayer = isMultiplayer;
        this.questions = quizQuestions.sort(() => Math.random() - 0.5).slice(0, 9);
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X'; // Player is X, AI is O
        this.gameActive = true;
        this.score = 0;
        this.cellsAnswered = new Map();
        this.winPatterns = [
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8],
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8],
            [0, 4, 8],
            [2, 4, 6]
        ];
        this.questionModalActive = false;
        
        // Difficulty level affects search depth in Minimax
        this.difficulty = difficulty; // 'easy' (depth 1), 'medium' (depth 3), 'hard' (depth 9)
        this.maxDepth = this.setMaxDepth(difficulty);
    }
    
    setMaxDepth(difficulty) {
        switch(difficulty.toLowerCase()) {
            case 'easy':
                return 1;
            case 'medium':
                return 3;
            case 'hard':
                return 9; // Full search
            default:
                return 3;
        }
    }

    start() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.score = 0;
        this.cellsAnswered = new Map();
        this.questionModalActive = false;
        this.showBoard();
    }

    showBoard() {
        this.view.renderXOGame(this.board, this.currentPlayer, this.isMultiplayer);
        this.attachCellListeners();

        const quitBtn = document.getElementById('quitXO');
        if (quitBtn) {
            quitBtn.addEventListener('click', () => {
                this.controller.goHome();
            });
        }

        // Broadcast board state to display window
        this.controller.broadcast('xo-board', {
            board: [...this.board],
            difficulty: this.difficulty
        });
    }

    attachCellListeners() {
        const cells = document.querySelectorAll('.xo-cell');
        cells.forEach((cell, index) => {
            if (!cell.classList.contains('disabled')) {
                cell.addEventListener('click', () => {
                    if (this.board[index] === null && !this.questionModalActive) {
                        this.playerMove(index);
                    }
                });
            }
        });
    }

    playerMove(cellIndex) {
        if (this.board[cellIndex] !== null) {
            return;
        }

        // Show question for this cell
        this.questionModalActive = true;
        const question = this.questions[cellIndex];
        this.view.showXOQuestionModal(question);

        // Broadcast question to display window
        this.controller.broadcast('xo-question', { question });

        const answerButtons = document.querySelectorAll('#xoAnswers .answer-btn');
        answerButtons.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                this.handleAnswer(cellIndex, index, question);
            });
        });
    }

    handleAnswer(cellIndex, selectedIndex, question) {
        const isCorrect = selectedIndex === question.correctAnswer;
        const feedbackDiv = document.getElementById('xoFeedback');
        const feedbackClass = isCorrect ? 'correct' : 'incorrect';
        const feedbackText = isCorrect ? '✓ Correct!' : '✗ Incorrect!';

        feedbackDiv.innerHTML = `
            <div class="feedback ${feedbackClass}">
                <strong>${feedbackText}</strong>
            </div>
        `;

        // Broadcast answer feedback to display window
        this.controller.broadcast('xo-feedback', { isCorrect });

        setTimeout(() => {
            if (isCorrect) {
                this.board[cellIndex] = this.currentPlayer;
                this.score += 5;
                this.cellsAnswered.set(cellIndex, true);
            }

            this.view.removeXOQuestionModal();
            this.questionModalActive = false;

            const currentMark = this.currentPlayer;
            if (this.checkWinner(currentMark)) {
                const label = this.isMultiplayer
                    ? `فاز اللاعب ${currentMark === 'X' ? '1' : '2'} 🎉`
                    : (currentMark === 'X' ? 'Player Wins! 🎉' : 'AI Wins! 🤖');
                const result = this.isMultiplayer
                    ? (currentMark === 'X' ? 'win' : 'loss')
                    : (currentMark === 'X' ? 'win' : 'loss');
                this.endGame(label, result);
            } else if (this.board.every(cell => cell !== null)) {
                this.endGame('Draw! 🤝', 'draw');
            } else if (this.isMultiplayer) {
                // Switch turn to the other human player
                this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
                this.showBoard();
            } else {
                setTimeout(() => this.aiMove(), 500);
            }
        }, 1500);
    }

    aiMove() {
        const emptyIndices = this.board.map((cell, index) => cell === null ? index : null).filter(val => val !== null);

        if (emptyIndices.length === 0) {
            return;
        }

        // Use Minimax with Alpha-Beta pruning to find best move
        let bestScore = -Infinity;
        let bestMove = emptyIndices[0];

        for (let index of emptyIndices) {
            this.board[index] = 'O';
            const score = this.minimax(this.board, 0, -Infinity, Infinity, false);
            this.board[index] = null;

            if (score > bestScore) {
                bestScore = score;
                bestMove = index;
            }
        }

        this.board[bestMove] = 'O';

        if (this.checkWinner('O')) {
            this.endGame('AI Wins! 🤖', 'loss');
        } else if (this.board.every(cell => cell !== null)) {
            this.endGame('Draw! 🤝', 'draw');
        } else {
            this.showBoard();
        }
    }

    minimax(board, depth, alpha, beta, isMaximizing) {
        // Terminal states
        if (this.checkWinner('O')) return 10 - depth; // AI wins (higher score for faster wins)
        if (this.checkWinner('X')) return depth - 10; // Player wins (negative score)
        if (board.every(cell => cell !== null)) return 0; // Draw

        // Stop searching at max depth to reduce difficulty
        if (depth >= this.maxDepth) {
            return this.evaluateBoard(board); // Static evaluation
        }

        if (isMaximizing) {
            // AI's turn (O) - maximize score
            let maxScore = -Infinity;
            const emptyIndices = board.map((cell, idx) => cell === null ? idx : null).filter(v => v !== null);

            for (let index of emptyIndices) {
                board[index] = 'O';
                const score = this.minimax(board, depth + 1, alpha, beta, false);
                board[index] = null;

                maxScore = Math.max(score, maxScore);
                alpha = Math.max(alpha, score);
                
                // Alpha-Beta Pruning
                if (beta <= alpha) break;
            }
            return maxScore;
        } else {
            // Player's turn (X) - minimize score
            let minScore = Infinity;
            const emptyIndices = board.map((cell, idx) => cell === null ? idx : null).filter(v => v !== null);

            for (let index of emptyIndices) {
                board[index] = 'X';
                const score = this.minimax(board, depth + 1, alpha, beta, true);
                board[index] = null;

                minScore = Math.min(score, minScore);
                beta = Math.min(beta, score);
                
                // Alpha-Beta Pruning
                if (beta <= alpha) break;
            }
            return minScore;
        }
    }

    evaluateBoard(board) {
        // Static evaluation when depth limit is reached
        // Count threats and opportunities
        let score = 0;

        // Evaluate each win pattern
        for (let pattern of this.winPatterns) {
            const cells = pattern.map(i => board[i]);
            const oCount = cells.filter(c => c === 'O').length;
            const xCount = cells.filter(c => c === 'X').length;
            const emptyCount = cells.filter(c => c === null).length;

            // AI has 2 in a row (threatening)
            if (oCount === 2 && emptyCount === 1) score += 5;
            // AI has 1 in a row
            else if (oCount === 1 && emptyCount === 2) score += 1;

            // Player has 2 in a row (dangerous)
            if (xCount === 2 && emptyCount === 1) score -= 4;
            // Player has 1 in a row
            else if (xCount === 1 && emptyCount === 2) score -= 1;
        }

        return score;
    }

    checkWinner(player) {
        return this.winPatterns.some(pattern => {
            return pattern.every(index => this.board[index] === player);
        });
    }

    getWinningPattern(player) {
        const pattern = this.winPatterns.find(p => p.every(i => this.board[i] === player));
        return pattern || [];
    }

    endGame(resultText, result) {
        this.gameActive = false;

        // Always push the final board to the display FIRST so the last move is visible
        this.controller.broadcast('xo-board', {
            board: [...this.board],
            difficulty: this.difficulty
        });

        let message = '';
        let bonusPoints = 0;

        if (result === 'win') {
            message = this.isMultiplayer
                ? 'أجاب اللاعب 1 على الأسئلة وفاز باللعبة!'
                : 'You successfully answered questions and won the game!';
            bonusPoints = 20;
        } else if (result === 'loss') {
            message = this.isMultiplayer
                ? 'أجاب اللاعب 2 على الأسئلة وفاز باللعبة!'
                : 'The AI won this round. Try again and improve your strategy!';
            bonusPoints = 20;
        } else {
            message = 'It\'s a draw! Try again for a better outcome.';
            bonusPoints = 5;
        }

        const totalScore = this.score + bonusPoints;
        this.model.updateProgress('xo', {
            score: totalScore,
            result: result,
            questionsAnswered: this.cellsAnswered.size
        });

        this.model.addScore(totalScore);
        this.view.updateScoreDisplay(this.model.getScore());

        const winningCells = result === 'win'  ? this.getWinningPattern('X')
                           : result === 'loss' ? this.getWinningPattern('O')
                           : [];
        this.view.renderXOResults([...this.board], resultText, totalScore, 50, message, winningCells, this.isMultiplayer);

        // Broadcast results + board + updated score to display window
        // Small delay so the display renders the final xo-board before showing results
        setTimeout(() => {
            this.controller.broadcast('xo-results', {
                board: [...this.board],
                resultText,
                score: totalScore,
                totalPoints: 50,
                message
            });
            this.controller.broadcastScore();
        }, 800);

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

export default XOGame;
