// View - UI Rendering and Management

class View {
    constructor() {
        this.app = document.getElementById('app');
        this.header = document.querySelector('.header');
        this.scoreDisplay = document.getElementById('scoreDisplay');
    }

    // Home Page
    renderHome() {
        this.app.innerHTML = `
            <div class="home-container fade-in">
                <div class="home-header">
                    <h2 class="home-title">IGNITE</h2>
                    <p class="home-subtitle">Think it. Play it. Change it.</p>
                    <p class="home-description">
                        استكشف عالم الابتكار الحكومي، تعمّق في مفاهيمه ومنهجياته، واختبر معلوماتك عبر ألعاب تفاعلية ممتعة.
                    </p>
                </div>

                <div class="home-options">
                    <div class="option-card" id="cultureCard">
                        <h3 class="option-title">ثقافة الابتكار</h3>
                        <p class="option-description">
                            استكشف مفاهيم الابتكار الحكومي، تعرّف على أنواعه ومراحله، وادرس المنهجيات المستخدمة في بيئات العمل الحكومية.
                        </p>
                        <button class="option-btn">استكشف الثقافة</button>
                    </div>

                    <div class="option-card" id="timelineCard">
                        <h3 class="option-title">الخط الزمني الرقمي</h3>
                        <p class="option-description">
                            رحلة المملكة العربية السعودية من أولى البنى التحتية للاتصالات عام 1926 حتى تأسيس هيئة الحكومة الرقمية.
                        </p>
                        <button class="option-btn">استعرض التاريخ</button>
                    </div>

                    <div class="option-card" id="gamesCard">
                        <h3 class="option-title">العب وتعلّم</h3>
                        <p class="option-description">
                            اختبر معلوماتك من خلال ألعاب تفاعلية: اختبار الأسئلة، لعبة المطابقة، ولعبة XO مع أسئلة الابتكار.
                        </p>
                        <button class="option-btn">ابدأ اللعب</button>
                    </div>
                </div>
            </div>
        `;
    }

    // Culture Section
    renderCulture(cultureContent) {
        this.app.innerHTML = `
            <div class="culture-container fade-in">
                <div class="culture-header">
                    <h2 class="culture-title">ثقافة الابتكار</h2>
                    <div class="culture-breadcrumb">
                        <div class="breadcrumb">
                            <button class="breadcrumb-btn" id="breadcrumbHome">الرئيسية</button>
                            <span>/ ثقافة الابتكار</span>
                        </div>
                    </div>
                </div>

                <div class="culture-cards" id="cultureCards">
                    ${cultureContent.map(content => `
                        <div class="culture-card" data-id="${content.id}">
                            <div class="card-header">
                                <h3 class="card-title">${content.title}</h3>
                            </div>
                            <div class="card-content">
                                <p class="card-description">${content.description}</p>
                                <p class="card-heading">مثال:</p>
                                <div class="card-example">${content.example}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div id="cultureDetail"></div>
            </div>
        `;
    }

    renderCultureDetail(content) {
        const detailDiv = document.getElementById('cultureDetail');
        detailDiv.innerHTML = `
            <div class="culture-detail fade-in">
                <button class="back-btn" id="backFromDetail">رجوع</button>
                <h3 class="detail-title">${content.title}</h3>
                <p class="detail-content">${content.content}</p>

                <div class="detail-section">
                    <h4 class="detail-section-title">التعريف</h4>
                    <p>${content.fullContent.definition}</p>
                </div>

                ${content.fullContent.characteristics ? `
                    <div class="detail-section">
                        <h4 class="detail-section-title">
                            ${content.fullContent.importance ? 'الخصائص' : 'النقاط الرئيسية'}
                        </h4>
                        <ul class="detail-list">
                            ${content.fullContent.characteristics.map(item => 
                                `<li>${item}</li>`
                            ).join('')}
                        </ul>
                    </div>
                ` : ''}

                ${content.fullContent.importance ? `
                    <div class="detail-section">
                        <h4 class="detail-section-title">الأهمية</h4>
                        <p>${content.fullContent.importance}</p>
                    </div>
                ` : ''}

                ${content.fullContent.benefits ? `
                    <div class="detail-section">
                        <h4 class="detail-section-title">الفوائد</h4>
                        <ul class="detail-list">
                            ${content.fullContent.benefits.map(item => 
                                `<li>${item}</li>`
                            ).join('')}
                        </ul>
                    </div>
                ` : ''}

                ${content.fullContent.impacts ? `
                    <div class="detail-section">
                        <h4 class="detail-section-title">التأثيرات</h4>
                        <ul class="detail-list">
                            ${content.fullContent.impacts.map(item => 
                                `<li>${item}</li>`
                            ).join('')}
                        </ul>
                    </div>
                ` : ''}

                ${content.fullContent.models ? `
                    <div class="detail-section">
                        <h4 class="detail-section-title">النماذج والأساليب</h4>
                        <ul class="detail-list">
                            ${content.fullContent.models.map(item => 
                                `<li>${item}</li>`
                            ).join('')}
                        </ul>
                    </div>
                ` : ''}

                ${content.fullContent.principles ? `
                    <div class="detail-section">
                        <h4 class="detail-section-title">المبادئ</h4>
                        <ul class="detail-list">
                            ${content.fullContent.principles.map(item => 
                                `<li>${item}</li>`
                            ).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // Games Section
    renderGames() {
        this.app.innerHTML = `
            <div class="games-container fade-in">
                <div class="games-header">
                    <h2 class="games-title">Play & Learn</h2>
                    <p class="games-subtitle">Test your knowledge with interactive games</p>
                </div>

                <div class="game-menu">
                    <div class="game-option" id="quizOption">
                        <div class="game-icon">❓</div>
                        <h3 class="game-title">Quiz Game</h3>
                        <p class="game-description">
                            Answer multiple-choice questions about innovation
                            and earn points for each correct answer.
                        </p>
                        <button class="game-option-btn">Start Quiz</button>
                    </div>

                    <div class="game-option" id="matchOption">
                        <div class="game-icon">🔗</div>
                        <h3 class="game-title">Match Game</h3>
                        <p class="game-description">
                            Match innovation terms with their correct definitions.
                            Test your understanding of key concepts.
                        </p>
                        <button class="game-option-btn">Play Match</button>
                    </div>

                    <div class="game-option" id="xoOption">
                        <div class="game-icon">⭕</div>
                        <h3 class="game-title">XO Game</h3>
                        <p class="game-description">
                            Play Tic Tac Toe with a twist! Answer innovation questions
                            to claim cells and win the game.
                        </p>
                        <button class="game-option-btn">Play XO</button>
                    </div>
                </div>
            </div>
        `;
    }

    // XO Game Mode Selection
    renderXOGameModeSelection() {
        this.app.innerHTML = `
            <div class="game-container fade-in">
                <div class="game-mode-selection">
                    <h2 class="game-title-main">Choose Game Mode</h2>
                    <p class="game-mode-description">
                        Select how you want to play
                    </p>

                    <div class="game-mode-options">
                        <div class="game-mode-card" id="singleMode">
                            <div class="game-mode-icon">👤</div>
                            <h3 class="game-mode-title">Single Player</h3>
                            <p class="game-mode-text">Play against AI</p>
                            <p class="game-mode-info">Challenge yourself</p>
                            <button class="game-mode-btn game-mode-btn-single">Play</button>
                        </div>

                        <div class="game-mode-card" id="multiMode">
                            <div class="game-mode-icon">👥</div>
                            <h3 class="game-mode-title">Multiplayer</h3>
                            <p class="game-mode-text">لاعبان على نفس الجهاز</p>
                            <p class="game-mode-info">تنافس مض صديقك</p>
                            <button class="game-mode-btn game-mode-btn-single">Play</button>
                        </div>
                    </div>

                    <button class="back-game-btn" id="backFromGameMode">Back</button>
                </div>
            </div>
        `;
    }

    // XO Game Difficulty Selection
    renderXODifficultySelection(showChallenge = false) {
        this.app.innerHTML = `
            <div class="game-container fade-in">
                <div class="difficulty-selection">
                    <h2 class="game-title-main">Choose Difficulty</h2>
                    <p class="difficulty-description">
                        Select your challenge level. Higher difficulty uses advanced AI strategy!
                    </p>

                    ${showChallenge ? `
                        <div class="challenge-note">
                            <strong>⚡ Hard Difficulty Challenge!</strong>
                            <p>Think you're smart enough? The AI will play perfectly. Only a Draw or your victory is possible if you play the best moves. Are you ready? 🎯</p>
                            <button class="challenge-start-btn" id="confirmHardBtn">Accept Challenge & Play</button>
                        </div>
                    ` : ''}

                    <div class="difficulty-options">
                        <div class="difficulty-card" id="easyDiff">
                            <div class="difficulty-icon">🤓</div>
                            <h3 class="difficulty-title">Easy</h3>
                            <p class="difficulty-text">AI thinks 1 move ahead</p>
                            <p class="difficulty-info">Best for learning</p>
                            <button class="difficulty-btn difficulty-btn-easy">Select</button>
                        </div>

                        <div class="difficulty-card selected" id="mediumDiff">
                            <div class="difficulty-icon">🧠</div>
                            <h3 class="difficulty-title">Medium</h3>
                            <p class="difficulty-text">AI thinks 3 moves ahead</p>
                            <p class="difficulty-info">Recommended</p>
                            <button class="difficulty-btn difficulty-btn-medium">Select</button>
                        </div>

                        <div class="difficulty-card" id="hardDiff">
                            <div class="difficulty-icon">🤖</div>
                            <h3 class="difficulty-title">Hard</h3>
                            <p class="difficulty-text">AI thinks all moves ahead</p>
                            <p class="difficulty-info">Nearly impossible</p>
                            <button class="difficulty-btn difficulty-btn-hard">Select</button>
                        </div>
                    </div>

                    <button class="back-game-btn" id="backFromDifficulty">Back</button>
                </div>
            </div>
        `;
    }

    // Quiz Game
    renderQuiz(question, currentQuestion, totalQuestions) {
        this.app.innerHTML = `
            <div class="game-container fade-in">
                <div class="game-header">
                    <h2 class="game-title-main">Quiz Game</h2>
                    <div class="game-info">
                        <div class="info-item">
                            <span class="info-label">Question</span>
                            <span class="info-value">${currentQuestion}/${totalQuestions}</span>
                        </div>
                    </div>
                </div>

                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${(currentQuestion / totalQuestions) * 100}%"></div>
                </div>

                <div class="quiz-container">
                    <p class="question-number">Question ${currentQuestion} of ${totalQuestions}</p>
                    <h3 class="question-text">${question.question}</h3>

                    <div class="answers-grid" id="answersGrid">
                        ${question.options.map((option, index) => `
                            <button class="answer-btn" data-index="${index}">
                                ${option}
                            </button>
                        `).join('')}
                    </div>

                    <div id="feedbackContainer"></div>
                </div>

                <button class="back-game-btn" id="quitQuiz">Quit Game</button>
            </div>
        `;
    }

    // Match Game
    renderMatchGame(matchData) {
        const shuffledDefinitions = [...matchData].sort(() => Math.random() - 0.5);
        
        this.app.innerHTML = `
            <div class="game-container fade-in">
                <div class="game-header">
                    <h2 class="game-title-main">Match Game</h2>
                    <div class="game-info">
                        <div class="info-item">
                            <span class="info-label">Matched</span>
                            <span class="info-value" id="matchCount">0/${matchData.length}</span>
                        </div>
                    </div>
                </div>

                <div class="match-container">
                    <div class="match-column">
                        <div class="match-column-title">Terms</div>
                        <div id="termsColumn">
                            ${matchData.map(item => `
                                <div class="match-item" data-id="${item.id}">
                                    ${item.term}
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="match-column">
                        <div class="match-column-title">Definitions</div>
                        <div id="definitionsColumn">
                            ${shuffledDefinitions.map(item => `
                                <div class="match-item" data-id="${item.id}">
                                    ${item.definition}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <button class="back-game-btn" id="quitMatch">Quit Game</button>
            </div>
        `;
    }

    // XO Game
    renderXOGame(board, currentPlayer, isMultiplayer = false) {
        const turnLabel = isMultiplayer
            ? `دور اللاعب ${currentPlayer === 'X' ? '1 ❌' : '2 ⭕'}`
            : `رمزك ${currentPlayer === 'X' ? '❌' : '⭕'}`;
        this.app.innerHTML = `
            <div class="game-container fade-in">
                <div class="game-header">
                    <h2 class="game-title-main">XO Game - Tic Tac Toe with Questions</h2>
                    <div class="game-info">
                        <div class="info-item">
                            <span class="info-label">${isMultiplayer ? 'الدور' : 'رمزك'}</span>
                            <span class="info-value">${turnLabel}</span>
                        </div>
                    </div>
                </div>

                <div class="xo-board" id="xoBoard">
                    ${board.map((cell, index) => `
                        <div class="xo-cell ${cell ? cell.toLowerCase() : ''}" 
                             data-index="${index}"
                             ${cell ? 'class="xo-cell ' + cell.toLowerCase() + ' disabled"' : ''}>
                            ${cell || ''}
                        </div>
                    `).join('')}
                </div>

                <div id="xoQuestion"></div>
                <button class="back-game-btn" id="quitXO">Quit Game</button>
            </div>
        `;
    }

    // XO Game Results — shows final board + result banner + home button
    renderXOResults(board, resultText, score, totalPoints, message, winningCells = [], isMultiplayer = false) {
        const winSet = new Set(winningCells);
        const isWin  = !isMultiplayer && resultText.includes('Player');
        const isLoss = !isMultiplayer && resultText.includes('AI');
        const isP1Win = isMultiplayer && resultText.includes('1');
        const bannerColor = (isWin || isP1Win) ? 'var(--success-color)' : isLoss ? 'var(--error-color)' : 'var(--secondary-color)';

        const cells = board.map((cell, i) => {
            const isWinner = winSet.has(i);
            const extra = isWinner ? 'winner-cell' : (cell ? 'disabled' : '');
            return `<div class="xo-cell ${cell ? cell.toLowerCase() : ''} ${extra}">${cell || ''}</div>`;
        }).join('');

        this.app.innerHTML = `
            <div class="game-container fade-in" style="text-align:center;">
                <div style="
                    display:inline-block;
                    background:${bannerColor};
                    color:white;
                    font-size:1.5rem;
                    font-weight:800;
                    padding:.6rem 2rem;
                    border-radius:30px;
                    margin-bottom:1.2rem;
                    letter-spacing:1px;
                ">${resultText}</div>

                <div class="xo-board" style="pointer-events:none; margin:0 auto 1rem;">
                    ${cells}
                </div>

                <p style="color:#555; margin-bottom:.3rem;">${message}</p>
                <p style="color:#666; font-weight:600; margin-bottom:1.2rem;">Score: ${score} / ${totalPoints}</p>

                <div class="results-actions">
                    <button class="results-btn results-btn-primary" id="retryBtn">Play Again</button>
                    <button class="results-btn results-btn-secondary" id="homeBtn2">Back to Home</button>
                </div>
            </div>
        `;
    }

    // Game Results
    renderResults(gameName, score, totalPoints, message) {
        this.app.innerHTML = `
            <div class="game-container fade-in">
                <div class="game-results">
                    <div class="results-icon">${score >= totalPoints * 0.7 ? '🎉' : '💪'}</div>
                    <h2 class="results-title">Game Over!</h2>
                    <p class="results-score">your score in ${gameName}</p>
                    <div class="results-score-value">${score}/${totalPoints}</div>
                    <p class="results-message">${message}</p>

                    <div class="results-actions">
                        <button class="results-btn results-btn-primary" id="retryBtn">Play Again</button>
                        <button class="results-btn results-btn-secondary" id="homeBtn2">Back to Home</button>
                    </div>
                </div>
            </div>
        `;
    }

    // Update Score Display
    updateScoreDisplay(score) {
        if (this.scoreDisplay) this.scoreDisplay.textContent = score;
    }

    // Show Feedback
    showFeedback(isCorrect, explanation) {
        const feedbackDiv = document.getElementById('feedbackContainer');
        const feedbackClass = isCorrect ? 'correct' : 'incorrect';
        const feedbackText = isCorrect ? '✓ Correct!' : '✗ Incorrect!';
        
        feedbackDiv.innerHTML = `
            <div class="feedback ${feedbackClass}">
                <strong>${feedbackText}</strong><br>
                <small>${explanation}</small>
            </div>
        `;
    }

    // Show XO Question Modal
    showXOQuestionModal(question) {
        const modal = document.createElement('div');
        modal.className = 'xo-question-modal';
        modal.id = 'questionModal';
        modal.innerHTML = `
            <div class="xo-modal-content">
                <h3 class="question-text">${question.question}</h3>
                <div class="answers-grid" id="xoAnswers">
                    ${question.options.map((option, index) => `
                        <button class="answer-btn" data-index="${index}">
                            ${option}
                        </button>
                    `).join('')}
                </div>
                <div id="xoFeedback"></div>
            </div>
        `;
        this.app.appendChild(modal);
    }

    removeXOQuestionModal() {
        const modal = document.getElementById('questionModal');
        if (modal) {
            modal.remove();
        }
    }

    // Utility Methods
    disableButtons(buttons) {
        buttons.forEach(btn => {
            btn.classList.add('disabled');
            btn.disabled = true;
        });
    }

    addClass(element, className) {
        element.classList.add(className);
    }

    removeClass(element, className) {
        element.classList.remove(className);
    }

    clear() {
        this.app.innerHTML = '';
    }

    // ── Timeline Section ──────────────────────────────────
    renderTimeline() {
        const events = [
            {
                year: '1926',
                title: 'تأسيس مديرية البرق والبريد والهاتف',
                body: 'أنشأت المملكة العربية السعودية مديرية البرق والبريد والهاتف، وكانت أولى الهياكل الرسمية للدولة في مجال الاتصالات الحديثة. تُعدّ هذه النقطة البداية الحقيقية للقصة الرقمية للمملكة، وإن كانت لا تزال بعيدة عمّا نعرفه اليوم بـ"الحكومة الرقمية".',
                tag: 'بنية تحتية'
            },
            {
                year: '1975',
                title: 'إنشاء وزارة البريد والبرق والهاتف',
                body: 'صدر مرسوم ملكي بإنشاء وزارة البريد والبرق والهاتف، مما يؤكد تحوّل البنية التحتية للاتصالات إلى قدرة استراتيجية للدولة بدلاً من كونها مجرد خدمة مرافق.',
                tag: 'تشريع'
            },
            {
                year: '1994',
                title: 'دخول الإنترنت إلى المملكة بشكل محدود',
                body: 'أُدخلت شبكة الإنترنت للمرة الأولى إلى المملكة لصالح المؤسسات التعليمية والطبية والبحثية. في هذه المرحلة، لم تكن خدمة جماهيرية بعد؛ إذ ظلّت خاضعة للرقابة ومقتصرة على القطاعات المتخصصة.',
                tag: 'إنترنت'
            },
            {
                year: '1996 – 1998',
                title: 'تنظيم الدولة لدخول الإنترنت رسمياً',
                body: 'عقب قرار مجلس الوزراء رقم 163 لعام 1996، أُسندت مهمة إدخال خدمات الإنترنت وتنظيمها إلى مدينة الملك عبدالعزيز للعلوم والتقنية (كاكست). وتُشير وحدة خدمة الإنترنت إلى أن الإطلاق الرسمي للخدمة في المملكة جرى في 15 ديسمبر 1998.',
                tag: 'تنظيم'
            },
            {
                year: '1999',
                title: 'وصول الإنترنت للعموم',
                body: 'بعد أن انطلقت البنية التحتية للخدمة أواخر عام 1998، تحقّق وصول أوسع للجمهور في عام 1999. وهكذا كان التسلسل: وصول مؤسسي أولاً، ثم إطلاق رسمي للخدمة، ثم طرح عام.',
                tag: 'إنترنت'
            },
            {
                year: '1998',
                title: 'تأسيس شركة الاتصالات السعودية (stc)',
                body: 'شكّل إنشاء شركة الاتصالات السعودية محطةً هيكلية بالغة الأهمية، إذ أسهم في انتقال المملكة من إدارة الاتصالات الحكومية التقليدية نحو مشغّل اتصالات وطني حديث قادر على توسيع البنية التحتية للشبكات الثابتة والمتنقلة والبيانات.',
                tag: 'مؤسسات'
            },
            {
                year: '2005',
                title: 'تأسيس برنامج ياسر للحكومة الإلكترونية',
                body: 'يُعدّ هذا الحدث من أبرز المحطات في تاريخ الحكومة الرقمية السعودية. أُسّس برنامج الحكومة الإلكترونية "ياسر" لدفع الجهات الحكومية نحو الخدمات الإلكترونية والتمكين المشترك. وكان هذا في حقيقته أول توجّه منظّم وجاد للمملكة نحو التحول الرقمي الحكومي.',
                tag: 'حكومة رقمية'
            },
            {
                year: '2006 – 2010',
                title: 'خطة العمل الأولى لتحول الحكومة الإلكترونية',
                body: 'أطلقت المملكة استراتيجيتها الأولى للحكومة الرقمية وخطة عمل الحكومة الإلكترونية (2006–2010)؛ وكان هذا أول خارطة طريق وطنية لرقمنة الخدمات الحكومية، مع تركيز أساسي على نقل الخدمات إلى الفضاء الرقمي وتيسير الوصول إليها.',
                tag: 'استراتيجية'
            },
            {
                year: '2007',
                title: 'إقرار نظام التعاملات الإلكترونية',
                body: 'كان هذا التحوّل القانونياً نقطة فارقة. أرسى نظام تعاملات الحكومة الإلكترونية أساساً تنظيمياً للمعاملات والتوقيعات الإلكترونية، وهو أمر جوهري لمنح الخدمات الرقمية قوة قانونية لا مجرد قيمة إعلامية.',
                tag: 'تشريع'
            },
            {
                year: '2012 – 2016',
                title: 'الاستراتيجية الوطنية الثانية للحكومة الرقمية',
                body: 'انتقلت المملكة إلى الاستراتيجية الثانية للحكومة الرقمية وخطة عملها (2012–2016)، مما يدل على تجاوزها مرحلة الرقمنة البدائية نحو تحوّل مؤسسي أشمل وأعمق.',
                tag: 'استراتيجية'
            },
            {
                year: '2016',
                title: 'رؤية 2030 وبرنامج التحول الوطني',
                body: 'مع رؤية السعودية 2030 وبرنامج التحول الوطني، لم يعد التحول الرقمي مجرد موضوع تقني أو خدمي، بل أصبح جزءاً من نموذج التنمية الوطني: تحسين أداء الحكومة، وتقليص البيروقراطية، وتمكين اقتصاد أقوى وقطاع عام أكثر فاعلية.',
                tag: 'رؤية 2030'
            },
            {
                year: '2017 – 2018',
                title: 'التحول الرقمي المنسّق مركزياً',
                body: 'تأسّست اللجنة الوطنية للتحول الرقمي عام 2017، كما أُنشئت وحدة الرقمنة الوطنية ذراعاً تنفيذية لتنسيق المبادرات وتجنّب التكرار وتسريع التحول عبر القطاعات. كانت هذه مرحلة جسر بين نموذج الحكومة الإلكترونية في عهد ياسر ونموذج هيئة الحكومة الرقمية لاحقاً.',
                tag: 'تنسيق'
            },
            {
                year: '2020 – 2022',
                title: 'مرحلة الحكومة الذكية',
                body: 'تطوّرت رحلة الحكومة الرقمية السابقة للمملكة لتنتقل إلى الخطة الأولية لاستراتيجية الحكومة الذكية (2020–2022)، مما يعكس تحوّلاً من مجرد رقمنة الخدمات نحو حكومة أكثر تكاملاً وتوجّهاً بالبيانات وتمحوراً حول المستخدم.',
                tag: 'حكومة ذكية'
            },
            {
                year: '2021',
                title: 'تأسيس هيئة الحكومة الرقمية (DGA)',
                body: 'هذه المحطة المفصلية المؤسسية الكبرى. تأسّست هيئة الحكومة الرقمية بقرار مجلس الوزراء في 9 مارس 2021. ووفقاً للتقرير السنوي لوزارة الاتصالات وتقنية المعلومات، حلّت الهيئة محلّ كلٍّ من برنامج ياسر والمركز الوطني للتصديق الرقمي، لتصبح المرجع الوطني للحكومة الرقمية.',
                tag: 'DGA'
            },
            {
                year: '2023 – 2030',
                title: 'عصر الحكومة الرقمية الراهن',
                body: 'تُؤطّر استراتيجية الحكومة الرقمية 2023–2030 المرحلة القادمة: حكومة استباقية متكاملة تتمحور حول المستفيد، مبنية على حوكمة البيانات، والهوية الرقمية، والشمول، والتنسيق الحكومي الشامل.',
                tag: 'استراتيجية'
            },
            {
                year: 'الحاضر',
                title: 'مكانة المملكة على الصعيد الدولي',
                body: 'اليوم، تتجلى ثمار تلك الرحلة الطويلة على الصعيد الدولي: المرتبة السادسة عالمياً في مؤشر تطوير الحكومة الإلكترونية للأمم المتحدة 2024، والمرتبة الثانية عالمياً في مؤشر نضج التكنولوجيا الحكومية للبنك الدولي 2025.',
                tag: 'إنجاز'
            }
        ];

        this.app.innerHTML = `
            <div class="timeline-container fade-in" dir="rtl">
                <div class="timeline-header">
                    <h2 class="timeline-title">الخط الزمني الرقمي للمملكة</h2>
                    <p class="timeline-subtitle">من أولى البنى التحتية للاتصالات عام 1926 إلى هيئة الحكومة الرقمية</p>
                    <div class="breadcrumb" style="justify-content:center; margin-top:0.85rem;">
                        <button class="breadcrumb-btn" id="breadcrumbHomeTimeline">الرئيسية</button>
                        <span>/ الخط الزمني الرقمي</span>
                    </div>
                </div>

                <div class="timeline-track">
                    ${events.map((ev, i) => `
                        <div class="tl-item ${i % 2 === 0 ? 'tl-left' : 'tl-right'}" style="animation-delay:${i * 0.07}s">
                            <div class="tl-card">
                                <span class="tl-tag">${ev.tag}</span>
                                <div class="tl-year">${ev.year}</div>
                                <h3 class="tl-title">${ev.title}</h3>
                                <p class="tl-body">${ev.body}</p>
                            </div>
                            <div class="tl-dot"></div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
}

export default View;
