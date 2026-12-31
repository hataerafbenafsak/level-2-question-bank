/* شهادة إتمام + تحدَّ صاحبك — Level 2 question bank.
   Adds a completion certificate (PNG, drawn on a canvas) and a
   "challenge a friend" link to the exam result, the lecture result and the
   subject page. Everything is client-side; the challenge link carries only a
   name and a score. The app bundle itself is not touched. */
(function () {
    'use strict';

    var NAME_KEY = 'qb.cert.name.v1';
    var ROOT_ID = 'qb-awards-root';
    var SITE = 'https://hataerafbenafsak.github.io/level-2-question-bank/';

    var STR = {
        ar: {
            certBtn: 'استلم شهادتك',
            duelBtn: 'تحدَّ صاحبك',
            examTitle: 'خلصت امتحان {s}',
            examSub: 'تقدر تستلم شهادتك كصورة، أو تتحدى صاحبك على نفس الأسئلة.',
            lecTitle: 'خلصت {s}',
            lecSub: 'تحدى صاحبك على نفس الأسئلة، وتشوفوا نتيجتكم جنب بعض.',
            subjectTitle: 'شهادة إتمام {s}',
            subjectSub: 'امتحان المادة اتعمل — تقدر تستلم شهادتك كصورة، أو تتحدى صاحبك.',
            scoreLine: 'نتيجتك: {got} من {total} · {pct}%',
            nameTitle: 'اسمك على الشهادة',
            nameLead: 'اكتب اسمك زي ما تحب يظهر في الشهادة. بيتحفظ على الجهاز ده بس.',
            nameLabel: 'الاسم',
            namePlaceholder: 'مثال: أحمد وجيه',
            makeCert: 'اعمل الشهادة',
            certReady: 'شهادتك جاهزة',
            certLead: 'صورة PNG بحجم مناسب للمشاركة والطبع.',
            download: 'تحميل الصورة',
            share: 'مشاركة',
            duelTitle: 'تحدَّ صاحبك',
            duelLead: 'هيوصله لينك فيه اسمك ونتيجتك بس. يفتحه، يمتحن نفس الأسئلة، وتشوفوا نتيجتكم جنب بعض.',
            duelNameLabel: 'اسمك (اختياري)',
            duelNamePlaceholder: 'لو سبتها فاضية هيظهر «صاحبك»',
            makeLink: 'اعمل اللينك',
            copy: 'انسخ اللينك',
            whatsapp: 'ابعته على واتساب',
            copied: 'اتنسخ ✓',
            linkNote: 'اللينك فيه اسمك ودرجتك بس — مفيش إيميل ولا أي بيانات تانية.',
            waText: 'عملت {s} على بنك أسئلة Level 2 وجبت {pct}%. تقدر تغلبني؟',
            close: 'اقفل',
            errName: 'اكتب اسمك الأول.',
            errLink: 'مش عارف أعمل اللينك دلوقتي. جرّب تحديث الصفحة.',
            noScore: 'مش لاقي النتيجة على الصفحة دي.',
            certDate: 'التاريخ: {d}',
            certAward: 'لإتمام امتحان مادة',
            certPass: 'ناجح',
            certFail: 'محتاج مراجعة',
            certSite: 'بنك أسئلة Level 2'
        },
        en: {
            certBtn: 'Get your certificate',
            duelBtn: 'Challenge a friend',
            examTitle: 'You finished the {s} exam',
            examSub: 'Take your certificate as an image, or challenge a friend on the same questions.',
            lecTitle: 'You finished {s}',
            lecSub: 'Challenge a friend on the same questions and see your scores side by side.',
            subjectTitle: '{s} certificate',
            subjectSub: 'The subject exam is done — take your certificate as an image, or challenge a friend.',
            scoreLine: 'Your score: {got} of {total} · {pct}%',
            nameTitle: 'The name on your certificate',
            nameLead: 'Type the name you want on the certificate. It is saved on this device only.',
            nameLabel: 'Name',
            namePlaceholder: 'e.g. Ahmed Wageh',
            makeCert: 'Make the certificate',
            certReady: 'Your certificate is ready',
            certLead: 'A PNG image, sized for sharing and printing.',
            download: 'Download the image',
            share: 'Share',
            duelTitle: 'Challenge a friend',
            duelLead: 'They get a link with your name and score only. They open it, take the same questions, and you see both scores side by side.',
            duelNameLabel: 'Your name (optional)',
            duelNamePlaceholder: 'Leave it empty and it shows «صاحبك»',
            makeLink: 'Make the link',
            copy: 'Copy the link',
            whatsapp: 'Send on WhatsApp',
            copied: 'Copied ✓',
            linkNote: 'The link carries your name and score only — no email, no other data.',
            waText: 'I took the {s} exam on the Level 2 question bank and scored {pct}%. Can you beat me?',
            close: 'Close',
            errName: 'Type your name first.',
            errLink: 'Could not build the link right now. Try reloading the page.',
            noScore: 'No result found on this page.',
            certDate: 'Date: {d}',
            certAward: 'for completing the subject exam',
            certPass: 'Passed',
            certFail: 'Needs revision',
            certSite: 'Level 2 question bank'
        }
    };

    function t(key, lang, vars) {
        var s = (STR[lang] || STR.ar)[key] || STR.ar[key] || key;
        if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] == null ? m : vars[k]; });
        return s;
    }

    function clean(s) {
        return String(s || '').replace(/[\u2066-\u2069\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
    }

    function lsGet(key, def) {
        try { var v = localStorage.getItem(key); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
    }
    function lsSet(key, val) {
        try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }

    function lang() { return lsGet('qb.lang.v1', 'ar') === 'en' ? 'en' : 'ar'; }

    function pageInfo() {
        var h = '/';
        try { h = decodeURI((location.hash || '').replace(/^#/, '')) || '/'; } catch (e) { h = '/'; }
        var m = h.match(/^\/([^\/]+)\/exam\/?$/);
        if (m) return { kind: 'exam', subject: m[1] };
        m = h.match(/^\/([^\/]+)\/l\/([^\/]+)\/?$/);
        if (m) return { kind: 'lec', subject: m[1], lecture: m[2] };
        m = h.match(/^\/([^\/]+)\/?$/);
        if (m) return { kind: 'subject', subject: m[1] };
        return null;
    }

    function progAll() { return lsGet('qb.prog.v1', {}) || {}; }
    function progSubject(id) {
        var all = progAll();
        var p = all && all[id];
        return p && typeof p === 'object' ? p : { lec: {} };
    }

    function readResult() {
        var res = document.querySelector('.qb-result');
        if (!res) return null;
        var pctEl = res.querySelector('.qb-result-pct');
        var lineEl = res.querySelector('.qb-result-line');
        var pct = pctEl ? parseInt(clean(pctEl.textContent), 10) : null;
        var got = null, total = null;
        if (lineEl) {
            var nums = clean(lineEl.textContent).match(/\d+/g);
            if (nums && nums.length >= 2) { got = +nums[0]; total = +nums[1]; }
        }
        if (pct == null && got != null && total) pct = Math.round(got / total * 100);
        if (got == null && pct != null && total) got = Math.round(pct * total / 100);
        return { pct: pct, got: got, total: total, isExam: !!res.querySelector('.qb-report') };
    }

    function subjectNameFromDom() {
        var fact = document.querySelector('.qb-fact');
        var title = document.querySelector('.qb-title');
        var info = pageInfo();
        if (info && info.kind === 'subject') return clean(title && title.textContent) || clean(fact && fact.textContent);
        return clean(fact && fact.textContent) || clean(title && title.textContent);
    }

    function lectureTitleFromDom() {
        var title = document.querySelector('.qb-title');
        return clean(title && title.textContent);
    }

    /* ── payload for the challenge link ─────────────────────────────────── */

    function b64urlEncode(str) {
        var bytes = new TextEncoder().encode(str);
        var bin = '';
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    function b64urlDecode(s) {
        var b = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
        while (b.length % 4) b += '=';
        var bin = atob(b);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
    }

    function buildPayload(info, res, name, set) {
        var p = {
            v: 1,
            s: info.subject,
            k: info.kind === 'exam' ? 'exam' : 'lec',
            n: name,
            sc: res.got,
            t: res.total,
            p: res.pct
        };
        if (p.k === 'lec') { p.l = info.lecture; p.set = set || 'easy'; }
        return p;
    }

    function challengeBase() {
        try { return new URL('challenge.html', location.href).href.split('#')[0]; }
        catch (e) { return SITE + 'challenge.html'; }
    }

    function challengeUrl(payload) {
        return challengeBase() + '#d=' + b64urlEncode(JSON.stringify(payload));
    }

    /* ── modal plumbing ─────────────────────────────────────────────────── */

    function root() {
        var r = document.getElementById(ROOT_ID);
        if (r) return r;
        r = document.createElement('div');
        r.id = ROOT_ID;
        r.className = 'qb qb-awards-root';
        document.body.appendChild(r);
        return r;
    }

    function syncTheme(el) {
        var qb = document.querySelector('.qb[data-theme]');
        el.setAttribute('data-theme', (qb && qb.getAttribute('data-theme')) || 'light');
    }

    var openOverlay = null;

    function closeModal() {
        if (!openOverlay) return;
        if (openOverlay.parentNode) openOverlay.parentNode.removeChild(openOverlay);
        openOverlay = null;
        document.documentElement.style.overflow = '';
    }

    function openModal(build) {
        closeModal();
        var host = root();
        syncTheme(host);
        var L = lang();
        var overlay = document.createElement('div');
        overlay.className = 'qb-awards-overlay';
        overlay.setAttribute('dir', L === 'en' ? 'ltr' : 'rtl');
        overlay.setAttribute('lang', L === 'en' ? 'en' : 'ar');
        overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
        var modal = document.createElement('div');
        modal.className = 'qb-awards-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        var close = document.createElement('button');
        close.type = 'button';
        close.className = 'qb-awards-close';
        close.setAttribute('aria-label', t('close', L));
        close.innerHTML = '&#10005;';
        close.addEventListener('click', closeModal);
        modal.appendChild(close);
        build(modal);
        overlay.appendChild(modal);
        host.appendChild(overlay);
        openOverlay = overlay;
        document.documentElement.style.overflow = 'hidden';
        var first = modal.querySelector('input');
        if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 60);
        return modal;
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && openOverlay) closeModal();
    });

    /* ── certificate image ──────────────────────────────────────────────── */

    var SANS = '"IBM Plex Sans Arabic", ui-sans-serif, system-ui, sans-serif';
    var SERIF = '"Playfair Display", Georgia, serif';

    function fmtDate(lang) {
        var d = new Date();
        try {
            return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', {
                day: 'numeric', month: 'long', year: 'numeric'
            }).format(d);
        } catch (e) {
            return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
        }
    }

    function roundRect(g, x, y, w, h, r) {
        g.beginPath();
        g.moveTo(x + r, y);
        g.lineTo(x + w - r, y);
        g.quadraticCurveTo(x + w, y, x + w, y + r);
        g.lineTo(x + w, y + h - r);
        g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        g.lineTo(x + r, y + h);
        g.quadraticCurveTo(x, y + h, x, y + h - r);
        g.lineTo(x, y + r);
        g.quadraticCurveTo(x, y, x + r, y);
        g.closePath();
    }

    function loadFonts() {
        if (!document.fonts || !document.fonts.load) return Promise.resolve();
        return Promise.all([
            document.fonts.load('400 24px "IBM Plex Sans Arabic"'),
            document.fonts.load('600 24px "IBM Plex Sans Arabic"'),
            document.fonts.load('700 24px "IBM Plex Sans Arabic"'),
            document.fonts.load('400 30px "Playfair Display"'),
            document.fonts.load('italic 400 30px "Playfair Display"')
        ]).catch(function () {});
    }

    function drawCertificate(data) {
        var W = 1600, H = 1130;
        var cv = document.createElement('canvas');
        cv.width = W;
        cv.height = H;
        var g = cv.getContext('2d');
        var L = data.lang === 'en' ? 'en' : 'ar';
        var dir = L === 'en' ? 'ltr' : 'rtl';
        var cx = W / 2;

        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, W, H);
        var bg = g.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#f7f3ff');
        bg.addColorStop(.5, '#fdfaff');
        bg.addColorStop(1, '#fff4fa');
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);

        function glow(x, y, r, color) {
            var rg = g.createRadialGradient(x, y, 0, x, y, r);
            rg.addColorStop(0, color);
            rg.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = rg;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        glow(140, 80, 620, 'rgba(109,63,242,.20)');
        glow(1490, 1060, 640, 'rgba(224,71,154,.16)');
        glow(1420, 120, 430, 'rgba(18,165,148,.13)');

        var frame = g.createLinearGradient(0, 0, W, H);
        frame.addColorStop(0, '#6d3ff2');
        frame.addColorStop(.55, '#e0479a');
        frame.addColorStop(1, '#12a594');
        roundRect(g, 44, 44, W - 88, H - 88, 34);
        g.strokeStyle = frame;
        g.lineWidth = 3;
        g.stroke();
        roundRect(g, 62, 62, W - 124, H - 124, 26);
        g.strokeStyle = 'rgba(20,22,28,.10)';
        g.lineWidth = 1;
        g.stroke();

        function setText(size, weight, family, color) {
            g.font = weight + ' ' + size + 'px ' + family;
            g.fillStyle = color;
            g.textAlign = 'center';
            g.direction = dir;
            try { g.letterSpacing = '0px'; } catch (e) {}
        }

        function fit(str, maxW, size, weight, family) {
            g.font = weight + ' ' + size + 'px ' + family;
            while (g.measureText(str).width > maxW && size > 18) {
                size -= 2;
                g.font = weight + ' ' + size + 'px ' + family;
            }
            return size;
        }

        // top pill: site name
        var pill = t('certSite', L);
        setText(23, 600, SANS, '#6d3ff2');
        var pw = g.measureText(pill).width + 60;
        roundRect(g, cx - pw / 2, 92, pw, 54, 27);
        g.fillStyle = 'rgba(109,63,242,.10)';
        g.fill();
        g.strokeStyle = 'rgba(109,63,242,.22)';
        g.lineWidth = 1;
        g.stroke();
        g.textBaseline = 'middle';
        g.fillStyle = '#6d3ff2';
        g.fillText(pill, cx, 120);
        g.textBaseline = 'alphabetic';

        // title
        var title = L === 'en' ? 'Certificate of Completion' : 'شهادة إتمام';
        var tSize = L === 'en' ? 62 : 78;
        setText(tSize, 700, SANS, '#14161c');
        g.fillText(title, cx, 250);

        // awarded to
        setText(27, 400, SANS, '#4a5060');
        g.fillText(L === 'en' ? 'Awarded to' : 'تُمنح هذه الشهادة إلى', cx, 326);

        // name
        var name = String(data.name || '').trim() || (L === 'en' ? 'Your friend' : 'صاحبك');
        var nSize = fit(name, 1180, 72, 700, SANS);
        g.font = '700 ' + nSize + 'px ' + SANS;
        g.textAlign = 'center';
        g.direction = dir;
        var ng = g.createLinearGradient(cx - 420, 0, cx + 420, 0);
        ng.addColorStop(0, '#6d3ff2');
        ng.addColorStop(.5, '#a63fbf');
        ng.addColorStop(1, '#e0479a');
        g.fillStyle = ng;
        g.fillText(name, cx, 424);

        // divider with a diamond
        var dg = g.createLinearGradient(cx - 210, 0, cx + 210, 0);
        dg.addColorStop(0, 'rgba(109,63,242,0)');
        dg.addColorStop(.5, 'rgba(109,63,242,.55)');
        dg.addColorStop(1, 'rgba(109,63,242,0)');
        g.strokeStyle = dg;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(cx - 210, 486);
        g.lineTo(cx - 16, 486);
        g.moveTo(cx + 16, 486);
        g.lineTo(cx + 210, 486);
        g.stroke();
        g.save();
        g.translate(cx, 486);
        g.rotate(Math.PI / 4);
        g.fillStyle = '#e0479a';
        g.fillRect(-7, -7, 14, 14);
        g.restore();

        // subject
        setText(25, 400, SANS, '#6d7486');
        g.fillText(t('certAward', L), cx, 552);
        var subject = String(data.subject || '');
        var sSize = fit(subject, 1120, 46, 700, SANS);
        setText(sSize, 700, SANS, '#14161c');
        g.fillText(subject, cx, 612);

        // score badge
        var by = 750, br = 80;
        var ring = g.createLinearGradient(cx - br, by - br, cx + br, by + br);
        ring.addColorStop(0, '#6d3ff2');
        ring.addColorStop(.55, '#e0479a');
        ring.addColorStop(1, '#12a594');
        g.beginPath();
        g.arc(cx, by, br, 0, Math.PI * 2);
        g.strokeStyle = ring;
        g.lineWidth = 7;
        g.stroke();
        g.beginPath();
        g.arc(cx, by, br - 10, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,255,255,.94)';
        g.fill();
        setText(46, 700, SANS, '#14161c');
        g.textBaseline = 'middle';
        g.fillText(data.pct + '%', cx, by + 2);
        g.textBaseline = 'alphabetic';

        // score line
        var scoreTxt = L === 'en'
            ? 'Score ' + data.got + ' of ' + data.total
            : 'الدرجة ' + data.got + ' من ' + data.total;
        setText(27, 600, SANS, '#4a5060');
        g.fillText(scoreTxt, cx, 886);

        // verdict pill
        var passed = data.pct >= 70;
        var verdict = passed ? t('certPass', L) : t('certFail', L);
        setText(22, 600, SANS, passed ? '#12855b' : '#cf2f4b');
        var vw = g.measureText(verdict).width + 46;
        roundRect(g, cx - vw / 2, 908, vw, 46, 23);
        g.fillStyle = passed ? 'rgba(18,133,91,.10)' : 'rgba(207,47,75,.09)';
        g.fill();
        g.strokeStyle = passed ? 'rgba(18,133,91,.35)' : 'rgba(207,47,75,.30)';
        g.lineWidth = 1;
        g.stroke();
        g.textBaseline = 'middle';
        g.fillStyle = passed ? '#12855b' : '#cf2f4b';
        g.fillText(verdict, cx, 932);
        g.textBaseline = 'alphabetic';

        // date
        setText(22, 400, SANS, '#6d7486');
        g.fillText(t('certDate', L, { d: fmtDate(L) }), cx, 994);

        // credit line
        g.font = 'italic 400 31px ' + SERIF;
        g.fillStyle = '#3c3f52';
        g.textAlign = 'center';
        g.direction = 'ltr';
        g.fillText('Made by: Ahmed Wageh To (J)', cx, 1040);

        return cv;
    }

    function canvasToBlob(cv) {
        return new Promise(function (resolve) {
            if (cv.toBlob) cv.toBlob(function (b) { resolve(b); }, 'image/png');
            else {
                var data = cv.toDataURL('image/png').split(',')[1];
                var bin = atob(data);
                var arr = new Uint8Array(bin.length);
                for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
                resolve(new Blob([arr], { type: 'image/png' }));
            }
        });
    }

    function downloadBlob(blob, filename) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
            URL.revokeObjectURL(url);
            if (a.parentNode) a.parentNode.removeChild(a);
        }, 1500);
    }

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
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

    /* ── certificate modal ──────────────────────────────────────────────── */

    function openCertModal(info, res, subjectName) {
        var L = lang();
        var saved = String(lsGet(NAME_KEY, '') || '');
        openModal(function (modal) {
            modal.appendChild(el('h2', null, t('nameTitle', L)));
            modal.appendChild(el('p', 'qb-awards-lead', t('nameLead', L)));
            modal.appendChild(el('label', 'qb-awards-label', t('nameLabel', L)));
            var input = el('input', 'qb-awards-input');
            input.type = 'text';
            input.value = saved;
            input.maxLength = 40;
            input.placeholder = t('namePlaceholder', L);
            input.setAttribute('aria-label', t('nameLabel', L));
            modal.appendChild(input);
            var msg = el('p', 'qb-awards-msg', '');
            modal.appendChild(msg);
            var row = el('div', 'qb-awards-row');
            var go = el('button', 'qb-btn is-primary', t('makeCert', L));
            go.type = 'button';
            var cancel = el('button', 'qb-btn', t('close', L));
            cancel.type = 'button';
            cancel.addEventListener('click', closeModal);
            row.appendChild(go);
            row.appendChild(cancel);
            modal.appendChild(row);

            function fail(text) {
                msg.className = 'qb-awards-msg is-err';
                msg.textContent = text;
            }

            function make() {
                var name = String(input.value || '').replace(/\s+/g, ' ').trim();
                if (name.length < 2) { fail(t('errName', L)); input.focus(); return; }
                if (res.got == null || !res.total) { fail(t('noScore', L)); return; }
                lsSet(NAME_KEY, name);
                go.disabled = true;
                msg.className = 'qb-awards-msg';
                msg.textContent = '…';
                loadFonts().then(function () {
                    var cv = drawCertificate({
                        name: name, subject: subjectName,
                        got: res.got, total: res.total, pct: res.pct, lang: L
                    });
                    return canvasToBlob(cv);
                }).then(function (blob) {
                    showCertPreview(blob, info, res, name);
                }).catch(function () {
                    go.disabled = false;
                    fail(t('errLink', L));
                });
            }

            go.addEventListener('click', make);
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') { e.preventDefault(); make(); }
            });
        });
    }

    function showCertPreview(blob, info, res, name) {
        var L = lang();
        var url = URL.createObjectURL(blob);
        openModal(function (modal) {
            modal.classList.add('is-wide');
            modal.appendChild(el('h2', null, t('certReady', L)));
            modal.appendChild(el('p', 'qb-awards-lead', t('certLead', L)));
            var img = el('img', 'qb-awards-preview');
            img.src = url;
            img.alt = t('certReady', L);
            modal.appendChild(img);
            var row = el('div', 'qb-awards-row');
            var dl = el('button', 'qb-btn is-primary', t('download', L));
            dl.type = 'button';
            dl.addEventListener('click', function () {
                downloadBlob(blob, 'level-2-certificate-' + info.subject + '.png');
            });
            row.appendChild(dl);
            var file = null;
            try { file = new File([blob], 'level-2-certificate.png', { type: 'image/png' }); } catch (e) { file = null; }
            if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
                var sh = el('button', 'qb-btn', t('share', L));
                sh.type = 'button';
                sh.addEventListener('click', function () {
                    navigator.share({ files: [file], title: t('certReady', L) }).catch(function () {});
                });
                row.appendChild(sh);
            }
            var close = el('button', 'qb-btn', t('close', L));
            close.type = 'button';
            close.addEventListener('click', function () {
                closeModal();
                setTimeout(function () { URL.revokeObjectURL(url); }, 400);
            });
            row.appendChild(close);
            modal.appendChild(row);
        });
    }

    /* ── challenge modal ────────────────────────────────────────────────── */

    function openDuelModal(info, res, subjectName) {
        var L = lang();
        var saved = String(lsGet(NAME_KEY, '') || '');
        openModal(function (modal) {
            modal.appendChild(el('h2', null, t('duelTitle', L)));
            modal.appendChild(el('p', 'qb-awards-lead', t('duelLead', L)));
            modal.appendChild(el('label', 'qb-awards-label', t('duelNameLabel', L)));
            var input = el('input', 'qb-awards-input');
            input.type = 'text';
            input.value = saved;
            input.maxLength = 40;
            input.placeholder = t('duelNamePlaceholder', L);
            input.setAttribute('aria-label', t('duelNameLabel', L));
            modal.appendChild(input);
            var msg = el('p', 'qb-awards-msg', '');
            modal.appendChild(msg);
            var row = el('div', 'qb-awards-row');
            var go = el('button', 'qb-btn is-primary', t('makeLink', L));
            go.type = 'button';
            var cancel = el('button', 'qb-btn', t('close', L));
            cancel.type = 'button';
            cancel.addEventListener('click', closeModal);
            row.appendChild(go);
            row.appendChild(cancel);
            modal.appendChild(row);

            function make() {
                var name = String(input.value || '').replace(/\s+/g, ' ').trim();
                if (res.got == null || !res.total) {
                    msg.className = 'qb-awards-msg is-err';
                    msg.textContent = t('noScore', L);
                    return;
                }
                if (name.length > 1) lsSet(NAME_KEY, name);
                else name = L === 'en' ? 'Your friend' : 'صاحبك';
                var payload = buildPayload(info, res, name);
                showDuelLink(challengeUrl(payload), payload, subjectName);
            }

            go.addEventListener('click', make);
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') { e.preventDefault(); make(); }
            });
        });
    }

    function showDuelLink(url, payload, subjectName) {
        var L = lang();
        openModal(function (modal) {
            modal.appendChild(el('h2', null, t('duelTitle', L)));
            modal.appendChild(el('p', 'qb-awards-lead', t('duelLead', L)));
            var input = el('input', 'qb-awards-input is-link');
            input.type = 'text';
            input.value = url;
            input.readOnly = true;
            input.setAttribute('aria-label', 'link');
            input.addEventListener('focus', function () { input.select(); });
            modal.appendChild(input);
            var msg = el('p', 'qb-awards-msg', '');
            modal.appendChild(msg);
            var row = el('div', 'qb-awards-row');
            var copy = el('button', 'qb-btn is-primary', t('copy', L));
            copy.type = 'button';
            copy.addEventListener('click', function () {
                copyText(url).then(function (ok) {
                    msg.className = 'qb-awards-msg ' + (ok ? 'is-ok' : '');
                    msg.textContent = ok ? t('copied', L) : '';
                });
            });
            row.appendChild(copy);
            var wa = el('a', 'qb-btn', t('whatsapp', L));
            wa.href = 'https://wa.me/?text=' + encodeURIComponent(t('waText', L, { s: subjectName, pct: payload.p }) + ' ' + url);
            wa.target = '_blank';
            wa.rel = 'noopener';
            wa.style.textDecoration = 'none';
            row.appendChild(wa);
            var close = el('button', 'qb-btn', t('close', L));
            close.type = 'button';
            close.addEventListener('click', closeModal);
            row.appendChild(close);
            modal.appendChild(row);
            modal.appendChild(el('p', 'qb-awards-note', t('linkNote', L)));
        });
    }

    /* ── the block under a result / on the subject page ─────────────────── */

    function buildBlock(opts) {
        var L = lang();
        var wrap = el('section', 'qb-group qb-awards');
        var card = el('div', 'qb-awards-card');
        card.appendChild(el('span', 'qb-awards-glow'));
        var head = el('div', 'qb-awards-head');
        var icon = el('span', 'qb-awards-icon');
        icon.setAttribute('aria-hidden', 'true');
        icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 15.2a4.4 4.4 0 1 0 0-8.8 4.4 4.4 0 0 0 0 8.8Z" stroke="currentColor" stroke-width="1.7"/><path d="m8.9 14.3-1.3 6.2 4.4-2.4 4.4 2.4-1.3-6.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        var box = el('div');
        box.appendChild(el('h2', 'qb-awards-title', opts.title));
        box.appendChild(el('p', 'qb-awards-sub', opts.sub));
        if (opts.score) box.appendChild(el('p', 'qb-awards-score', opts.score));
        head.appendChild(icon);
        head.appendChild(box);
        card.appendChild(head);
        var actions = el('div', 'qb-awards-actions');
        if (opts.cert) {
            var b = el('button', 'qb-cta', t('certBtn', L));
            b.type = 'button';
            b.addEventListener('click', opts.cert);
            actions.appendChild(b);
        }
        if (opts.duel) {
            var d = el('button', 'qb-cta is-ghost', t('duelBtn', L));
            d.type = 'button';
            d.addEventListener('click', opts.duel);
            actions.appendChild(d);
        }
        card.appendChild(actions);
        wrap.appendChild(card);
        return wrap;
    }

    function removeBlock() {
        var old = document.querySelector('.qb-awards');
        if (old && old.parentNode) old.parentNode.removeChild(old);
    }

    function inject() {
        var info = pageInfo();
        var card = document.querySelector('.qb-card');
        if (!info || !card) { removeBlock(); return; }

        var L = lang();
        var res = readResult();
        var subjectName = subjectNameFromDom();
        var node = null;
        var key = '';

        if (info.kind === 'exam') {
            if (!res || !res.isExam || res.got == null || !res.total) { removeBlock(); return; }
            key = 'exam|' + info.subject + '|' + res.got + '/' + res.total + '|' + res.pct + '|' + L;
            node = buildBlock({
                title: t('examTitle', L, { s: subjectName }),
                sub: t('examSub', L),
                score: t('scoreLine', L, { got: res.got, total: res.total, pct: res.pct }),
                cert: function () { openCertModal(info, res, subjectName); },
                duel: function () { openDuelModal(info, res, subjectName); }
            });
        } else if (info.kind === 'lec') {
            if (!res || res.isExam || res.got == null || !res.total) { removeBlock(); return; }
            var prog = progSubject(info.subject);
            var set = (prog.lec && prog.lec[info.lecture] && prog.lec[info.lecture].lastSet) || 'easy';
            key = 'lec|' + info.subject + '|' + info.lecture + '|' + set + '|' + res.got + '/' + res.total + '|' + L;
            node = buildBlock({
                title: t('lecTitle', L, { s: lectureTitleFromDom() }),
                sub: t('lecSub', L),
                score: t('scoreLine', L, { got: res.got, total: res.total, pct: res.pct }),
                duel: function () { openDuelModal(info, res, subjectName); }
            });
        } else {
            var ps = progSubject(info.subject);
            if (!ps.exam || !ps.exam.total) { removeBlock(); return; }
            var pct = ps.exam.score || 0;
            var total = ps.exam.total;
            var got = Math.round(pct * total / 100);
            var examRes = { pct: pct, got: got, total: total, isExam: true };
            var examInfo = { kind: 'exam', subject: info.subject };
            key = 'subject|' + info.subject + '|' + pct + '/' + total + '|' + L;
            node = buildBlock({
                title: t('subjectTitle', L, { s: subjectName }),
                sub: t('subjectSub', L),
                score: t('scoreLine', L, { got: got, total: total, pct: pct }),
                cert: function () { openCertModal(examInfo, examRes, subjectName); },
                duel: function () { openDuelModal(examInfo, examRes, subjectName); }
            });
        }

        var existing = document.querySelector('.qb-awards');
        if (existing) {
            if (existing.getAttribute('data-key') === key) return;
            existing.parentNode.removeChild(existing);
        }
        node.setAttribute('data-key', key);
        var closing = card.querySelector('.qb-closing');
        if (closing && closing.parentNode === card) card.insertBefore(node, closing);
        else card.appendChild(node);
    }

    /* ── boot ───────────────────────────────────────────────────────────── */

    var queued = false;
    function schedule() {
        if (queued) return;
        queued = true;
        setTimeout(function () { queued = false; inject(); }, 70);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
    else schedule();

    window.addEventListener('hashchange', schedule);

    function watch() {
        try {
            new MutationObserver(schedule).observe(document.body, {
                childList: true, subtree: true, characterData: true
            });
        } catch (e) {}
    }

    // the toolbar toggles only swap text, so listen for the click as well
    document.addEventListener('click', function (e) {
        var node = e.target;
        while (node && node !== document) {
            if (node.classList && node.classList.contains('qb-toggle')) { schedule(); return; }
            node = node.parentNode;
        }
    }, true);
    if (document.body) watch();
    else document.addEventListener('DOMContentLoaded', watch);
})();
