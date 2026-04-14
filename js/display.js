// display.js — Display Window Receiver
// Listens to BroadcastChannel from the main window and renders game state.
// This file is intentionally NOT an ES module so display.html can load it
// with a plain <script> tag (needed for BroadcastChannel + file:// safety).

(function () {
    const channel = new BroadcastChannel('innovate-display');
    const displayContent = document.getElementById('displayContent');
    const scoreEl = document.getElementById('displayScore');
    const SCROLL_STEP_DEFAULT = 200;
    const SCROLL_STEP_TIMELINE = 150;
    const SCROLL_COOLDOWN_MS = 90;
    let activeCultureId = null;
    let cultureFocusTimer = null;
    let lastProgrammaticScrollAt = 0;

    // Block all user interaction on the display window
    function blockUserInteraction() {
        // Block pointer, touch, and wheel events
        ['pointerdown','pointerup','pointermove','mousedown','mouseup','mousemove','click','dblclick','contextmenu'].forEach(evt => {
            window.addEventListener(evt, e => e.preventDefault(), { passive: false });
        });
        // Block keyboard events
        window.addEventListener('keydown', e => e.preventDefault(), { passive: false });
        window.addEventListener('keyup', e => e.preventDefault(), { passive: false });
        window.addEventListener('keypress', e => e.preventDefault(), { passive: false });
    }
    blockUserInteraction();

    /* ── Message Routing ─────────────────────────── */
    channel.addEventListener('message', (e) => {
        const { type, data } = e.data;
        switch (type) {
            case 'idle':          renderIdle(data);          break;
            case 'quiz':          renderQuiz(data);           break;
            case 'quiz-feedback': applyQuizFeedback(data);    break;
            case 'match':         renderMatch(data);          break;
            case 'xo-board':      renderXOBoard(data);        break;
            case 'xo-question':   renderXOQuestion(data);     break;
            case 'xo-feedback':   applyXOFeedback(data);      break;
            case 'xo-results':    renderXOResults(data);      break;
            case 'results':       renderResults(data);        break;
            case 'score':         updateScore(data);          break;
            case 'ping':          channel.postMessage({ type: 'pong' }); break;
            case 'culture':        renderCultureDisplay(data);       break;
            case 'culture-detail':
                activeCultureId = data?.content?.id || activeCultureId;
                renderCultureDetailDisplay(data);
                break;
            case 'timeline':       renderTimelineDisplay(data);      break;
            case 'scroll-display': scrollDisplay(data.direction);    break;
        }
    });

    function updateScore({ score }) {
        if (scoreEl) scoreEl.textContent = score;
    }

    const CULTURE_VISUALS = {
        'basic-definitions': { icon: '◎', tag: 'أساسيات' },
        'why-innovation-matters': { icon: '✦', tag: 'أثر' },
        'types-of-innovation': { icon: '◈', tag: 'أنواع' },
        'innovation-stages': { icon: '→', tag: 'مراحل' },
        'innovation-methodologies': { icon: '▣', tag: 'منهجيات' },
        'hackathon-challenges': { icon: '⚑', tag: 'تحديات' },
        'digital-innovation': { icon: '⌘', tag: 'رقمي' },
        'proactive-government': { icon: '◔', tag: 'استباقية' },
        'open-and-institutional-innovation': { icon: '⟲', tag: 'شراكات' },
        'innovation-governance-enablers': { icon: '◫', tag: 'حوكمة' },
        'impact-scaling-journey': { icon: '▲', tag: 'أثر وتوسع' }
    };

    function getCultureVisual(id) {
        return CULTURE_VISUALS[id] || { icon: '•', tag: 'محور' };
    }

    function getCultureTakeaway(content) {
        const fc = content.fullContent || {};
        return fc.importance || fc.principles?.[0] || fc.characteristics?.[0] || content.description || '';
    }

    function stopCultureAutoFocus() {
        if (cultureFocusTimer) {
            clearInterval(cultureFocusTimer);
            cultureFocusTimer = null;
        }
    }

    function startCultureAutoFocus() {
        stopCultureAutoFocus();
        const cards = Array.from(document.querySelectorAll('.dc-card'));
        if (!cards.length) return;

        let index = Math.max(0, cards.findIndex((el) => el.classList.contains('dc-now-showing')));
        cards[index]?.classList.add('dc-auto-focus');

        cultureFocusTimer = setInterval(() => {
            cards.forEach((el) => el.classList.remove('dc-auto-focus'));
            index = (index + 1) % cards.length;
            const current = cards[index];
            current.classList.add('dc-auto-focus');
            current.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
        }, 6500);
    }

    function splitCulturePoints(text = '') {
        return text
            .split(/\|\||[.!؟]/)
            .map((x) => x.trim())
            .filter((x) => x.length > 18)
            .slice(0, 3);
    }

    function emphasizeCultureText(text = '') {
        if (!text) return '';
        const keywords = ['الابتكار', 'الحكومة', 'الخدمة', 'المستفيد', 'البيانات', 'الأثر', 'التجربة', 'الكفاءة', 'التحول', 'الرقمية', 'الحوكمة'];
        let output = text;
        keywords.forEach((word) => {
            output = output.replace(new RegExp(`(${word})`, 'g'), '<span class="dcd-key">$1</span>');
        });
        return output;
    }

    function cultureListItems(arr) {
        return arr ? arr.map((x) => `<li>${emphasizeCultureText(x)}</li>`).join('') : '';
    }

    /* ── Scroll Helper ───────────────────────────────── */
    function scrollDisplay(direction) {
        const el = document.getElementById('dtlScroll') ||
                   document.getElementById('dcScroll')  ||
                   document.getElementById('dcdScroll');
        if (!el) return;
        const now = Date.now();
        if (now - lastProgrammaticScrollAt < SCROLL_COOLDOWN_MS) return;
        lastProgrammaticScrollAt = now;
        const step = el.id === 'dtlScroll' ? SCROLL_STEP_TIMELINE : SCROLL_STEP_DEFAULT;
        el.scrollBy({ top: direction === 'down' ? step : -step, behavior: 'auto' });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'PageDown') scrollDisplay('down');
        else if (e.key === 'ArrowUp' || e.key === 'PageUp') scrollDisplay('up');
    });

    /* ── IDLE SCREEN ──────────────────────────────── */
    function renderIdle({ page = '' } = {}) {
        stopCultureAutoFocus();
        displayContent.innerHTML = `
            <div class="display-idle">
                <div class="idle-logo">IGNITE</div>
                <div class="idle-tagline">Think it. Play it. Change it.</div>
                ${page ? `<div class="idle-page-label">${page}</div>` : ''}
                <div class="idle-dots">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
    }

    /* ── QUIZ SCREEN ──────────────────────────────── */
    function renderQuiz({ question, currentQuestion, totalQuestions }) {
        stopCultureAutoFocus();
        const progress = Math.round((currentQuestion / totalQuestions) * 100);
        const letters = ['A', 'B', 'C', 'D'];
        displayContent.innerHTML = `
            <div class="display-quiz" dir="rtl">
                <div class="dq-progress-bar">
                    <div class="dq-progress-fill" style="width: ${progress}%"></div>
                </div>
                <div class="dq-number">السؤال ${currentQuestion} من ${totalQuestions}</div>
                <h2 class="dq-question">${question.question}</h2>
                <div class="dq-options">
                    ${question.options.map((opt, i) => `
                        <div class="dq-option" data-index="${i}">
                            <span class="dq-option-letter">${letters[i]}</span>
                            <span class="dq-option-text">${opt}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function applyQuizFeedback({ selectedIndex, correctIndex, isCorrect }) {
        const options = document.querySelectorAll('.dq-option');
        if (!options.length) return;
        if (options[selectedIndex]) {
            options[selectedIndex].classList.add(isCorrect ? 'dq-correct' : 'dq-incorrect');
        }
        if (!isCorrect && options[correctIndex]) {
            options[correctIndex].classList.add('dq-correct');
        }
    }

    /* ── MATCH GAME SCREEN ────────────────────────── */
    function renderMatch({ terms, definitions, matchedIds, selectedTermId }) {
        stopCultureAutoFocus();
        const matched = matchedIds || [];
        const pairsMatched = matched.length;
        const total = terms.length;

        displayContent.innerHTML = `
            <div class="display-match">
                <h2 class="dm-title">Match the Terms</h2>
                <p class="dm-progress">${pairsMatched} / ${total} matched</p>
                <div class="dm-columns">
                    <div>
                        <div class="dm-col-title">Terms</div>
                        ${terms.map(item => `
                            <div class="dm-item
                                ${matched.includes(item.id) ? 'dm-matched' : ''}
                                ${selectedTermId === item.id ? 'dm-selected' : ''}">
                                ${item.term}
                            </div>
                        `).join('')}
                    </div>
                    <div>
                        <div class="dm-col-title">Definitions</div>
                        ${definitions.map(item => `
                            <div class="dm-item ${matched.includes(item.id) ? 'dm-matched' : ''}">
                                ${item.definition}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    /* ── XO BOARD SCREEN ──────────────────────────── */
    function renderXOBoard({ board, difficulty }) {
        stopCultureAutoFocus();
        const symbols = { 'X': '❌', 'O': '⭕' };
        const diffLabel = difficulty
            ? `Difficulty: <strong>${difficulty.toUpperCase()}</strong>`
            : '';

        displayContent.innerHTML = `
            <div class="display-xo">
                ${diffLabel ? `<div class="dxo-diff">${diffLabel}</div>` : ''}
                <div class="dxo-board">
                    ${board.map((cell) => `
                        <div class="dxo-cell ${cell ? cell.toLowerCase() : 'empty'}">
                            ${cell ? symbols[cell] : ''}
                        </div>
                    `).join('')}
                </div>
                <div class="dxo-legend">
                    <span class="dxo-you">❌ You (X)</span>
                    <span class="dxo-ai">⭕ AI (O)</span>
                </div>
            </div>
        `;
    }

    /* ── XO QUESTION OVERLAY ──────────────────────── */
    function renderXOQuestion({ question }) {
        stopCultureAutoFocus();
        // Remove any existing overlay
        const existing = document.getElementById('xoOverlay');
        if (existing) existing.remove();

        const letters = ['A', 'B', 'C', 'D'];
        const overlay = document.createElement('div');
        overlay.className = 'display-xo-overlay';
        overlay.id = 'xoOverlay';
        overlay.innerHTML = `
            <div class="dxo-modal">
                <div class="dxo-modal-tag">📣 Answer to claim the cell!</div>
                <h2 class="dxo-modal-question">${question.question}</h2>
                <div class="dxo-modal-options">
                    ${question.options.map((opt, i) => `
                        <div class="dxo-modal-option">
                            <span class="dxo-opt-letter">${letters[i]}</span>
                            ${opt}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        displayContent.appendChild(overlay);
    }

    function applyXOFeedback({ isCorrect }) {
        const overlay = document.getElementById('xoOverlay');
        if (!overlay) return;
        const modal = overlay.querySelector('.dxo-modal');
        if (modal) {
            modal.classList.add(isCorrect ? 'dxo-correct' : 'dxo-incorrect');
        }
        setTimeout(() => overlay.remove(), 1600);
    }

    /* ── XO RESULTS (board + score) ─────────────── */
    function renderXOResults({ board, resultText, score, totalPoints, message }) {
        stopCultureAutoFocus();
        const symbols = { 'X': '❌', 'O': '⭕' };
        const pct = Math.round((score / totalPoints) * 100);
        const icon = pct >= 40 ? '🎉' : '💪';
        displayContent.innerHTML = `
            <div class="display-xo" style="width:100%; max-width:680px; text-align:center;">
                <div style="font-size:3.5rem; margin-bottom:.5rem;">${icon}</div>
                <h2 style="font-size:2.2rem; font-weight:900; margin-bottom:.3rem;">${resultText}</h2>
                <div class="dxo-board" style="margin: 1.2rem auto;">
                    ${board.map((cell) => `
                        <div class="dxo-cell ${cell ? cell.toLowerCase() : 'empty'}">
                            ${cell ? symbols[cell] : ''}
                        </div>
                    `).join('')}
                </div>
                <div class="dr-score">${score}<span class="dr-total">/${totalPoints}</span></div>
                <div class="dr-pct">${pct}%</div>
                <div class="dr-message">${message}</div>
            </div>
        `;
    }

    /* ── RESULTS SCREEN ───────────────────────────── */
    function renderResults({ gameName, score, totalPoints, message }) {
        stopCultureAutoFocus();
        const pct = Math.round((score / totalPoints) * 100);
        const icon = pct >= 70 ? '🎉' : '💪';
        displayContent.innerHTML = `
            <div class="display-results">
                <span class="dr-icon">${icon}</span>
                <div class="dr-game">${gameName}</div>
                <div class="dr-score">${score}<span class="dr-total">/${totalPoints}</span></div>
                <div class="dr-pct">${pct}%</div>
                <div class="dr-message">${message}</div>
            </div>
        `;
    }

    /* ── CULTURE OVERVIEW SCREEN ─────────────────────── */
    function renderCultureDisplay({ cards = [] }) {
        stopCultureAutoFocus();
        const totalCards = cards.length;
        const featured = cards[0];
        const featuredVisual = featured ? getCultureVisual(featured.id) : getCultureVisual();
        const remainingCards = cards.slice(1);
        displayContent.innerHTML = `
            <div class="display-culture" dir="rtl">
                <div class="dc-header">
                    <div class="dc-kicker">مسار ثقافة الابتكار</div>
                    <div class="dc-title">ثقافة الابتكار الحكومي</div>
                    <div class="dc-subtitle">استكشف المحاور الرئيسية بسرعة، ثم افتح كل موضوع بالتفصيل من الشاشة الرئيسية</div>
                    <div class="dc-stats">
                        <div class="dc-stat">
                            <span class="dc-stat-value">${totalCards}</span>
                            <span class="dc-stat-label">موضوعاً</span>
                        </div>
                        <div class="dc-stat">
                            <span class="dc-stat-value">3</span>
                            <span class="dc-stat-label">صفوف مركزة</span>
                        </div>
                        <div class="dc-stat">
                            <span class="dc-stat-value">RTL</span>
                            <span class="dc-stat-label">عرض تقديمي</span>
                        </div>
                    </div>
                </div>
                ${featured ? `
                    <div class="dc-feature">
                        <div class="dc-feature-icon">${featuredVisual.icon}</div>
                        <div class="dc-feature-body">
                            <div class="dc-feature-top">
                                <span class="dc-feature-tag">${featuredVisual.tag}</span>
                                <span class="dc-feature-note">موضوع افتتاحي</span>
                            </div>
                            <div class="dc-feature-title">${featured.title}</div>
                            <div class="dc-feature-desc">${featured.description}</div>
                        </div>
                        <div class="dc-feature-side">
                            <div class="dc-feature-side-value">${String(totalCards).padStart(2, '0')}</div>
                            <div class="dc-feature-side-label">محور معرفي</div>
                        </div>
                    </div>
                ` : ''}
                <div class="dc-grid" id="dcScroll">
                    ${remainingCards.map((c, i) => {
                        const visual = getCultureVisual(c.id);
                        return `
                        <div class="dc-card ${activeCultureId === c.id ? 'dc-now-showing' : ''}" data-id="${c.id}" style="animation-delay:${(i + 1) * 0.08}s">
                            <div class="dc-card-top">
                                <div class="dc-card-index">${String(i + 1).padStart(2, '0')}</div>
                                <div class="dc-card-tag">${visual.tag}</div>
                            </div>
                            <div class="dc-card-icon">${visual.icon}</div>
                            <div class="dc-card-title">${c.title}</div>
                            <div class="dc-card-desc">${c.description}</div>
                            <div class="dc-card-footer">${activeCultureId === c.id ? 'يعرض الآن' : 'عرض تمهيدي سريع'}</div>
                        </div>
                    `;}).join('')}
                </div>
                <div class="dtl-scroll-hint"><span>↑ ↓</span> للتمرير</div>
            </div>
        `;

        startCultureAutoFocus();
    }

    /* ── CULTURE DETAIL SCREEN ────────────────────────── */
    function renderCultureDetailDisplay({ content }) {
        if (!content) return;
        stopCultureAutoFocus();
        const fc = content.fullContent || {};
        const visual = getCultureVisual(content.id);
        const takeaway = getCultureTakeaway(content);
        const summaryPoints = splitCulturePoints(content.content || fc.definition || '');
        const insightItems = (fc.characteristics?.length ? fc.characteristics : summaryPoints).slice(0, 6);
        const supportItems = (fc.characteristics || []).slice(0, 4);
        const characteristicCount = fc.characteristics?.length || 0;
        const sectionCount = [fc.definition, characteristicCount, fc.importance, content.example].filter(Boolean).length;
        displayContent.innerHTML = `
            <div class="display-culture-detail" dir="rtl">
                <div class="dcd-hero">
                    <div class="dcd-kicker">ملف معرفي</div>
                    <div class="dcd-title-row">
                        <div class="dcd-topic-icon">${visual.icon}</div>
                        <div class="dcd-title-wrap">
                            <div class="dcd-title">${content.title}</div>
                            <div class="dcd-topic-tag">${visual.tag}</div>
                        </div>
                    </div>
                    ${content.content ? `<p class="dcd-summary">${emphasizeCultureText(content.content)}</p>` : ''}
                    ${summaryPoints.length ? `
                        <div class="dcd-summary-points">
                            ${summaryPoints.map((point) => `<span class="dcd-summary-point">${emphasizeCultureText(point)}</span>`).join('')}
                        </div>
                    ` : ''}
                    <div class="dcd-meta">
                        <div class="dcd-meta-pill"><strong>${sectionCount}</strong><span>محاور محتوى</span></div>
                        <div class="dcd-meta-pill"><strong>${characteristicCount}</strong><span>نقاط سريعة</span></div>
                    </div>
                </div>
                <div class="dcd-body" id="dcdScroll">
                    <div class="dcd-layout">
                        <div class="dcd-main">
                            ${takeaway ? `<div class="dcd-takeaway"><div class="dcd-takeaway-label">الخلاصة</div><div class="dcd-takeaway-text">${emphasizeCultureText(takeaway)}</div></div>` : ''}
                            ${insightItems.length ? `
                                <div class="dcd-insights">
                                    <div class="dcd-panel-title">محاور سريعة</div>
                                    <div class="dcd-insights-grid">
                                        ${insightItems.map((item) => `<div class="dcd-insight-card">${emphasizeCultureText(item)}</div>`).join('')}
                                    </div>
                                </div>
                            ` : ''}
                            ${fc.definition ? `<div class="dcd-section"><div class="dcd-label">التعريف</div><p class="dcd-text">${emphasizeCultureText(fc.definition)}</p></div>` : ''}
                            ${fc.importance ? `<div class="dcd-section"><div class="dcd-label">الأهمية</div><p class="dcd-text">${emphasizeCultureText(fc.importance)}</p></div>` : ''}
                        </div>
                        <div class="dcd-side">
                            ${supportItems.length ? `<div class="dcd-panel"><div class="dcd-panel-title">نقاط داعمة</div><ul class="dcd-list">${cultureListItems(supportItems)}</ul></div>` : ''}
                            ${fc.principles?.length ? `<div class="dcd-panel"><div class="dcd-panel-title">المبادئ</div><ul class="dcd-list">${cultureListItems(fc.principles)}</ul></div>` : ''}
                            ${content.example ? `<div class="dcd-example"><span class="dcd-example-label">مثال</span>${emphasizeCultureText(content.example)}</div>` : ''}
                        </div>
                    </div>
                </div>
                <div class="dtl-scroll-hint"><span>↑ ↓</span> للتمرير</div>
            </div>
        `;
    }

    /* ── TIMELINE SCREEN ──────────────────────────────── */
    function renderTimelineDisplay({ events = [] }) {
        stopCultureAutoFocus();
        displayContent.innerHTML = `
            <div class="display-timeline" dir="rtl">
                <div class="dtl-header">
                    <div class="dtl-title">الخط الزمني الرقمي للمملكة</div>
                    <div class="dtl-subtitle">من أولى البنى التحتية للاتصالات عام 1926 إلى هيئة الحكومة الرقمية</div>
                </div>
                <div class="dtl-scroll" id="dtlScroll">
                    <div class="dtl-track">
                        ${events.map((ev, i) => `
                            <div class="dtl-item ${i % 2 === 0 ? 'dtl-left' : 'dtl-right'}" style="animation-delay:${i * 0.06}s">
                                <div class="dtl-card">
                                    <span class="dtl-tag">${ev.tag}</span>
                                    <div class="dtl-year">${ev.year}</div>
                                    <h3 class="dtl-card-title">${ev.title}</h3>
                                    <p class="dtl-body">${ev.body}</p>
                                </div>
                                <div class="dtl-dot"></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="dtl-scroll-hint"><span>↑ ↓</span> للتمرير</div>
            </div>
        `;
    }

    // Start with idle screen
    renderIdle({ page: 'Waiting for the game to start...' });

})();
