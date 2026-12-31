/* اقتراحات — suggestion box for the Level 2 question bank.
   Renders above the credit line, saves every answer to a Google Sheet
   and emails a notification for each one. */
(function () {
    'use strict';

    var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwF0cNNr4rcR-__c07iCgM-g-J4oBUadna4SEOMo0yLsgxfX1BA6nbbC5o9pVTSnaoB/exec';
    if (ENDPOINT.indexOf('https://script.google.com/') !== 0) return;

    var draft = '';
    var sending = false;

    var COOLDOWN_MS = 60 * 1000;
    var COOLDOWN_KEY = 'qbsuggest_last_sent';

    function browserLabel() {
        var ua = navigator.userAgent || '';
        var name = 'متصفح غير معروف';
        var m;
        if ((m = ua.match(/Edg\/([\d.]+)/))) name = 'Edge ' + m[1];
        else if ((m = ua.match(/OPR\/([\d.]+)/))) name = 'Opera ' + m[1];
        else if ((m = ua.match(/Firefox\/([\d.]+)/))) name = 'Firefox ' + m[1];
        else if ((m = ua.match(/Chrome\/([\d.]+)/))) name = 'Chrome ' + m[1];
        else if ((m = ua.match(/Version\/([\d.]+).*Safari/))) name = 'Safari ' + m[1];
        var w = window.innerWidth || 0;
        var mobile = /Mobi|Android|iPhone|iPad/.test(ua) ? 'موبايل' : 'كمبيوتر';
        return name + ' — ' + mobile + ' ' + w + 'px';
    }

    function build() {
        var wrap = document.createElement('section');
        wrap.className = 'qb-group qb-suggest';

        var label = document.createElement('p');
        label.className = 'qb-glabel';
        label.textContent = 'اقتراحات';

        var card = document.createElement('div');
        card.className = 'qb-suggest-card';

        var glow = document.createElement('span');
        glow.className = 'qb-suggest-glow';
        glow.setAttribute('aria-hidden', 'true');

        var title = document.createElement('h2');
        title.className = 'qb-suggest-title';
        title.id = 'qb-suggest-title';
        title.textContent = 'إيه الحاجة اللي لو اتضافت للموقع هتفرق معاك فعلاً؟';

        var sub = document.createElement('p');
        sub.className = 'qb-suggest-sub';
        sub.textContent = 'لو شايف إضافة أو تعديل هيخلي الموقع أحسن ليك ولزمايلك، اكتبها هنا.';

        var input = document.createElement('textarea');
        input.className = 'qb-suggest-input';
        input.rows = 5;
        input.maxLength = 2000;
        input.placeholder = 'اكتب هنا…';
        input.value = draft;
        input.setAttribute('aria-label', 'اقتراحك');
        input.addEventListener('input', function () { draft = input.value; });

        var hp = document.createElement('input');
        hp.className = 'qb-suggest-hp';
        hp.type = 'text';
        hp.name = 'website';
        hp.tabIndex = -1;
        hp.autocomplete = 'off';
        hp.setAttribute('aria-hidden', 'true');

        var actions = document.createElement('div');
        actions.className = 'qb-suggest-actions';

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qb-cta qb-suggest-btn';
        btn.innerHTML = '<span>إرسال</span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

        var msg = document.createElement('p');
        msg.className = 'qb-suggest-msg';
        msg.setAttribute('role', 'status');
        msg.setAttribute('aria-live', 'polite');

        function say(text, kind) {
            msg.textContent = text;
            msg.className = 'qb-suggest-msg' + (kind ? ' ' + kind : '');
        }

        function send() {
            if (sending) return;
            var text = (input.value || '').trim();
            if (text.length < 3) {
                say('اكتب اقتراحك الأول.', 'is-err');
                input.focus();
                return;
            }

            var last = Number(window.localStorage.getItem(COOLDOWN_KEY) || 0);
            var wait = COOLDOWN_MS - (Date.now() - last);
            if (wait > 0) {
                say('استنى ' + Math.ceil(wait / 1000) + ' ثانية قبل ما تبعت تاني.', 'is-err');
                return;
            }
            sending = true;
            btn.disabled = true;
            say('بيتبعت…', '');

            var payload = {
                type: 'suggestion',
                suggestion: text,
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
                sending = false;
                btn.disabled = false;
                if (body && body.indexOf('"ok":true') !== -1) {
                    draft = '';
                    input.value = '';
                    window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
                    say('تم الإرسال، شكراً! اقتراحك وصل.', 'is-ok');
                } else {
                    say('الإرسال مارجعش تمام. جرّب تاني بعد شوية.', 'is-err');
                }
            }).catch(function () {
                sending = false;
                btn.disabled = false;
                say('مش عارف يتبعت دلوقتي. اتأكد من النت وجرّب تاني.', 'is-err');
            });
        }

        btn.addEventListener('click', send);

        actions.appendChild(btn);
        card.appendChild(glow);
        card.appendChild(title);
        card.appendChild(sub);
        card.appendChild(input);
        card.appendChild(hp);
        card.appendChild(actions);
        card.appendChild(msg);
        wrap.appendChild(label);
        wrap.appendChild(card);
        return wrap;
    }

    function mount() {
        var credit = document.querySelector('.qb-credit');
        if (!credit || !credit.parentNode) return false;
        if (credit.parentNode.querySelector('.qb-suggest')) return true;
        credit.parentNode.insertBefore(build(), credit);
        return true;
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

    var observer = new MutationObserver(function () {
        if (!document.querySelector('.qb-suggest')) schedule();
    });
    function watch() {
        observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    }
    if (document.body) watch();
    else document.addEventListener('DOMContentLoaded', watch);
})();
