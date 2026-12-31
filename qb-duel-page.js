/* تحدي مع صاحبك — challenge page for the Level 2 question bank.
   Reads the challenge from the URL hash (name + score + which question set),
   runs the same questions, then shows both scores side by side.
   No backend, no accounts: the link carries a name and a score only. */
(function () {
    'use strict';

    var DATA = window.QB_DUEL_DATA || null;
    var SITE = 'https://hataerafbenafsak.github.io/level-2-question-bank/';
    var rootEl = document.getElementById('root');

    var STR = {
        ar: {
            kicker: 'تحدي',
            invitedBy: '{n} جاب {p}% في {s}',
            inviteSub: 'تقدر تغلبه؟ نفس الأسئلة، ونفس الترتيب.',
            nameLabel: 'اسمك (اختياري)',
            namePlaceholder: 'لو سبتها فاضية هيظهر «صاحبك»',
            start: 'ابدأ التحدي',
            startNote: '{n} سؤال اختياري · الإجابة الصح بتظهر في الآخر بس',
            qOf: 'سؤال {i} من {n}',
            next: 'السؤال اللي بعده',
            finish: 'خلّص وشوف النتيجة',
            resultTitle: 'النتيجة',
            you: 'إنت',
            win: 'كسبت!',
            lose: 'خسرت',
            tie: 'تعادل',
            winSub: 'فرقت {d} نقطة لصالحك',
            loseSub: 'فرقت {d} نقطة لصالح {n}',
            tieSub: 'مفيش فرق بينكم',
            again: 'اعمل لينك تحدٍّ جديد',
            copy: 'انسخ اللينك',
            whatsapp: 'ابعته على واتساب',
            copied: 'اتنسخ ✓',
            site: 'روح بنك الأسئلة',
            badLink: 'اللينك ده ناقص أو قديم.',
            badLinkSub: 'افتح بنك الأسئلة واعمل تحدي جديد من صفحة النتيجة.',
            notFound: 'مش لاقي أسئلة التحدي ده.',
            grade: 'الدرجة {g} من {t}',
            ofTotal: 'من {t}',
            shareText: 'أنا جبت {p}% في تحدي {s} على بنك أسئلة Level 2. تقدر تغلبني؟',
            linkNote: 'اللينك فيه اسمك ودرجتك بس.',
            themeDark: 'وضع ليلي',
            themeLight: 'وضع نهاري',
            lang: 'English'
        },
        en: {
            kicker: 'Challenge',
            invitedBy: '{n} scored {p}% in {s}',
            inviteSub: 'Think you can beat that? Same questions, same order.',
            nameLabel: 'Your name (optional)',
            namePlaceholder: 'Leave it empty and it shows «صاحبك»',
            start: 'Start the challenge',
            startNote: '{n} multiple-choice questions · answers appear only at the end',
            qOf: 'Question {i} of {n}',
            next: 'Next question',
            finish: 'Finish and see the result',
            resultTitle: 'Result',
            you: 'You',
            win: 'You win!',
            lose: 'You lost',
            tie: 'A tie',
            winSub: 'You are {d} points ahead',
            loseSub: '{n} is {d} points ahead',
            tieSub: 'No difference between you',
            again: 'Make a new challenge link',
            copy: 'Copy the link',
            whatsapp: 'Send on WhatsApp',
            copied: 'Copied ✓',
            site: 'Go to the question bank',
            badLink: 'This link is incomplete or out of date.',
            badLinkSub: 'Open the question bank and start a new challenge from a result page.',
            notFound: 'The questions for this challenge were not found.',
            grade: 'Score {g} of {t}',
            ofTotal: 'of {t}',
            shareText: 'I scored {p}% in the {s} challenge on the Level 2 question bank. Can you beat me?',
            linkNote: 'The link carries your name and score only.',
            themeDark: 'Dark mode',
            themeLight: 'Light mode',
            lang: 'عربي'
        }
    };

    function t(key, vars) {
        var s = (STR[state.lang] || STR.ar)[key] || STR.ar[key] || key;
        if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] == null ? m : vars[k]; });
        return s;
    }

    function lsGet(key, def) {
        try { var v = localStorage.getItem(key); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
    }
    function lsSet(key, val) {
        try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    }

    function b64urlDecode(s) {
        var b = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
        while (b.length % 4) b += '=';
        var bin = atob(b);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
    }
    function b64urlEncode(str) {
        var bytes = new TextEncoder().encode(str);
        var bin = '';
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    var state = {
        lang: lsGet('qb.lang.v1', 'ar') === 'en' ? 'en' : 'ar',
        theme: lsGet('qb.theme.v1', 'light') === 'dark' ? 'dark' : 'light',
        screen: 'intro',
        payload: null,
        subject: null,
        questions: [],
        idx: 0,
        picks: [],
        pick: null,
        name: '',
        link: ''
    };

    function subjectName(subject) {
        return state.lang === 'en' ? subject.nameEn : subject.nameAr;
    }

    function lectureLabel() {
        if (!state.payload || state.payload.k !== 'lec' || !state.subject) return '';
        var list = state.subject.lectures || [];
        for (var i = 0; i < list.length; i++) {
            if (list[i].id === state.payload.l) {
                var title = state.lang === 'en' ? list[i].titleEn : list[i].titleAr;
                return (state.lang === 'en' ? 'Lecture ' : 'محاضرة ') + list[i].n + ' — ' + title;
            }
        }
        return '';
    }

    function themName() {
        return state.themName || (state.lang === 'en' ? 'Your friend' : 'صاحبك');
    }

    function readPayload() {
        var m = String(location.hash || '').match(/[#&]d=([^&]+)/);
        if (!m) return null;
        try { return JSON.parse(b64urlDecode(m[1])); } catch (e) { return null; }
    }

    function resolve() {
        var p = readPayload();
        state.payload = p;
        if (!p || !DATA || !DATA.subjects) return false;
        var subject = null;
        for (var i = 0; i < DATA.subjects.length; i++) {
            if (DATA.subjects[i].id === p.s) { subject = DATA.subjects[i]; break; }
        }
        if (!subject) return false;
        var key = p.k === 'exam' ? 'exam' : (p.l + '.' + (p.set === 'core' ? 'core' : 'easy'));
        var set = subject.sets && subject.sets[key];
        if (!set || !set.length) return false;
        state.subject = subject;
        state.questions = set;
        state.themName = String(p.n || '').slice(0, 40);
        state.themPct = typeof p.p === 'number' ? p.p : Math.round((p.sc || 0) / (p.t || 1) * 100);
        state.themGot = typeof p.sc === 'number' ? p.sc : null;
        state.themTotal = typeof p.t === 'number' ? p.t : set.length;
        return true;
    }

    /* ── shell ──────────────────────────────────────────────────────────── */

    function mount() {
        var qb = el('div', 'qb');
        qb.setAttribute('data-theme', state.theme);
        var card = el('div', 'qb-card');
        card.setAttribute('lang', state.lang === 'en' ? 'en' : 'ar');
        card.setAttribute('dir', state.lang === 'en' ? 'ltr' : 'rtl');

        var bar = el('div', 'qb-toolbar');
        var themeBtn = el('button', 'qb-toggle');
        themeBtn.type = 'button';
        themeBtn.setAttribute('aria-label', state.theme === 'dark' ? t('themeLight') : t('themeDark'));
        themeBtn.textContent = (state.theme === 'dark' ? '☀ ' : '☾ ') + (state.theme === 'dark' ? t('themeLight') : t('themeDark'));
        themeBtn.addEventListener('click', function () {
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            lsSet('qb.theme.v1', state.theme);
            mount();
        });
        var langBtn = el('button', 'qb-toggle', t('lang'));
        langBtn.type = 'button';
        langBtn.setAttribute('aria-label', t('lang'));
        langBtn.addEventListener('click', function () {
            state.lang = state.lang === 'ar' ? 'en' : 'ar';
            lsSet('qb.lang.v1', state.lang);
            mount();
        });
        bar.appendChild(themeBtn);
        bar.appendChild(langBtn);
        card.appendChild(bar);

        if (state.screen === 'bad') card.appendChild(badScreen());
        else if (state.screen === 'intro') card.appendChild(introScreen());
        else if (state.screen === 'quiz') card.appendChild(quizScreen());
        else if (state.screen === 'result') card.appendChild(resultScreen());

        card.appendChild(el('p', 'qb-credit', 'Made by: Ahmed Wageh To (J)'));
        qb.appendChild(card);
        rootEl.innerHTML = '';
        rootEl.appendChild(qb);
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function siteLink(cls, label) {
        var a = el('a', cls || 'qb-cta is-ghost', label || t('site'));
        a.href = './index.html';
        return a;
    }

    function badScreen() {
        var wrap = el('div');
        var hero = el('div', 'qb-duel-hero');
        hero.appendChild(el('span', 'qb-duel-kicker', t('kicker')));
        hero.appendChild(el('h1', 'qb-duel-name', t('badLink')));
        hero.appendChild(el('p', 'qb-duel-line', t('badLinkSub')));
        var actions = el('div', 'qb-duel-actions');
        actions.appendChild(siteLink('qb-cta', t('site')));
        hero.appendChild(actions);
        wrap.appendChild(hero);
        return wrap;
    }

    function introScreen() {
        var wrap = el('div');
        var hero = el('div', 'qb-duel-hero');
        hero.appendChild(el('span', 'qb-duel-kicker', t('kicker')));
        hero.appendChild(el('h1', 'qb-duel-name', subjectName(state.subject)));
        if (lectureLabel()) hero.appendChild(el('p', 'qb-duel-line', lectureLabel()));
        hero.appendChild(el('p', 'qb-duel-line', t('invitedBy', {
            n: themName(), p: state.themPct, s: subjectName(state.subject)
        })));
        var score = el('p', 'qb-duel-score');
        var b = el('b', null, state.themPct + '%');
        score.appendChild(b);
        if (state.themGot != null) score.appendChild(el('span', null, t('grade', { g: state.themGot, t: state.themTotal })));
        hero.appendChild(score);
        hero.appendChild(el('p', 'qb-duel-line', t('inviteSub')));
        wrap.appendChild(hero);

        var form = el('div', 'qb-duel-form');
        var id = 'qb-duel-name-input';
        var label = el('label', 'qb-duel-label', t('nameLabel'));
        label.setAttribute('for', id);
        form.appendChild(label);
        var input = el('input', 'qb-duel-input');
        input.type = 'text';
        input.id = id;
        input.maxLength = 40;
        input.value = state.name;
        input.placeholder = t('namePlaceholder');
        input.addEventListener('input', function () { state.name = input.value; });
        form.appendChild(input);
        var actions = el('div', 'qb-duel-actions');
        var start = el('button', 'qb-cta', t('start'));
        start.type = 'button';
        start.addEventListener('click', function () {
            state.name = String(input.value || '').replace(/\s+/g, ' ').trim();
            state.screen = 'quiz';
            state.idx = 0;
            state.picks = [];
            state.pick = null;
            mount();
        });
        actions.appendChild(start);
        form.appendChild(actions);
        form.appendChild(el('p', 'qb-duel-note', t('startNote', { n: state.questions.length })));
        wrap.appendChild(form);
        return wrap;
    }

    function quizScreen() {
        var wrap = el('div', 'qb-duel-quiz');
        var q = state.questions[state.idx];
        var total = state.questions.length;

        var top = el('div', 'qb-qtop');
        top.appendChild(el('span', 'qb-chip', t('qOf', { i: state.idx + 1, n: total })));
        top.appendChild(el('span', 'qb-chip is-soft', subjectName(state.subject)));
        wrap.appendChild(top);

        var bar = el('div', 'qb-qbar');
        var fill = el('span');
        fill.style.width = Math.round(state.idx / total * 100) + '%';
        bar.appendChild(fill);
        wrap.appendChild(bar);

        var card = el('div', 'qb-qcard');
        card.appendChild(el('p', 'qb-qtext', q.q));
        var choices = el('div', 'qb-choices');
        var keys = ['A', 'B', 'C', 'D'];
        q.ch.forEach(function (text, i) {
            var btn = el('button', 'qb-choice' + (state.pick === i ? ' is-picked' : ''));
            btn.type = 'button';
            btn.appendChild(el('span', 'qb-choice-key', keys[i] || String(i + 1)));
            btn.appendChild(el('span', 'qb-choice-text', text));
            btn.addEventListener('click', function () {
                state.pick = i;
                mount();
            });
            choices.appendChild(btn);
        });
        card.appendChild(choices);

        var actions = el('div', 'qb-actions');
        var next = el('button', 'qb-btn is-primary', state.idx + 1 >= total ? t('finish') : t('next'));
        next.type = 'button';
        next.disabled = state.pick == null;
        next.addEventListener('click', function () {
            state.picks[state.idx] = state.pick;
            if (state.idx + 1 >= total) {
                state.screen = 'result';
            } else {
                state.idx += 1;
            }
            state.pick = null;
            mount();
        });
        actions.appendChild(next);
        card.appendChild(actions);
        wrap.appendChild(card);
        return wrap;
    }

    function myScore() {
        var total = state.questions.length;
        var correct = 0;
        state.questions.forEach(function (q, i) { if (state.picks[i] === q.a) correct += 1; });
        return { got: correct, total: total, pct: total ? Math.round(correct / total * 100) : 0 };
    }

    function sideCard(name, pct, got, total, cls) {
        var side = el('div', 'qb-duel-side' + (cls ? ' ' + cls : ''));
        side.appendChild(el('p', 'qb-duel-who', name));
        side.appendChild(el('p', 'qb-duel-num', pct + '%'));
        if (got != null) side.appendChild(el('p', 'qb-duel-of', t('grade', { g: got, t: total })));
        var bar = el('div', 'qb-duel-bar');
        var fill = el('span');
        fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
        bar.appendChild(fill);
        side.appendChild(bar);
        return side;
    }

    function resultScreen() {
        var mine = myScore();
        var wrap = el('div');
        var hero = el('div', 'qb-duel-hero');
        hero.appendChild(el('span', 'qb-duel-kicker', t('resultTitle')));

        var win = mine.pct > state.themPct;
        var tie = mine.pct === state.themPct;
        if (lectureLabel()) hero.appendChild(el('p', 'qb-duel-line', lectureLabel()));
        var verdict = el('h1', 'qb-duel-verdict ' + (tie ? 'is-tie' : win ? 'is-win' : 'is-lose'), tie ? t('tie') : win ? t('win') : t('lose'));
        hero.appendChild(verdict);

        var myName = state.name || (state.lang === 'en' ? 'You' : 'إنت');
        var grid = el('div', 'qb-duel-grid');
        grid.appendChild(sideCard(myName, mine.pct, mine.got, mine.total, tie ? 'is-tie' : win ? 'is-win' : ''));
        grid.appendChild(el('div', 'qb-duel-vs', 'VS'));
        grid.appendChild(sideCard(themName(), state.themPct, state.themGot, state.themTotal, tie ? 'is-tie' : win ? '' : 'is-win'));
        wrap.appendChild(hero);
        wrap.appendChild(grid);
        var diff = Math.abs(mine.pct - state.themPct);
        wrap.appendChild(el('p', 'qb-duel-sub', tie
            ? t('tieSub')
            : t(win ? 'winSub' : 'loseSub', { n: themName(), d: diff })));

        var actions = el('div', 'qb-duel-actions');
        var again = el('button', 'qb-cta', t('again'));
        again.type = 'button';
        again.addEventListener('click', function () {
            var p = state.payload || {};
            var payload = {
                v: 1,
                s: p.s,
                k: p.k === 'exam' ? 'exam' : 'lec',
                n: state.name || (state.lang === 'en' ? 'Your friend' : 'صاحبك'),
                sc: mine.got,
                t: mine.total,
                p: mine.pct
            };
            if (payload.k === 'lec') { payload.l = p.l; payload.set = p.set || 'easy'; }
            var base;
            try { base = new URL('challenge.html', location.href).href.split('#')[0]; } catch (e) { base = SITE + 'challenge.html'; }
            state.link = base + '#d=' + b64urlEncode(JSON.stringify(payload));
            mount();
        });
        actions.appendChild(again);
        actions.appendChild(siteLink('qb-cta is-ghost', t('site')));
        wrap.appendChild(actions);

        if (state.link) {
            var box = el('div', 'qb-duel-linkbox');
            var input = el('input', 'qb-duel-input');
            input.type = 'text';
            input.readOnly = true;
            input.value = state.link;
            input.addEventListener('focus', function () { input.select(); });
            box.appendChild(input);
            var row = el('div', 'qb-duel-actions');
            var msg = el('p', 'qb-duel-msg', '');
            var copy = el('button', 'qb-btn is-primary', t('copy'));
            copy.type = 'button';
            copy.addEventListener('click', function () {
                copyText(state.link).then(function (ok) {
                    msg.className = 'qb-duel-msg' + (ok ? ' is-ok' : '');
                    msg.textContent = ok ? t('copied') : '';
                });
            });
            row.appendChild(copy);
            var wa = el('a', 'qb-btn', t('whatsapp'));
            wa.href = 'https://wa.me/?text=' + encodeURIComponent(t('shareText', {
                p: mine.pct, s: subjectName(state.subject)
            }) + ' ' + state.link);
            wa.target = '_blank';
            wa.rel = 'noopener';
            wa.style.textDecoration = 'none';
            row.appendChild(wa);
            box.appendChild(row);
            box.appendChild(msg);
            box.appendChild(el('p', 'qb-duel-note', t('linkNote')));
            wrap.appendChild(box);
        }
        return wrap;
    }

    function copyText(text) {
        return new Promise(function (resolve) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () { resolve(true); }, function () { resolve(legacyCopy(text)); });
            } else {
                resolve(legacyCopy(text));
            }
        });
    }

    function legacyCopy(text) {
        try {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '-1000px';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            var ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return ok;
        } catch (e) { return false; }
    }

    /* ── boot ───────────────────────────────────────────────────────────── */

    state.screen = resolve() ? 'intro' : 'bad';
    mount();

    window.addEventListener('hashchange', function () {
        state.screen = resolve() ? 'intro' : 'bad';
        state.idx = 0;
        state.picks = [];
        state.pick = null;
        state.link = '';
        mount();
    });
})();
