// Quiz Game Implementation

import quizQuestions from '../data/questions.js';

class QuizGame {
    constructor(view, model, controller) {
        this.view = view;
        this.model = model;
        this.controller = controller;
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.answered = false;
    }

    _shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    _shuffleQuestionOptions(question) {
        const indexedOptions = question.options.map((option, index) => ({
            option,
            isCorrect: index === question.correctAnswer
        }));
        const shuffledOptions = this._shuffle(indexedOptions);

        return {
            ...question,
            options: shuffledOptions.map(({ option }) => option),
            correctAnswer: shuffledOptions.findIndex(({ isCorrect }) => isCorrect)
        };
    }

    _pickRandomQuestions(count = 10) {
        return this._shuffle(quizQuestions)
            .slice(0, Math.min(count, quizQuestions.length))
            .map((question) => this._shuffleQuestionOptions(question));
    }

    start() {
        this.questions = this._pickRandomQuestions(10);
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.answered = false;
        this.showQuestion();
    }

    showQuestion() {
        if (this.currentQuestionIndex >= this.questions.length) {
            this.endGame();
            return;
        }

        const question = this.questions[this.currentQuestionIndex];
        this.view.renderQuiz(question, this.currentQuestionIndex + 1, this.questions.length);
        this.attachAnswerListeners();

        // Broadcast to display window
        this.controller.broadcast('quiz', {
            question,
            currentQuestion: this.currentQuestionIndex + 1,
            totalQuestions: this.questions.length
        });
    }

    attachAnswerListeners() {
        const answerButtons = document.querySelectorAll('.answer-btn');
        answerButtons.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                if (!this.answered) {
                    this.selectAnswer(index);
                }
            });
        });

        // Quit button
        const quitBtn = document.getElementById('quitQuiz');
        if (quitBtn) {
            quitBtn.addEventListener('click', () => {
                this.controller.goHome();
            });
        }
    }

    selectAnswer(selectedIndex) {
        this.answered = true;
        const question = this.questions[this.currentQuestionIndex];
        const isCorrect = selectedIndex === question.correctAnswer;

        // Highlight selected answer
        const answerButtons = document.querySelectorAll('.answer-btn');
        answerButtons[selectedIndex].classList.toggle(isCorrect ? 'correct' : 'incorrect');

        // Highlight correct answer if wrong
        if (!isCorrect) {
            answerButtons[question.correctAnswer].classList.add('correct');
        }

        // Disable all buttons
        this.view.disableButtons(Array.from(answerButtons));

        // Show feedback
        const points = isCorrect ? 10 : 0;
        this.score += points;
        this.view.showFeedback(isCorrect, question.explanation);

        // Broadcast feedback to display window
        this.controller.broadcast('quiz-feedback', {
            selectedIndex,
            correctIndex: question.correctAnswer,
            isCorrect
        });

        // Move to next question after delay
        setTimeout(() => {
            this.currentQuestionIndex++;
            this.answered = false;
            this.showQuestion();
        }, 3000);
    }

    endGame() {
        const totalPoints = this.questions.length * 10;
        const percentage = (this.score / totalPoints) * 100;
        let message = '';

        if (percentage >= 90) {
            message = 'Outstanding! You\'re an innovation expert! 🌟';
        } else if (percentage >= 70) {
            message = 'Great job! You have a solid understanding of innovation. 👍';
        } else if (percentage >= 50) {
            message = 'Good effort! Keep learning more about innovation. ';
        } else {
            message = 'Keep trying! Review the innovation concepts and play again. 💪';
        }

        this.model.updateProgress('quiz', {
            score: this.score,
            total: totalPoints,
            percentage: percentage
        });

        this.model.addScore(this.score);
        this.view.updateScoreDisplay(this.model.getScore());
        this.view.renderResults('Quiz Game', this.score, totalPoints, message);

        // Broadcast results + updated score to display window
        this.controller.broadcast('results', {
            gameName: 'Quiz Game',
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

export default QuizGame;
