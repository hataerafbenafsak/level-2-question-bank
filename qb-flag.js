/* زر «في مشكلة في السؤال ده؟» — Level 2 question bank.
   بيظهر تحت كل سؤال، بيفتح مربع صغير، وبيبعت الملاحظة للـApps Script
   اللي بيحفظها في تاب «ملاحظات الأسئلة» ويبعت إيميل تنبيه. */
(function () {
    'use strict';

    var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwF0cNNr4rcR-__c07iCgM-g-J4oBUadna4SEOMo0yLsgxfX1BA6nbbC5o9pVTSnaoB/exec';
    if (ENDPOINT.indexOf('https://script.google.com/') !== 0) return;

    var COOLDOWN_MS = 45 * 1000;
    var COOLDOWN_KEY = 'qbflag_last_sent';
    var THANKS = 'شكراً! وصلتنا الملاحظة.';

    var store = {};
    var nodes = {};

    function clean(s) {
        return String(s || '')
            .replace(/[\u2066-\u2069\u200e\u200f]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function firstNumber(s) {
        var m = String(s || '').match(/\d+/);
        return m ? m[0] : '';
    }

    function browserLabel() {
        var ua = navigator.userAgent || '';
        var name = 'متصفح غير معروف';
        var m;
        if ((m = ua.match(/Edg\/([\d.]+)/))) name = 'Edge ' + m[1];
        else if ((m = ua.match(/OPR\/([\d.]+)/))) name = 'Opera ' + m[1];
        else if ((m = ua.match(/Firefox\/([\d.]+)/))) name = 'Firefox ' + m[1];
        else if ((m = ua.match(/Chrome\/([\d.]+)/))) name = 'Chrome ' + m[1];
        else if ((m = ua.match(/Version\/([\d.]+).*Safari/))) name = 'Safari ' + m[1];
        var mobile = /Mobi|Android|iPhone|iPad/.test(ua) ? 'موبايل' : 'كمبيوتر';
        return name + ' — ' + mobile + ' ' + (window.innerWidth || 0) + 'px';
    }

    function pageContext() {
        var fact = document.querySelector('.qb-fact');
        var title = document.querySelector('.qb-title');
        return { subject: clean(fact && fact.textContent), lecture: clean(title && title.textContent) };
    }

    function questionOf(el) {
        var ctx = pageContext();
        var text = '';
        var number = '';

        if (el.classList.contains('qb-qcard')) {
            var q = el.querySelector('.qb-qtext');
            text = clean(q && q.textContent);
            var chip = el.parentNode && el.parentNode.querySelector
                ? el.parentNode.querySelector('.qb-qtop .qb-chip')
                : null;
            number = firstNumber(chip && chip.textContent);
        } else {
            var rq = el.querySelector('.qb-review-q');
            var raw = clean(rq && rq.textContent);
            number = firstNumber(raw);
            text = raw.replace(/^\d+\.\s*/, '');
        }

        return {
            subject: ctx.subject,
            lecture: ctx.lecture,
            qNumber: number,
            question: text
        };
    }

    function keyOf(info) {
        return info.subject + '|' + info.lecture + '|' + info.qNumber + '|' + info.question.slice(0, 90);
    }

    function build(info, key) {
        var state = store[key] || (store[key] = { open: false, note: '', msg: '', kind: '', busy: false });

        var wrap = document.createElement('div');
        wrap.className = 'qb-flag';

        var link = document.createElement('button');
        link.type = 'button';
        link.className = 'qb-flag-link';
        link.textContent = 'في مشكلة في السؤال ده؟';

        var panel = document.createElement('div');
        panel.className = 'qb-flag-panel';

        var note = document.createElement('textarea');
        note.className = 'qb-flag-note';
        note.rows = 2;
        note.maxLength = 1000;
        note.placeholder = 'اكتب المشكلة (اختياري)…';
        note.setAttribute('aria-label', 'ملاحظتك على السؤال');
        note.addEventListener('input', function () { state.note = note.value; });

        var hp = document.createElement('input');
        hp.className = 'qb-flag-hp';
        hp.type = 'text';
        hp.name = 'website';
        hp.tabIndex = -1;
        hp.autocomplete = 'off';
        hp.setAttribute('aria-hidden', 'true');

        var actions = document.createElement('div');
        actions.className = 'qb-flag-actions';

        var sendBtn = document.createElement('button');
        sendBtn.type = 'button';
        sendBtn.className = 'qb-flag-send';
        sendBtn.textContent = 'إرسال';

        var cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'qb-flag-cancel';
        cancelBtn.textContent = 'إلغاء';

        var msg = document.createElement('p');
        msg.className = 'qb-flag-msg';
        msg.setAttribute('role', 'status');
        msg.setAttribute('aria-live', 'polite');

        var node = {
            root: wrap,
            sync: function () {
                panel.hidden = !state.open;
                link.setAttribute('aria-expanded', state.open ? 'true' : 'false');
                if (note.value !== state.note) note.value = state.note;
                msg.textContent = state.msg || '';
                msg.className = 'qb-flag-msg' + (state.kind ? ' ' + state.kind : '');
                sendBtn.disabled = !!state.busy;
            }
        };

        function say(text, kind) {
            state.msg = text || '';
            state.kind = kind || '';
            node.sync();
        }

        function setOpen(open) {
            state.open = !!open;
            node.sync();
            if (state.open) note.focus();
        }

        link.addEventListener('click', function () { setOpen(!state.open); });
        cancelBtn.addEventListener('click', function () { setOpen(false); say(''); });

        sendBtn.addEventListener('click', function () {
            if (state.busy) return;

            var last = Number(window.localStorage.getItem(COOLDOWN_KEY) || 0);
            var wait = COOLDOWN_MS - (Date.now() - last);
            if (wait > 0) {
                say('استنى ' + Math.ceil(wait / 1000) + ' ثانية قبل ما تبعت تاني.', 'is-err');
                return;
            }

            state.busy = true;
            say('بيتبعت…', '');

            var payload = {
                type: 'question',
                subject: info.subject,
                lecture: info.lecture,
                qNumber: info.qNumber,
                question: info.question.slice(0, 200),
                note: note.value || '',
                page: location.href,
                browser: browserLabel(),
                hp: hp.value || ''
            };

            fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload)
            }).then(function (res) {
                return res.text();
            }).then(function (body) {
                state.busy = false;
                if (body && body.indexOf('"ok":true') !== -1) {
                    window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
                    state.note = '';
                    say(THANKS, 'is-ok');
                    setTimeout(function () {
                        if (state.msg === THANKS) {
                            state.open = false;
                            say('');
                        }
                    }, 2400);
                } else {
                    say('الإرسال مارجعش تمام. جرّب تاني بعد شوية.', 'is-err');
                }
            }).catch(function () {
                state.busy = false;
                say('مش عارف يتبعت دلوقتي. اتأكد من النت وجرّب تاني.', 'is-err');
            });
        });

        actions.appendChild(sendBtn);
        actions.appendChild(cancelBtn);
        panel.appendChild(note);
        panel.appendChild(hp);
        panel.appendChild(actions);
        panel.appendChild(msg);
        wrap.appendChild(link);
        wrap.appendChild(panel);

        node.sync();
        nodes[key] = node;
        return wrap;
    }

    function hosts() {
        var list = [];
        var cards = document.querySelectorAll('.qb-qcard');
        for (var i = 0; i < cards.length; i++) list.push(cards[i]);
        var reviews = document.querySelectorAll('.qb-review-item');
        for (var j = 0; j < reviews.length; j++) list.push(reviews[j]);
        return list;
    }

    function mount() {
        var list = hosts();
        for (var i = 0; i < list.length; i++) {
            var el = list[i];
            var info = questionOf(el);
            if (!info.question) continue;
            var key = keyOf(info);
            var existing = el.querySelector('.qb-flag');
            if (existing && existing.getAttribute('data-key') === key) {
                if (nodes[key] && nodes[key].root === existing) { nodes[key].sync(); }
                continue;
            }
            if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
            var node = build(info, key);
            node.setAttribute('data-key', key);
            el.appendChild(node);
        }
    }

    var queued = false;
    function schedule() {
        if (queued) return;
        queued = true;
        setTimeout(function () { queued = false; mount(); }, 60);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', schedule);
    } else {
        schedule();
    }

    var observer = new MutationObserver(schedule);
    function watch() {
        observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    }
    if (document.body) watch();
    else document.addEventListener('DOMContentLoaded', watch);

    window.addEventListener('hashchange', schedule);
})();
