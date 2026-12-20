/* تقيمي — أ. سعيد حسن
   Plain HTML/CSS/JS. Firebase for sign-in, data and files.
   The only thing you edit is FIREBASE_CONFIG below. Leave it empty to run in
   local demo mode (no server, everything stays in this browser). */

/* ============================== 1. CONFIG ============================== */
const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBwGJIYF84n9uO1z-9eJs58vgOHW1Js8z8",
    authDomain: "saeed-hassan-class.firebaseapp.com",
    projectId: "saeed-hassan-class",
    storageBucket: "saeed-hassan-class.firebasestorage.app",
    messagingSenderId: "323940241729",
    appId: "1:323940241729:web:7dfb4f11149f9d19c3d1c0"
};

/* ===== رفع الملفات على Cloudinary =====
   حط اسم الكلاود والبريست هنا (الاتنين فاضيين = الرفع مقفول، واللينك هو الطريق).
   البريست لازم يكون Unsigned من Cloudinary: Settings → Upload → Upload presets. */
const CLOUDINARY_CLOUD = "sy6dsim6";
const CLOUDINARY_PRESET = "venom_upload";
/* كل ملف بيترفع في الفولدر ده وبيتعلّم بالتاج ده، عشان تلاقيه بسهولة في حساب Cloudinary */
const CLOUDINARY_FOLDER = "taqimi/materials";
const CLOUDINARY_TAG = "taqimi";

/* Put your own Firebase Auth uid here (Authentication → Users → User UID).
   Any signed-in uid in this list is the teacher, without needing a document
   in Firestore. The users/{uid} role still works as a fallback. */
const TEACHER_UIDS = ["K3reTXbTawWKORSemZ2aQ1rGld2", "y1mkg6vNlfPL52q3zXei1C5pPDn1"];

/* ============================ 2. CONSTANTS ============================ */
const TEACHER = { name: 'أ. سعيد حسن', subject: 'لغة عربية', stage: 'المرحلة الثانوية' };

/* ===== اسم الموقع: غيّره من السطر ده وبس، وهو بيتغيّر في كل حاجة ===== */
const SITE = { name: 'تقيمي', owner: 'أ. سعيد حسن' };
const SKILLS = [
    { key: 'nahw', label: 'النحو والإعراب', short: 'نحو' },
    { key: 'balagha', label: 'البلاغة', short: 'بلاغة' },
    { key: 'adab', label: 'الأدب والنصوص', short: 'أدب' },
    { key: 'tabeer', label: 'التعبير والإنشاء', short: 'تعبير' },
    { key: 'qiraa', label: 'القراءة والفهم', short: 'قراءة' }
];
const LEVELS = ['ضعيف', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز'];
const STU_TYPES = ['عام', 'ثانوي عام', 'بكالوريا', 'أخرى'];
/* القايمتين دول بتوع المدرس: هو اللي بيضيف ويمسح، والافتراضي بيظهر لو لسه ماغيّرش حاجة */
function deptWord(n) { return n === 1 ? 'قسم واحد' : (n === 2 ? 'قسمين' : n + ' أقسام'); }
function stuWord(n) { return n === 1 ? 'طالب واحد' : (n === 2 ? 'طالبين' : n + ' طلاب'); }
function typeList() { return (S.types && S.types.length) ? S.types : STU_TYPES; }
function yearList() { return (S.years && S.years.length) ? S.years : YEARS; }
/* السنة الدراسية بتاعة القسم — القسم = سنة + نوع الطالب، وجواه مجموعات */
const YEARS = ['أولى ثانوي', 'ثانية ثانوي', 'ثالثة ثانوي'];
const KINDS = ['مذكرة', 'امتحان', 'نص', 'واجب', 'فيديو'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MARK_LABEL = { p: 'حاضر', a: 'غائب', l: 'متأخر', e: 'مستأذن' };
/* الضغط على الحالة بيلف بالترتيب ده، والرجوع لحاضر معناه مسح التسجيل */
const MARK_CYCLE = ['p', 'a', 'l', 'e'];
function nextMark(cur) {
    const i = MARK_CYCLE.indexOf(cur || 'p');
    const n = MARK_CYCLE[(i + 1) % MARK_CYCLE.length];
    return n === 'p' ? '' : n;
}
const STUDENT_LOGIN_DOMAIN = 'fasly.app';
const DEMO_TEACHER_CODE = '2026';
const DEMO_STUDENT_CODE = '1234';
const DEMO_PARENT_CODE = '5555';
const DEMO_ASSISTANT_CODE = '7777';

/* ============================== 3. UTILS ============================== */
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = (n) => (n < 10 ? '0' + n : String(n));
const iso = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const fromIso = (s) => { const p = String(s).split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); };
const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
const todayIso = () => iso(new Date());
const isWeekend = (d) => d.getDay() === 5 || d.getDay() === 6;
const longDate = (d) => DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
const shortDate = (s) => { if (!s) return ''; const d = fromIso(s); return d.getDate() + ' ' + MONTHS[d.getMonth()]; };
/* التاريخ كامل: اليوم + يوم الشهر + الشهر الميلادي + السنة */
const longDateFull = (d) => DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
const longDateFullIso = (iso) => (iso ? longDateFull(fromIso(iso)) : '');
function plural(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + few;
    return n + ' ' + many;
}
const studentsWord = (n) => plural(n, 'طالب واحد', 'طالبين', 'طلاب', 'طالب');
const groupsWord = (n) => plural(n, 'مجموعة واحدة', 'مجموعتين', 'مجموعات', 'مجموعة');
const sectionsWord = (n) => plural(n, 'قسم واحد', 'قسمين', 'أقسام', 'قسم');
function daysWord(n) {
    if (n === 1) return 'يوم واحد';
    if (n === 2) return 'يومين';
    if (n >= 3 && n <= 10) return n + ' أيام';
    return n + ' يوم';
}
function marksWord(n) {
    if (n === 1) return 'تسجيل واحد';
    if (n === 2) return 'تسجيلين';
    if (n >= 3 && n <= 10) return n + ' تسجيلات';
    return n + ' تسجيل';
}
const levelLabel = (v) => LEVELS[Math.max(1, Math.min(5, Math.round(v))) - 1];
const skillPct = (v) => Math.round(v * 20);
const uid = (p) => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const enc = (t) => encodeURIComponent(t);

function lessonDays(n, end) {
    const out = [];
    let c = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    while (out.length < n) { if (c.getDay() !== 5) out.push(new Date(c)); c = addDays(c, -1); }
    return out;
}

function classCode(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function randomCode() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i += 1) out += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    return out;
}

/* One shared student login per class, derived from the class code, so nobody
   creates accounts by hand. Every student signs in with the same class login and
   then picks their own name inside the app. */
/* كود دخول الطالب: ٨ حروف، من غير حروف بتتلخبط (0/O/1/I) */
const ENTRY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newEntryCode() {
    let out = '';
    for (let i = 0; i < 8; i++) out += ENTRY_ALPHABET.charAt(Math.floor(Math.random() * ENTRY_ALPHABET.length));
    return out;
}
function entryEmail(code) { return String(code).toUpperCase() + '@code.fasly.app'; }
/* الطالب بيدخل بالكود بس: كلمة السر بتتولد من الكود نفسه، ومحدش بيكتبها */
function entryPassword(code) { return 'fsk-' + String(code).toUpperCase() + '-taqimi'; }
function cleanEntryCode(raw) { return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); }

function studentEmail(classId, studentId) {
    return 's.' + String(classId).toLowerCase().replace(/[^a-z0-9]/g, '') + '.' +
        String(studentId).toLowerCase().replace(/[^a-z0-9]/g, '') + '@' + STUDENT_LOGIN_DOMAIN;
}

function normalizePhone(raw) {
    const d = String(raw || '').replace(/[^\d]/g, '');
    if (!d) return '';
    if (d.indexOf('00') === 0) return d.slice(2);
    if (d.charAt(0) === '0') return '20' + d.slice(1);
    return d;
}

/* ---- one student's whole record lives in one document ---- */
function gradesOf(st) { return Object.keys(st.grades || {}).map((k) => Object.assign({ key: k }, st.grades[k])); }
function gradePct(g) { return g.max > 0 ? (g.score / g.max) * 100 : 0; }

function studentAverage(st) {
    const gs = gradesOf(st);
    if (!gs.length) return null;
    return Math.round(gs.reduce((a, g) => a + gradePct(g), 0) / gs.length);
}

function classAverage(classId) {
    const roster = S.students.filter((s) => s.classId === classId);
    const all = roster.map((s) => studentAverage(s)).filter((v) => v !== null);
    if (!all.length) return null;
    return Math.round(all.reduce((a, b) => a + b, 0) / all.length);
}

function attendanceDates(classId) {
    const set = {};
    S.students.filter((s) => s.classId === classId).forEach((s) => {
        Object.keys(s.attendance || {}).forEach((d) => { set[d] = 1; });
    });
    return Object.keys(set).sort();
}

function studentAttendance(st) {
    const marks = st.attendance || {};
    let present = 0, absent = 0, late = 0, excused = 0, marked = 0;
    Object.keys(marks).forEach((d) => {
        const m = marks[d];
        if (!m) return;
        marked += 1;
        if (m === 'p') present += 1;
        else if (m === 'a') absent += 1;
        else if (m === 'e') excused += 1;
        else late += 1;
    });
    /* المستأذن مش بيتحسب لا حضور ولا غياب */
    const counted = marked - excused;
    const rate = counted === 0 ? 0 : Math.round(((present + late * 0.5) / counted) * 100);
    return { present, absent, late, excused, marked, rate };
}

/* نسبة الحضور مالهاش معنى قبل ما يبقى فيه يوم محسوب: بنعرض «—» مش 0٪ */
function attCounted(att) { return Math.max(0, (att.marked || 0) - (att.excused || 0)); }
function attLabel(att) { return attCounted(att) ? att.rate + '٪' : '—'; }
/* آخر تقييم = الأحدث بتاريخه، مش آخر واحد اتكتب */
function newestGrade(st) {
    const gs = gradesOf(st).map((g, i) => ({ g: g, i: i }));
    if (!gs.length) return null;
    gs.sort((a, b) => String(b.g.date || '').localeCompare(String(a.g.date || '')) || (a.i - b.i));
    return gs[0].g;
}

function dayRate(classId, date) {
    const roster = S.students.filter((s) => s.classId === classId);
    let marked = 0, present = 0;
    roster.forEach((s) => {
        const m = (s.attendance || {})[date];
        if (!m || m === 'e') return;
        marked += 1;
        if (m === 'p') present += 1; else if (m === 'l') present += 0.5;
    });
    return marked === 0 ? null : Math.round((present / marked) * 100);
}

function studentSkillPct(st) {
    const sk = (st && st.skills) || {};
    const vals = SKILLS.map((s) => Number(sk[s.key]) || 0).filter((v) => v > 0);
    if (!vals.length) return null;
    return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 20);
}

function classSkillAverages(classId) {
    const roster = S.students.filter((s) => s.classId === classId);
    return SKILLS.map((sk) => {
        const vals = roster.map((s) => Number((s.skills || {})[sk.key]) || 0).filter((v) => v > 0);
        const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
        return { key: sk.key, label: sk.label, short: sk.short, pct: Math.round(avg * 20) };
    });
}

function ranking(classId) {
    const rows = S.students.filter((s) => s.classId === classId).map((s) => {
        const average = studentAverage(s);
        const rate = studentAttendance(s).rate;
        const sk = studentSkillPct(s);
        const score = Math.round((average === null ? 0 : average) * 0.5 + rate * 0.25 + (sk === null ? 0 : sk) * 0.25);
        return { student: s, average, rate, skills: sk, score };
    });
    rows.sort((a, b) => b.score - a.score || a.student.name.localeCompare(b.student.name));
    return rows;
}

/* =============================== 4. SEED =============================== */
function rng(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const NAMES_A = ['أحمد محمود سيد', 'مريم عبد الرحمن', 'يوسف إبراهيم', 'سلمى طارق', 'عمر خالد', 'نور حسن', 'زياد مصطفى', 'حبيبة أيمن', 'كريم فتحي', 'ملك أشرف', 'علي سمير', 'جنى وليد'];
const NAMES_B = ['مصطفى عادل', 'رقية سامي', 'حمزة نبيل', 'لمار ياسر', 'أنس شريف', 'دعاء منير', 'مازن رأفت', 'هنا صابر'];
const CLASS_A = 'c-3a';
const CLASS_B = 'c-2b';

function buildSeed() {
    const days = lessonDays(12, new Date());
    const classes = [
        { id: CLASS_A, name: 'الصف الأول الثانوي — أ', subject: 'لغة عربية', stage: 'ثانوي' },
        { id: CLASS_B, name: 'الصف الثاني الثانوي — ب', subject: 'لغة عربية', stage: 'ثانوي' }
    ];
    const students = [];
    NAMES_A.forEach((name, i) => students.push({ id: CLASS_A + '-s' + (i + 1), classId: CLASS_A, name, phone: '010' + String(12000000 + i * 137), note: '', skills: {}, attendance: {}, grades: {} }));
    NAMES_B.forEach((name, i) => students.push({ id: CLASS_B + '-s' + (i + 1), classId: CLASS_B, name, phone: '011' + String(13000000 + i * 211), note: '', skills: {}, attendance: {}, grades: {} }));

    const random = rng(20261219);
    days.forEach((day, di) => {
        students.filter((s) => s.classId === CLASS_A).forEach((s) => {
            const r = random();
            let m = 'p';
            if (di === 0) m = r > 0.86 ? 'a' : r > 0.76 ? 'l' : 'p';
            else if (r > 0.9) m = 'a';
            else if (r > 0.82) m = 'l';
            s.attendance[iso(day)] = m;
        });
    });
    days.forEach((day) => {
        students.filter((s) => s.classId === CLASS_B).forEach((s) => {
            const r = random();
            s.attendance[iso(day)] = r > 0.88 ? 'a' : r > 0.8 ? 'l' : 'p';
        });
    });

    const when = iso(days[Math.min(4, days.length - 1)]);
    const setA = [{ title: 'امتحان النحو', max: 20 }, { title: 'تعبير الأسبوع', max: 10 }, { title: 'اختبار الأدب والنصوص', max: 15 }];
    const setB = [{ title: 'امتحان النحو', max: 20 }, { title: 'تعبير الأسبوع', max: 10 }];
    students.forEach((s, si) => {
        const list = s.classId === CLASS_A ? setA : setB;
        list.forEach((a, ai) => {
            const ratio = Math.min(1, 0.6 + ((si * 7 + ai * 3) % 12) / 34);
            s.grades[enc(a.title)] = { title: a.title, max: a.max, score: Math.round(ratio * a.max), date: when };
        });
    });

    const sr = rng(90417);
    const bias = { nahw: -1, balagha: -1, adab: 0, tabeer: 0, qiraa: 1 };
    students.forEach((s) => {
        const base = 2 + Math.floor(sr() * 3.6);
        SKILLS.forEach((sk) => {
            const drift = Math.floor(sr() * 3) - 1;
            s.skills[sk.key] = Math.max(1, Math.min(5, base + drift + (bias[sk.key] || 0)));
        });
    });

    return { classes, students, materials: [] };
}

/* ============================= 5. STORAGE ============================= */
const LS_KEY = 'fasly.v4';
let memoryStore = null;

function readLocal() {
    try { const raw = localStorage.getItem(LS_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return memoryStore; }
}
function writeLocal(v) {
    memoryStore = v;
    try { localStorage.setItem(LS_KEY, JSON.stringify(v)); return true; } catch (e) { return false; }
}
/* =============================== 6. API =============================== */
function loadScript(src) {
    return new Promise((res, rej) => {
        const el = document.createElement('script');
        el.src = src;
        el.onload = res;
        el.onerror = () => rej(new Error('تعذّر تحميل ' + src));
        document.head.appendChild(el);
    });
}

/* ---- local demo: everything in this browser, no server ---- */
const DemoApi = {
    mode: 'demo',
    store: null,

    async init() {
        this.store = readLocal() || buildSeed();
        if (!readLocal()) writeLocal(this.store);
    },
    persist() { writeLocal(this.store); },

    async signIn(door, code) {
        if (door === 'teacher') {
            if (String(code).trim() !== DEMO_TEACHER_CODE) throw new Error('الكود غلط. جرّب تاني.');
            return { uid: 'demo-teacher', role: 'teacher', classId: '' };
        }
        if (door === 'assistant') {
            if (String(code).trim() !== DEMO_ASSISTANT_CODE) throw new Error('الكود غلط. جرّب تاني.');
            return { uid: 'demo-assistant', role: 'assistant', classId: '', perms: { students: true, attendance: true, grades: true, files: true, sections: false, forum: false, delete: false }, name: 'مساعد' };
        }
        if (door === 'parent') {
            if (String(code).trim() !== DEMO_PARENT_CODE) throw new Error('الكود غلط. جرّب تاني.');
            const st = (this.store.students || [])[0] || null;
            return { uid: 'demo-parent', role: 'parent', classId: st ? st.classId : '', studentId: st ? st.id : '', name: 'ولي أمر' };
        }
        if (String(code).trim() !== DEMO_STUDENT_CODE) throw new Error('الكود غلط. جرّب تاني.');
        return { uid: 'demo-student', role: 'student', classId: '' };
    },
    async loadForParent() {
        S.classes = this.store.classes || [];
        S.students = this.store.students || [];
        S.materials = this.store.materials || [];
        S.boards = {};
        const st = S.students.find((x) => x.id === S.user.studentId) || S.students[0];
        const cls = S.classes.find((c) => c.id === S.user.classId) || S.classes[0];
        if (!st || !cls) return null;
        return buildParentSnapshot(st, cls);
    },
    async createParentAccount(email, password, name, classId, studentId) {
        this.store.parents = this.store.parents || {};
        this.store.parents[studentId] = { email: email, name: name || '' };
        this.persist();
        return 'demo-p-' + studentId;
    },
    async revokeParentAccount(classId, studentId) {
        if (this.store.parents) delete this.store.parents[studentId];
        this.persist();
    },
    async restoreParentAccount(uid, email, classId, studentId) {
        this.store.parents = this.store.parents || {};
        this.store.parents[studentId] = { email: email };
        this.persist();
    },
    async writeParentSnapshot(classId, studentId, payload) { /* demo: read live */ },
    async resetParentPassword(email) { return true; },
    async addReport(classId, studentId, rec) {
        const st = this.store.students.find((x) => x.id === studentId);
        if (!st) return;
        st.reports = (st.reports || []).concat([rec]);
        this.persist();
    },
    async addParentMsg(classId, studentId, text) {
        const st = this.store.students.find((x) => x.id === studentId);
        if (!st) return;
        st.parentMsgs = (st.parentMsgs || []).concat([{ t: text, at: new Date().toISOString() }]);
        this.persist();
    },
    async signOut() { },
    async studentByCode(code) {
        const c = cleanEntryCode(code);
        const st = this.store.students.find((s) => (s.entry || '') === c);
        return st ? { classId: st.classId, studentId: st.id, name: st.name } : null;
    },
    async signInStudentCode(code) {
        const hit = await this.studentByCode(code);
        if (!hit) throw new Error('الكود مش موجود.');
        return { uid: 'demo-s-' + hit.studentId, role: 'student', classId: hit.classId, studentId: hit.studentId };
    },
    async registerStudentCode(code) { return this.signInStudentCode(code); },
    async ensureEntryCode(classId, studentId) {
        const st = this.store.students.find((s) => s.id === studentId);
        if (!st) return '';
        if (!st.entry) { st.entry = newEntryCode(); this.persist(); }
        return st.entry;
    },
    async rotateEntryCode(classId, studentId) {
        const st = this.store.students.find((s) => s.id === studentId);
        if (!st) return '';
        st.entry = newEntryCode();
        this.persist();
        return st.entry;
    },

    async loadAll() {
        const s = this.store;
        return { classes: s.classes, students: s.students, materials: s.materials, boards: {} };
    },

    async addClass(rec) { this.store.classes.push(rec); this.persist(); },
    async updateClass(id, patch) {
        this.store.classes = this.store.classes.map((c) => (c.id === id ? Object.assign({}, c, patch) : c));
        this.persist();
    },
    async deleteClassKey(id, key, sub) {
        const c = this.store.classes.find((x) => x.id === id);
        if (!c) return;
        const next = Object.assign({}, c[key] || {});
        delete next[sub];
        this.store.classes = this.store.classes.map((x) => (x.id === id ? Object.assign({}, x, { [key]: next }) : x));
        this.persist();
    },
    async setClassKey(id, key, sub, val) {
        const c = this.store.classes.find((x) => x.id === id);
        if (!c) return;
        const next = Object.assign({}, c[key] || {});
        next[sub] = val;
        this.store.classes = this.store.classes.map((x) => (x.id === id ? Object.assign({}, x, { [key]: next }) : x));
        this.persist();
    },
    async removeClass(id) {
        this.store.classes = this.store.classes.filter((c) => c.id !== id);
        this.store.students = this.store.students.filter((s) => s.classId !== id);
        this.store.materials = this.store.materials.filter((m) => m.classId !== id);
        this.persist();
    },
    async addStudent(classId, rec) {
        const row = Object.assign({ classId }, rec);
        if (!row.entry) row.entry = newEntryCode();
        this.store.students.push(row);
        this.persist();
        return row.entry;
    },
    async updateStudent(classId, id, patch) {
        this.store.students = this.store.students.map((s) => (s.id === id ? Object.assign({}, s, patch) : s));
        this.persist();
    },
    async removeStudent(classId, id) {
        this.store.students = this.store.students.filter((s) => s.id !== id);
        this.persist();
    },
    async setMark(classId, studentId, date, mark) {
        const st = this.store.students.find((s) => s.id === studentId);
        if (!st) return;
        const next = Object.assign({}, st.attendance);
        if (!mark) delete next[date]; else next[date] = mark;
        st.attendance = next;
        this.persist();
    },
    async setHw(classId, studentId, date, val) {
        const st = this.store.students.find((s) => s.id === studentId);
        if (!st) return;
        const next = Object.assign({}, st.hw || {});
        if (!val) delete next[date]; else next[date] = val;
        st.hw = next;
        this.persist();
    },
    async clearScore(classId, studentId, title) {
        const cur = (this.store.students.find((x) => x.id === studentId) || {}).grades || {};
        const next = Object.assign({}, cur);
        delete next[enc(title)];
        await this.updateStudent(classId, studentId, { grades: next });
    },
    async setScore(classId, studentId, grade) {
        const st = this.store.students.find((s) => s.id === studentId);
        if (!st) return;
        st.grades = Object.assign({}, st.grades, { [enc(grade.title)]: grade });
        this.persist();
    },
    async addAssessment(classId, title, max, roster) {
        roster.forEach((st) => {
            st.grades = Object.assign({}, st.grades, { [enc(title)]: { title, max, score: 0, date: todayIso() } });
        });
        this.persist();
    },
    async removeAssessment(classId, title, roster) {
        roster.forEach((st) => { const g = Object.assign({}, st.grades); delete g[enc(title)]; st.grades = g; });
        this.persist();
    },
    async clearDay(classId, date, roster) {
        roster.forEach((st) => { const m = Object.assign({}, st.attendance); delete m[date]; st.attendance = m; });
        this.persist();
    },
    async setAccess(classId, studentId, patch) {
        const st = this.store.students.find((x) => x.id === studentId);
        if (!st) return;
        st.access = Object.assign({}, st.access || {}, patch);
        this.persist();
    },
    async setMaterialAudience(classId, id, aud) {
        this.store.materials = this.store.materials.map((m) => (m.id === id ? Object.assign({}, m, { audience: aud }) : m));
        this.persist();
    },
    async setBanned(classId, studentId, value) {
        const st = this.store.students.find((x) => x.id === studentId);
        if (st) { st.banned = value || null; this.persist(); }
    },
    async isBanned(classId, studentId) {
        const st = this.store.students.find((x) => x.id === studentId);
        return isBannedNow(st && st.banned);
    },
    async assertFreshCode() { /* demo: no old accounts */ },
    async loadTypes() { return Array.isArray(this.store.types) ? this.store.types : []; },
    async saveTypes(list) { this.store.types = list.slice(); this.persist(); },
    async loadYears() { return Array.isArray(this.store.years) ? this.store.years : []; },
    async saveYears(list) { this.store.years = list.slice(); this.persist(); },
    async listPosts() { return (this.store.posts || []).slice().sort((a, b) => (a.ts < b.ts ? 1 : -1)); },
    async addPost(text, user) {
        this.store.posts = this.store.posts || [];
        this.store.posts.push({ id: 'p' + Date.now(), text: text, authorUid: user.uid, authorName: user.name || '', role: user.role, ts: new Date().toISOString() });
        this.persist();
    },
    async removePost(id) {
        this.store.posts = (this.store.posts || []).filter((p) => p.id !== id);
        this.store.replies = this.store.replies || {};
        delete this.store.replies[id];
        this.persist();
    },
    async listReplies(postId) {
        this.store.replies = this.store.replies || {};
        return (this.store.replies[postId] || []).slice().sort((a, b) => (a.ts > b.ts ? 1 : -1));
    },
    async addReply(postId, text, user) {
        this.store.replies = this.store.replies || {};
        this.store.replies[postId] = this.store.replies[postId] || [];
        this.store.replies[postId].push({ id: 'r' + Date.now(), text: text, authorUid: user.uid, authorName: user.name || '', role: user.role, ts: new Date().toISOString() });
        this.persist();
    },
    async removeReply(postId, replyId) {
        this.store.replies = this.store.replies || {};
        this.store.replies[postId] = (this.store.replies[postId] || []).filter((r) => r.id !== replyId);
        this.persist();
    },
    async listAssistants() { return this.store.assistants || []; },
    async createAssistant(email, password, perms, name) {
        this.store.assistants = this.store.assistants || [];
        this.store.assistants.push({ uid: 'demo-a-' + Date.now(), email: email, name: name || '', perms: perms });
        this.persist();
        return true;
    },
    async updateAssistant(uid, patch) {
        const list = this.store.assistants || [];
        const a = list.find((x) => x.uid === uid);
        if (a) Object.assign(a, patch);
        this.persist();
    },
    async setAssistantPassword() { return true; },
    async sendAssistantReset() { return true; },
    async removeAssistant(uid) {
        this.store.assistants = (this.store.assistants || []).filter((a) => a.uid !== uid);
        this.persist();
    },
    async setSkill(classId, studentId, key, level) {
        const st = this.store.students.find((s) => s.id === studentId);
        if (!st) return;
        st.skills = Object.assign({}, st.skills, { [key]: level });
        this.persist();
    },
    async addMaterial(classId, rec) { this.store.materials.push(Object.assign({ classId }, rec)); this.persist(); },
    async removeMaterial(classId, id) { this.store.materials = this.store.materials.filter((m) => m.id !== id); this.persist(); },
    async uploadFile(file) { return { url: URL.createObjectURL(file), path: '' }; },
    async writeBoard() { /* derived locally in demo mode */ },
    async resetAll() { this.store = { classes: [], students: [], materials: [] }; this.persist(); },
    async resetSection(key) {
        const ids = this.store.classes.filter((c) => deptKeyOf(c) === key).map((c) => c.id);
        this.store.classes = this.store.classes.filter((c) => ids.indexOf(c.id) < 0);
        this.store.students = this.store.students.filter((s) => ids.indexOf(s.classId) < 0);
        this.store.materials = this.store.materials.filter((m) => ids.indexOf(m.classId) < 0);
        this.persist();
    }
};

/* ---- Firebase ----
   classes/{classId}                          { name, subject, stage, roster: { studentId: name } }
   classes/{classId}/grades/{studentId}       { items: { <title>: {title,max,score,date} } }
   classes/{classId}/attendance/{studentId}   { marks: { <date>: p|a|l } }
   classes/{classId}/skills/{studentId}       { levels: { <skill>: 1..5 } }
   classes/{classId}/notes/{studentId}        { text }
   classes/{classId}/contact/{studentId}      { phone }
   classes/{classId}/materials/{id}           { title, url, kind, storagePath }
   classes/{classId}/board/current            { rows: [{id,name,score}] }
   users/{uid}                                { role, classId, studentId }
   Every per-student document is keyed by the studentId, which is what the rules test. */
const FirebaseApi = {
    mode: 'firebase',
    db: null,
    auth: null,
    storage: null,
    storageLoading: null,

    /* ملف التطبيق لازم ينزل الأول، وبعده الدخول والبيانات ينزلوا مع بعض مش ورا بعض.
       ملف التخزين مش بينزل هنا خالص: بنجيبه وقت الحاجة بس (ensureStorage). */
    async init() {
        const v = '10.12.2';
        const base = 'https://www.gstatic.com/firebasejs/' + v + '/';
        const ready = () => !!(window.firebase && firebase.auth && firebase.firestore);
        /* الصفحة بتنزّل الملفات التلاتة مع بعض من أول لحظة (سكربتات async في index.html).
           هنا بنستناها بس، ولو ماوصلتش في الوقت بننزّلها بنفسنا زي الأول. */
        if (!ready() && window.__fbSdkTags) {
            const t0 = Date.now();
            while (!ready() && Date.now() - t0 < 9000) {
                await new Promise((r) => setTimeout(r, 40));
            }
        }
        if (!ready()) {
            if (!window.firebase) await loadScript(base + 'firebase-app-compat.js');
            await Promise.all([
                (window.firebase && firebase.auth) ? null : loadScript(base + 'firebase-auth-compat.js'),
                (window.firebase && firebase.firestore) ? null : loadScript(base + 'firebase-firestore-compat.js')
            ]);
        }
        firebase.initializeApp(FIREBASE_CONFIG);
        this.auth = firebase.auth();
        this.db = firebase.firestore();
        /* تخزين محلي: البيانات والتسجيل بيفضلوا على الجهاز والكتابة بتترفع لما النت يرجع */
        try { await this.db.enablePersistence({ synchronizeTabs: true }); }
        catch (e) { /* التخزين المحلي مش متاح (تاب مفتوح تاني أو متصفح قديم) — التطبيق بيكمل عادي */ }
    },
    async ensureStorage() {
        if (this.storage) return this.storage;
        if (!this.storageLoading) {
            const url = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage-compat.js';
            this.storageLoading = loadScript(url).then(() => {
                this.storage = firebase.storage();
                return this.storage;
            }).catch((e) => { this.storageLoading = null; throw e; });
        }
        return this.storageLoading;
    },

    col(classId, sub) { return this.db.collection('classes').doc(classId).collection(sub); },

    async resolveProfile(uid) {
        if (TEACHER_UIDS.indexOf(uid) >= 0) return { uid: uid, role: 'teacher', classId: '' };
        const doc = await this.db.collection('users').doc(uid).get();
        if (!doc.exists) return null;
        const p = doc.data();
        if (p.revoked) return null;
        return { uid: uid, role: p.role, classId: p.classId || '', studentId: p.studentId || '', perms: p.perms || {}, name: p.name || '' };
    },

    async signIn(door, email, password) {
        const cred = await this.auth.signInWithEmailAndPassword(String(email).trim(), password);
        const profile = await this.resolveProfile(cred.user.uid);
        if (!profile) {
            await this.auth.signOut();
            throw new Error('الحساب ده مش متسجل في التطبيق. كلّم المدرس.');
        }
        if (door === 'teacher' && profile.role !== 'teacher') {
            await this.auth.signOut();
            throw new Error('ده مش حساب مدرس. ادخل من بابه.');
        }
        if (door === 'assistant' && profile.role !== 'assistant') {
            await this.auth.signOut();
            throw new Error('ده مش حساب مساعد.');
        }
        if (door === 'student' && profile.role !== 'student') {
            await this.auth.signOut();
            throw new Error(profile.role === 'parent' ? 'ده حساب ولي أمر. ادخل من باب ولي الأمر.' : 'ده حساب مدرس. ادخل من باب المدرس.');
        }
        if (door === 'parent' && profile.role !== 'parent') {
            await this.auth.signOut();
            throw new Error('ده مش حساب ولي أمر. ادخل من باب ولي الأمر.');
        }
        return profile;
    },

    async signOut() { await this.auth.signOut(); },

    /* الكود الشخصي هو المفتاح: بيقرأ مستند واحد بس قبل ما الطالب يكون له حساب */
    async studentByCode(code) {
        const c = cleanEntryCode(code);
        if (c.length < 6) return null;
        const doc = await this.db.collection('codes').doc(c).get();
        if (!doc.exists) return null;
        const d = doc.data();
        return { classId: d.classId, studentId: d.studentId, name: d.name || '' };
    },

    async signInStudentCode(code) {
        const c = cleanEntryCode(code);
        const hit = await this.studentByCode(c);
        if (!hit) throw new Error('الكود مش موجود. خد الكود من المدرس.');
        const email = entryEmail(c);
        const pw = entryPassword(c);
        const out = (uid) => ({ uid: uid, role: 'student', classId: hit.classId, studentId: hit.studentId });
        try {
            const cred = await this.auth.signInWithEmailAndPassword(email, pw);
            return out(cred.user.uid);
        } catch (e) {
            const code2 = (e && e.code) || '';
            if (code2 === 'auth/network-request-failed') throw e;
            if (code2 === 'auth/user-not-found' || code2 === 'auth/invalid-credential' || code2 === 'auth/invalid-login-credentials' || code2 === 'auth/wrong-password') {
                try {
                    const cred = await this.auth.createUserWithEmailAndPassword(email, pw);
                    await this.db.collection('users').doc(cred.user.uid).set({ role: 'student', classId: hit.classId, studentId: hit.studentId, code: c });
                    return out(cred.user.uid);
                } catch (e2) {
                    if (e2 && e2.code === 'auth/email-already-in-use') throw new Error('الكود ده مش راضي يفتح. اطلب من المدرس كود جديد.');
                    throw e2;
                }
            }
            throw e;
        }
    },

    async registerStudentCode(code) { return this.signInStudentCode(code); },

    /* المدرس بيعمل كود الطالب وقت الإضافة، وده بيضمن وجوده للطلبة القدام */
    /* الكود بيتخزن في contact/{studentId} — مش في مستند القسم،
       عشان الطالب ما يقدرش يقرا كود زميله ويدخل مكانه */
    async ensureEntryCode(classId, studentId, name) {
        const mine = S.students.find((x) => x.id === studentId);
        if (mine && mine.entry) return mine.entry;
        const co = await this.col(classId, 'contact').doc(studentId).get();
        const have = co.exists ? (co.data().code || '') : '';
        if (have) {
            try { await this.db.collection('codes').doc(have).set({ classId: classId, studentId: studentId, name: name || '' }); } catch (e) { /* staff only */ }
            return have;
        }
        let legacy = '';
        try {
            const doc = await this.db.collection('classes').doc(classId).get();
            legacy = doc.exists ? ((doc.data().entry || {})[studentId] || '') : '';
        } catch (e) { legacy = ''; }
        const code = legacy || newEntryCode();
        /* الكود يتكتب مرة واحدة: لو الكتابة فشلت منرميش كود مش محفوظ،
           عشان مايتغيرش كل رندر ويبقى للطالب كودين */
        try {
            await this.col(classId, 'contact').doc(studentId).set({ code: code }, { merge: true });
        } catch (e) {
            throw new Error('مش قادر أحفظ الكود. جرّب تاني.');
        }
        /* كود الدخول هو اللي الطالب بيدخل بيه: لو مش اتقيد في codes الطالب مش هيقدر يدخل،
           فبنحاول تاني وبعدين بنقول للمدرس بصراحة */
        const codeDoc = { classId: classId, studentId: studentId, name: name || '' };
        try { await this.db.collection('codes').doc(code).set(codeDoc); }
        catch (e1) {
            try { await this.db.collection('codes').doc(code).set(codeDoc); }
            catch (e2) { throw new Error('كود الطالب اتسجل، بس مش عارف أفعّله للدخول. جرّب «كوده» تاني بعد شوية.'); }
        }
        if (mine) mine.entry = code;
        return code;
    },
    async rotateEntryCode(classId, studentId, name) {
        const co = await this.col(classId, 'contact').doc(studentId).get();
        let old = co.exists ? (co.data().code || '') : '';
        if (!old) {
            try {
                const doc = await this.db.collection('classes').doc(classId).get();
                old = doc.exists ? ((doc.data().entry || {})[studentId] || '') : '';
            } catch (e) { old = ''; }
        }
        const code = newEntryCode();
        await this.col(classId, 'contact').doc(studentId).set({ code: code }, { merge: true });
        await this.db.collection('codes').doc(code).set({ classId: classId, studentId: studentId, name: name || '' });
        if (old && old !== code) { try { await this.db.collection('codes').doc(old).delete(); } catch (e) { /* gone */ } }
        return code;
    },

    /* a student account may only read its own rows, so it never queries a
       collection: it fetches its own documents by id */
    async loadForStudent() {
        const cid = S.user.classId;
        const sid = S.user.studentId;
        const cd = await this.db.collection('classes').doc(cid).get();
        const cls = Object.assign({ id: cd.id }, cd.data() || {});
        /* كل قراءة لوحدها: لو قاعدة الأمان منعت حاجة، الطالب يكمل بالباقي
           بدل ما الصفحة كلها تقع برسالة صلاحيات */
        const soft = async (p) => { try { return await p; } catch (e) { return null; } };
        const [gr, at, sk, no, co, mt, bd, ac, hm] = await Promise.all([
            soft(this.col(cid, 'grades').doc(sid).get()),
            soft(this.col(cid, 'attendance').doc(sid).get()),
            soft(this.col(cid, 'skills').doc(sid).get()),
            soft(this.col(cid, 'notes').doc(sid).get()),
            soft(this.col(cid, 'contact').doc(sid).get()),
            soft(this.col(cid, 'materials').get()),
            soft(this.col(cid, 'board').doc('current').get()),
            soft(this.col(cid, 'access').doc(sid).get()),
            soft(this.col(cid, 'homework').doc(sid).get())
        ]);
        const name = (cls.roster || {})[sid] || 'طالب';
        const D = (x) => (x && x.exists ? (x.data() || {}) : {});
        const student = {
            id: sid, classId: cid, name: name,
            phone: D(co).phone || '',
            note: D(no).text || '',
            parentMsgs: D(no).pmsgs || [],
            reports: D(no).reps || [],
            skills: D(sk).levels || {},
            attendance: D(at).marks || {},
            hw: D(hm).marks || {},
            grades: D(gr).items || {},
            access: D(ac) || {},
            type: D(co).type || '',
            sphone: D(co).sphone || '',
            banned: (cls.banned || {})[sid] || null
        };
        const materials = [];
        if (mt && mt.forEach) mt.forEach((d) => materials.push(Object.assign({ id: d.id, classId: cid }, d.data())));
        const boards = {};
        if (bd && bd.exists) boards[cid] = bd.data().rows || [];
        return { classes: [cls], students: [student], materials: materials, boards: boards };
    },

    async loadAll() {
        if (S.user && S.user.role === 'student') return this.loadForStudent();
        const cs = await this.db.collection('classes').get();
        const classes = [];
        const materials = [];
        const boards = {};
        const students = [];

        await Promise.all(cs.docs.map(async (cd) => {
            const cls = Object.assign({ id: cd.id }, cd.data());
            classes.push(cls);
            const [gr, at, sk, no, co, mt, bd, ac, hm] = await Promise.all([
                this.col(cls.id, 'grades').get(),
                this.col(cls.id, 'attendance').get(),
                this.col(cls.id, 'skills').get(),
                this.col(cls.id, 'notes').get(),
                this.col(cls.id, 'contact').get(),
                this.col(cls.id, 'materials').get(),
                this.col(cls.id, 'board').doc('current').get(),
                this.col(cls.id, 'access').get(),
                this.col(cls.id, 'homework').get()
            ]);
            const byId = {};
            const touch = (id) => { byId[id] = byId[id] || { id: id, classId: cls.id, name: '', phone: '', note: '', skills: {}, attendance: {}, grades: {} }; return byId[id]; };
            const roster = cls.roster || {};
            const entry = cls.entry || {};
            const banned = cls.banned || {};
            Object.keys(roster).forEach((sid) => { touch(sid).name = roster[sid]; });
            Object.keys(roster).forEach((sid) => { touch(sid).entry = entry[sid] || ''; });
            Object.keys(banned).forEach((sid) => { touch(sid).banned = banned[sid] || null; });
            gr.forEach((d) => { touch(d.id).grades = d.data().items || {}; });
            at.forEach((d) => { touch(d.id).attendance = d.data().marks || {}; });
            hm.forEach((d) => { touch(d.id).hw = d.data().marks || {}; });
            sk.forEach((d) => { touch(d.id).skills = d.data().levels || {}; });
            no.forEach((d) => { touch(d.id).note = d.data().text || ''; touch(d.id).parentMsgs = d.data().pmsgs || []; touch(d.id).reports = d.data().reps || []; });
            co.forEach((d) => {
                touch(d.id).phone = d.data().phone || '';
                touch(d.id).sphone = d.data().sphone || '';
                touch(d.id).type = d.data().type || '';
                touch(d.id).paid = d.data().paid === true;
                if (d.data().code) touch(d.id).entry = d.data().code;
            });
            await migrateLegacyCodes(this, cls, co.docs, byId);
            ac.forEach((d) => { touch(d.id).access = d.data() || {}; });
            Object.keys(byId).forEach((k) => { if (!byId[k].name) byId[k].name = 'طالب'; students.push(byId[k]); });
            mt.forEach((d) => materials.push(Object.assign({ id: d.id, classId: cls.id }, d.data())));
            if (bd.exists) boards[cls.id] = bd.data().rows || [];
        }));

        return { classes, students, materials, boards };
    },

    async addClass(rec) {
        const patch = Object.assign({}, rec);
        delete patch.id;
        await this.db.collection('classes').doc(rec.id).set(patch);
    },
    async updateClass(id, patch) {
        const clean = Object.assign({}, patch);
        delete clean.id;
        delete clean.code;
        await this.db.collection('classes').doc(id).set(clean, { merge: true });
    },
    /* set(merge) بيدمج الخرايط، فمسح مفتاح جوه خريطة محتاج FieldValue.delete */
    async deleteClassKey(id, key, sub) {
        await this.db.collection('classes').doc(id).set(
            { [key]: { [sub]: firebase.firestore.FieldValue.delete() } }, { merge: true });
    },
    async setClassKey(id, key, sub, val) {
        await this.db.collection('classes').doc(id).set({ [key]: { [sub]: val } }, { merge: true });
    },
    async removeClass(id) {
        const subs = ['grades', 'attendance', 'skills', 'notes', 'contact', 'access', 'materials', 'board', 'homework'];
        for (const sub of subs) {
            const snap = await this.col(id, sub).get();
            const batch = this.db.batch();
            snap.forEach((d) => batch.delete(d.ref));
            if (!snap.empty) await batch.commit();
        }
        await this.db.collection('classes').doc(id).delete();
    },
    async addStudent(classId, rec) {
        const ref = this.db.collection('classes').doc(classId);
        await ref.set({ roster: { [rec.id]: rec.name } }, { merge: true });
        const extra = {};
        if (rec.phone) extra.phone = rec.phone;
        if (rec.sphone) extra.sphone = rec.sphone;
        if (rec.type) extra.type = rec.type;
        if (Object.keys(extra).length) await this.col(classId, 'contact').doc(rec.id).set(extra, { merge: true });
        if (rec.note) await this.col(classId, 'notes').doc(rec.id).set({ text: rec.note });
        const code = newEntryCode();
        await ref.set({ entry: { [rec.id]: code } }, { merge: true });
        await this.db.collection('codes').doc(code).set({ classId: classId, studentId: rec.id, name: rec.name });
        return code;
    },
    async updateStudent(classId, id, patch) {
        if (patch.name) await this.db.collection('classes').doc(classId).set({ roster: { [id]: patch.name } }, { merge: true });
        if (typeof patch.phone === 'string') await this.col(classId, 'contact').doc(id).set({ phone: patch.phone }, { merge: true });
        if (typeof patch.sphone === 'string') await this.col(classId, 'contact').doc(id).set({ sphone: patch.sphone }, { merge: true });
        if (typeof patch.type === 'string') await this.col(classId, 'contact').doc(id).set({ type: patch.type }, { merge: true });
        if (typeof patch.paid === 'boolean') await this.col(classId, 'contact').doc(id).set({ paid: patch.paid }, { merge: true });
        if (typeof patch.note === 'string') await this.col(classId, 'notes').doc(id).set({ text: patch.note }, { merge: true });
    },
    async removeStudent(classId, id) {
        const doc = await this.db.collection('classes').doc(classId).get();
        const data = doc.exists ? doc.data() : {};
        const roster = data.roster || {};
        const entry = data.entry || {};
        const code = entry[id];
        let contactCode = '';
        try { const c = await this.col(classId, 'contact').doc(id).get(); contactCode = c.exists ? (c.data().code || '') : ''; } catch (e) { contactCode = ''; }
        const banned = data.banned || {};
        const del = firebase.firestore.FieldValue.delete();
        /* مهم: الكتابة بـ merge بتعمل دمج للخرايط، فحذف المفتاح من الأوبجكت المحلي
           مش بيمسحه من الدوكيومنت. لازم FieldValue.delete() للمفتاح نفسه. */
        const patch = { roster: { [id]: del }, entry: { [id]: del } };
        if (banned[id] !== undefined) { patch.banned = { [id]: del }; }
        await this.db.collection('classes').doc(classId).set(patch, { merge: true });
        if (code) { try { await this.db.collection('codes').doc(code).delete(); } catch (e) { /* gone */ } }
        if (contactCode && contactCode !== code) { try { await this.db.collection('codes').doc(contactCode).delete(); } catch (e) { /* gone */ } }
        const parentRec = (data.parents || {})[id];
        if (parentRec) {
            const archive = Object.assign({}, data.parentArchive || {});
            if (parentRec.email) archive[emailKey(parentRec.email)] = { uid: parentRec.uid || '', email: parentRec.email };
            try { await this.db.collection('classes').doc(classId).set({ parents: { [id]: del }, parentArchive: archive }, { merge: true }); } catch (e) { /* keep */ }
            if (parentRec.uid) { try { await this.db.collection('users').doc(parentRec.uid).set({ role: 'parent', revoked: true }, { merge: true }); } catch (e) { /* keep */ } }
        }
        for (const sub of ['grades', 'attendance', 'skills', 'notes', 'contact', 'parents', 'homework', 'access']) {
            try { await this.col(classId, sub).doc(id).delete(); } catch (e) { /* nothing there */ }
        }
    },
    async setMark(classId, studentId, date, mark) {
        const val = mark ? mark : firebase.firestore.FieldValue.delete();
        await this.col(classId, 'attendance').doc(studentId).set({ marks: { [date]: val } }, { merge: true });
    },
    async setHw(classId, studentId, date, val) {
        const v = val ? val : firebase.firestore.FieldValue.delete();
        await this.col(classId, 'homework').doc(studentId).set({ marks: { [date]: v } }, { merge: true });
    },
    async clearDay(classId, date, roster) {
        const batch = this.db.batch();
        const del = firebase.firestore.FieldValue.delete();
        roster.forEach((st) => {
            batch.set(this.col(classId, 'attendance').doc(st.id), { marks: { [date]: del } }, { merge: true });
        });
        if (roster.length) await batch.commit();
    },
    async removeAssessment(classId, title, roster) {
        const batch = this.db.batch();
        const del = firebase.firestore.FieldValue.delete();
        roster.forEach((st) => {
            batch.set(this.col(classId, 'grades').doc(st.id), { items: { [enc(title)]: del } }, { merge: true });
        });
        if (roster.length) await batch.commit();
    },
    async setAccess(classId, studentId, patch) {
        await this.col(classId, 'access').doc(studentId).set(patch, { merge: true });
    },
    async setMaterialAudience(classId, id, aud) {
        await this.col(classId, 'materials').doc(id).set({ audience: aud }, { merge: true });
    },
    async setBanned(classId, studentId, value) {
        const val = value ? value : firebase.firestore.FieldValue.delete();
        await this.db.collection('classes').doc(classId).set({ banned: { [studentId]: val } }, { merge: true });
    },
    async loadTypes() {
        const uid = (this.auth.currentUser && this.auth.currentUser.uid) || '';
        if (!uid) return [];
        const d = await this.db.collection('users').doc(uid).get();
        const list = d.exists ? d.data().types : null;
        return Array.isArray(list) ? list : [];
    },
    async saveTypes(list) {
        const uid = (this.auth.currentUser && this.auth.currentUser.uid) || '';
        if (!uid) return;
        await this.db.collection('users').doc(uid).set({ types: list }, { merge: true });
    },
    async loadYears() {
        const uid = (this.auth.currentUser && this.auth.currentUser.uid) || '';
        if (!uid) return [];
        const d = await this.db.collection('users').doc(uid).get();
        const list = d.exists ? d.data().years : null;
        return Array.isArray(list) ? list : [];
    },
    async saveYears(list) {
        const uid = (this.auth.currentUser && this.auth.currentUser.uid) || '';
        if (!uid) return;
        await this.db.collection('users').doc(uid).set({ years: list }, { merge: true });
    },
    async isBanned(classId, studentId) {
        const doc = await this.db.collection('classes').doc(classId).get();
        const banned = (doc.exists && doc.data().banned) || {};
        return isBannedNow(banned[studentId]);
    },
    /* كود الطالب لما يتغيّر، الحساب القديم بيبقى بكوده القديم.
       بنقارن كود الحساب بالكود الحالي في contact/{studentId}، ولو مختلف بنخرّجه. */
    async assertFreshCode(profile) {
        if (!profile || profile.role !== 'student' || !profile.classId || !profile.studentId) return;
        const uid = profile.uid || (this.auth.currentUser && this.auth.currentUser.uid) || '';
        if (!uid) return;
        let mine = '';
        try {
            const me = await this.db.collection('users').doc(uid).get();
            mine = me.exists ? cleanEntryCode(me.data().code || '') : '';
        } catch (e) { return; }
        if (!mine) return;
        let cur = '';
        try {
            const co = await this.col(profile.classId, 'contact').doc(profile.studentId).get();
            cur = co.exists ? cleanEntryCode(co.data().code || '') : '';
        } catch (e) { return; }
        if (cur && cur !== mine) {
            try { await this.auth.signOut(); } catch (e) { /* already out */ }
            throw new Error('الكود ده قديم. خد الكود الجديد من المدرس.');
        }
    },
    /* ===== ولي الأمر ===== */
    async loadForParent() {
        const cid = S.user.classId, sid = S.user.studentId;
        if (!cid || !sid) return null;
        const d = await this.col(cid, 'parents').doc(sid).get();
        return d.exists ? d.data() : null;
    },
    async createParentAccount(email, password, name, classId, studentId) {
        const second = firebase.initializeApp(FIREBASE_CONFIG, 'parent-maker-' + Date.now());
        try {
            const cred = await second.auth().createUserWithEmailAndPassword(String(email).trim(), password);
            const uid = cred.user.uid;
            await this.db.collection('users').doc(uid).set({ role: 'parent', classId: classId, studentId: studentId, name: name || '' });
            return uid;
        } finally { try { await second.delete(); } catch (e) { /* already gone */ } }
    },
    /* بنقفل الحساب بدل ما نمسحه: حساب Firebase ما ينفعش يتمسح من المتصفح،
       ولو مسحنا مستنده بس الإيميل يفضل محجوز وما ينفعش يتعمل تاني */
    async revokeParentAccount(classId, studentId, uid) {
        try { await this.col(classId, 'parents').doc(studentId).delete(); } catch (e) { /* nothing */ }
        if (uid) {
            try { await this.db.collection('users').doc(uid).set({ role: 'parent', revoked: true }, { merge: true }); } catch (e) { /* nothing */ }
        }
    },
    async restoreParentAccount(uid, email, classId, studentId, name) {
        await this.db.collection('users').doc(uid).set({
            role: 'parent', classId: classId, studentId: studentId, name: name || '', revoked: false
        }, { merge: true });
        try { await this.auth.sendPasswordResetEmail(String(email).trim()); } catch (e) { /* optional */ }
    },
    async writeParentSnapshot(classId, studentId, payload) {
        await this.col(classId, 'parents').doc(studentId).set(payload, { merge: true });
    },
    async resetParentPassword(email) {
        await this.auth.sendPasswordResetEmail(String(email).trim());
    },
    async addReport(classId, studentId, rec) {
        await this.col(classId, 'notes').doc(studentId).set({ reps: firebase.firestore.FieldValue.arrayUnion(rec) }, { merge: true });
    },
    async addParentMsg(classId, studentId, text) {
        const msg = { t: text, at: new Date().toISOString() };
        await this.col(classId, 'notes').doc(studentId).set({ pmsgs: firebase.firestore.FieldValue.arrayUnion(msg) }, { merge: true });
    },

    async listPosts() {
        const snap = await this.db.collection('forum').orderBy('ts', 'desc').limit(50).get();
        return snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
    },
    async addPost(text, user) {
        await this.db.collection('forum').add({
            text: text, authorUid: user.uid, authorName: user.name || '',
            role: user.role, ts: new Date().toISOString()
        });
    },
    async removePost(id) { await this.db.collection('forum').doc(id).delete(); },
    async listReplies(postId) {
        const snap = await this.db.collection('forum').doc(postId).collection('replies').orderBy('ts', 'asc').limit(100).get();
        return snap.docs.map((d) => Object.assign({ id: d.id }, d.data()));
    },
    async addReply(postId, text, user) {
        await this.db.collection('forum').doc(postId).collection('replies').add({
            text: text, authorUid: user.uid, authorName: user.name || '', role: user.role, ts: new Date().toISOString()
        });
    },
    async removeReply(postId, replyId) {
        await this.db.collection('forum').doc(postId).collection('replies').doc(replyId).delete();
    },
    async listAssistants() {
        const snap = await this.db.collection('users').where('role', '==', 'assistant').get();
        return snap.docs.map((d) => Object.assign({ uid: d.id }, d.data()));
    },
    /* الحساب بيتعمل على تطبيق Firebase تاني، عشان جلسة المدرس ماتتأثرش */
    async createAssistant(email, password, perms, name) {
        const second = firebase.initializeApp(FIREBASE_CONFIG, 'assistant-maker-' + Date.now());
        try {
            const cred = await second.auth().createUserWithEmailAndPassword(String(email).trim(), password);
            await this.db.collection('users').doc(cred.user.uid).set({ role: 'assistant', perms: perms, name: name || '' });
            return cred.user.uid;
        } finally {
            try { await second.delete(); } catch (e) { /* already gone */ }
        }
    },
    async removeAssistant(uid) {
        await this.db.collection('users').doc(uid).delete();
    },
    /* تعديل مساعد موجود: الاسم والصلاحيات على طول، وكلمة السر لو المدرس عارف الحالية */
    async updateAssistant(uid, patch) {
        await this.db.collection('users').doc(uid).set(patch, { merge: true });
    },
    async setAssistantPassword(email, currentPass, newPass) {
        const second = firebase.initializeApp(FIREBASE_CONFIG, 'assistant-pass-' + Date.now());
        try {
            const cred = await second.auth().signInWithEmailAndPassword(String(email).trim(), String(currentPass));
            await cred.user.updatePassword(String(newPass));
            await second.auth().signOut();
            return true;
        } finally {
            try { await second.delete(); } catch (e) { /* already gone */ }
        }
    },
    async sendAssistantReset(email) {
        await firebase.auth().sendPasswordResetEmail(String(email).trim());
        return true;
    },
    async setScore(classId, studentId, grade) {
        await this.col(classId, 'grades').doc(studentId).set({ items: { [enc(grade.title)]: grade } }, { merge: true });
    },
    async clearScore(classId, studentId, title) {
        /* مسح الدرجة لازم FieldValue.delete للمفتاح، وإلا set(merge) بيسيبه */
        await this.col(classId, 'grades').doc(studentId).set(
            { items: { [enc(title)]: firebase.firestore.FieldValue.delete() } }, { merge: true });
    },
    async addAssessment(classId, title, max, roster) {
        const batch = this.db.batch();
        roster.forEach((st) => {
            batch.set(this.col(classId, 'grades').doc(st.id),
                { items: { [enc(title)]: { title: title, max: max, score: 0, date: todayIso() } } }, { merge: true });
        });
        await batch.commit();
    },
    async setSkill(classId, studentId, key, level) {
        await this.col(classId, 'skills').doc(studentId).set({ levels: { [key]: level } }, { merge: true });
    },
    async addMaterial(classId, rec) {
        const patch = Object.assign({}, rec);
        delete patch.id;
        delete patch.classId;
        await this.col(classId, 'materials').doc(rec.id).set(patch);
    },
    async removeMaterial(classId, id) {
        const ref = this.col(classId, 'materials').doc(id);
        const doc = await ref.get();
        const data = doc.exists ? (doc.data() || {}) : {};
        const path = data.storagePath || '';
        /* ملف Cloudinary: مسحه محتاج توقيع، فبنشيل السجل بس وساكتين */
        if (path && !data.publicId) {
            try { const st = await this.ensureStorage(); await st.ref(path).delete(); } catch (e) { /* already gone */ }
        }
        await ref.delete();
    },
    async uploadFile(file, classId) {
        const path = 'materials/' + classId + '/' + Date.now() + '-' + file.name.replace(/[^\w.\-]+/g, '_');
        const st = await this.ensureStorage();
        const ref = st.ref(path);
        await ref.put(file, { contentType: file.type || 'application/pdf' });
        return { url: await ref.getDownloadURL(), path: path };
    },
    async writeBoard(classId, rows) {
        await this.col(classId, 'board').doc('current').set({ rows: rows, updatedAt: new Date().toISOString() });
    },
    /* مسح قسم واحد بس: مجموعاته وكل حاجة تحتها */
    async resetSection(key) {
        const cs = await this.db.collection('classes').get();
        const mine = cs.docs.filter((d) => deptKeyOf(Object.assign({ id: d.id }, d.data())) === key);
        for (const cd of mine) { await this.removeClass(cd.id); }
        return mine.length;
    },
    async resetAll() {
        const snap = await this.db.collection('classes').get();
        for (const d of snap.docs) { await this.removeClass(d.id); }
    }
};

/* نقل أكواد الطلبة من مستند القسم القديم لمستند contact بتاع كل طالب.
   بنكتب كل الأكواد الأول، وبعد ما كلهم ينجحوا بنشيل الخريطة القديمة.
   لو أي كتابة فشلت، الخريطة بتفضل زي ما هي، ومفيش كود بيضيع، والمرة الجاية بتكمل.
   دخول الطالب نفسه مش بيعتمد على النقل ده: بيدخل من codes/{code} زي ما هو. */
async function migrateLegacyCodes(api, cls, contactDocs, byId) {
    const legacy = cls.entry || {};
    const ids = Object.keys(legacy).filter((sid) => legacy[sid]);
    if (!ids.length) return 'nothing';
    Object.keys(legacy).forEach((sid) => {
        if (byId[sid] && !byId[sid].entry) byId[sid].entry = legacy[sid];
    });
    if (!S.user || S.user.role !== 'teacher') return 'skipped';
    const have = {};
    (contactDocs || []).forEach((d) => { if (d.data().code) have[d.id] = d.data().code; });
    let allOk = true;
    for (let i = 0; i < ids.length; i += 1) {
        const sid = ids[i];
        const code = cleanEntryCode(legacy[sid]);
        if (!code) { allOk = false; continue; }
        /* 1) الأهم: مستند codes/{code} هو اللي الطالب بيدخل بيه، فبيتكتب الأول.
              لو حصل قطع في النص، الطالب لسه بيدخل والكود القديم لسه في مكانه. */
        try {
            const ref = api.db.collection('codes').doc(code);
            const got = await ref.get();
            if (!got.exists) {
                await ref.set({ classId: cls.id, studentId: sid, name: (byId[sid] && byId[sid].name) || '' });
            } else if ((got.data().studentId || '') !== sid) {
                allOk = false; /* الكود ده محجوز لطالب تاني: مانلمسوش */
            }
        } catch (e) { allOk = false; }
        /* 2) نسخة الطالب في contact/{sid} */
        if (!have[sid]) {
            try { await api.col(cls.id, 'contact').doc(sid).set({ code: code }, { merge: true }); }
            catch (e) { allOk = false; }
        }
    }
    if (!allOk) return 'partial';
    try {
        await api.db.collection('classes').doc(cls.id).set({ entry: firebase.firestore.FieldValue.delete() }, { merge: true });
    } catch (e) { return 'kept'; }
    return 'moved';
}

const ApiCore = FIREBASE_CONFIG.apiKey ? FirebaseApi : DemoApi;
/* الكتابة بتمر من هنا: لو النت قاطع بتتحفظ على الجهاز وتروح لوحدها لما يرجع */
const Api = offlineApi(ApiCore);

/* ==================== أوفلاين: طابور الكتابة ومؤشر الحالة ==================== */
const Q_KEY = 'fasly.q';
let Q = [];
let Q_STUCK = 0;      /* عمليات السيرفر رفضها: بنوقف ونعدّها بدل ما نرميها في السلة */
let Q_STUCK_AT = 0;
let Q_BUSY = false;
let Q_FLASH = 0;
let SW_NEW = '';

function offlineNow() { return (typeof navigator !== 'undefined') && navigator.onLine === false; }
function isNetError(e) {
    if (offlineNow()) return true;
    const raw = String((e && (e.code || e.message)) || '') + ' ' + String((e && e.message) || '');
    return /unavailable|offline|network|net::|timeout|deadline|failed to get document|client is offline/i.test(raw);
}
function qLoad() {
    try { const v = JSON.parse(localStorage.getItem(Q_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function qSave() { try { localStorage.setItem(Q_KEY, JSON.stringify(Q)); } catch (e) { /* ignore */ } }
function qKey(name, args) {
    if (name === 'setMark' || name === 'setHw') return name + '|' + args[0] + '|' + args[1] + '|' + args[2];
    if (name === 'setScore') return name + '|' + args[0] + '|' + args[1] + '|' + ((args[2] && args[2].title) || '');
    return name + '|' + Date.now() + '|' + Math.random().toString(36).slice(2, 7);
}
function qAdd(name, args) {
    const k = qKey(name, args);
    const at = Q.findIndex((x) => x.k === k);
    const row = { k: k, n: name, a: args, t: Date.now() };
    if (at >= 0) Q[at] = row; else Q.push(row);
    qSave();
    syncPill();
}
function qDrop(k) { Q = Q.filter((x) => x.k !== k); qSave(); syncPill(); }

async function queuedWrite(core, name, args) {
    if (offlineNow()) {
        /* بنسجّل النية الأول، وبعدين بنحاول نكتب (لو الكتابة اترفضت بتفضل في الطابور) */
        qAdd(name, args);
        try { await core[name].apply(core, args); } catch (e) { /* هتتبعت لما النت يرجع */ }
        return;
    }
    try { return await core[name].apply(core, args); }
    catch (e) { if (isNetError(e)) { qAdd(name, args); return; } throw e; }
}

function offlineApi(core) {
    const WRITES = ['setMark', 'setHw', 'clearDay', 'setScore', 'addAssessment', 'removeAssessment', 'addPost', 'removePost'];
    return new Proxy(core, {
        get(t, k) {
            if (WRITES.indexOf(k) >= 0) return function () { return queuedWrite(t, k, Array.prototype.slice.call(arguments)); };
            const v = t[k];
            return typeof v === 'function' ? v.bind(t) : v;
        }
    });
}

async function qDrain() {
    if (Q_BUSY || offlineNow()) { syncPill(); return; }
    if (!Q.length) { syncPill(); return; }
    Q_BUSY = true;
    const rows = Q.slice();
    for (const it of rows) {
        try { await ApiCore[it.n].apply(ApiCore, it.a); qDrop(it.k); }
        catch (e) {
            if (isNetError(e)) break;
            /* مش مشكلة نت: السيرفر رفض العملية. بنوقف بدل ما نرمي الباقي في السلة،
               وبنعدّ اللي اتوقف عشان يبان للمدرس */
            Q_STUCK += 1; Q_STUCK_AT = Date.now();
            break;
        }
    }
    /* بنستنى السيرفر يخلص اللي في إيده كمان قبل ما نقول «اترفع» */
    try {
        if (ApiCore.db && typeof ApiCore.db.waitForPendingWrites === 'function') await ApiCore.db.waitForPendingWrites();
    } catch (e) { /* ignore */ }
    Q_BUSY = false;
    if (!Q.length && !Q_STUCK) { Q_FLASH = Date.now(); syncPill(); setTimeout(syncPill, 4400); }
    else if (!Q.length) { syncPill(); }
    else syncPill();
}

/* مؤشر صغير تحت: النت قاطع، ولا فيه حاجة لسه ما اترفعتش، ولا كله وصل */
function syncPill() {
    if (typeof document === 'undefined' || !document.body) return;
    let el = document.getElementById('f-net');
    if (!el) {
        el = document.createElement('div');
        el.id = 'f-net';
        el.setAttribute('aria-live', 'polite');
        document.body.appendChild(el);
    }
    const off = offlineNow();
    const n = Q.length;
    const justSynced = Q_FLASH && (Date.now() - Q_FLASH) < 4400;
    let cls = 'f-net';
    let text = '';
    if (off) { cls += ' is-on is-off'; text = 'مفيش نت'; }
    else if (Q_STUCK) { cls += ' is-on is-off'; text = Q_STUCK + ' تغيير مش اترفع'; }
    else if (n) { cls += ' is-on is-sync'; text = 'بيترفع'; }
    else if (justSynced) { cls += ' is-on is-ok'; text = 'اترفع ✓'; }
    if (SW_NEW) cls += ' is-on is-new';
    el.className = cls;
    el.innerHTML = (text ? '<span>' + esc(text) + '</span>' : '') +
        (SW_NEW ? '<button type="button" class="f-net-btn" data-net="reload">حدّث</button>' : '');
}

if (typeof window !== 'undefined') {
    window.addEventListener('online', () => { syncPill(); qDrain(); });
    window.addEventListener('offline', () => { syncPill(); });
    /* النسخة الجديدة بتوصل من صفحة الدخول (index.html) بعد ما تتأكد إن فيه نسخة قديمة شغالة */
    window.onSwNew = (b) => { SW_NEW = String(b || '1'); syncPill(); };
    if (window.__swNewBuild) { SW_NEW = String(window.__swNewBuild); }
    document.addEventListener('click', (ev) => {
        const b = ev.target && ev.target.closest ? ev.target.closest('[data-net]') : null;
        if (!b) return;
        if (b.getAttribute('data-net') === 'reload') { SW_NEW = ''; location.reload(); }
    });
    Q = qLoad();
}
/* =============================== 7. STATE ============================== */
const PREFS_KEY = 'fasly.prefs';
const S = {
    booting: true,
    user: null,
    classes: [], students: [], materials: [], boards: {},
    classId: '', studentId: '', route: '/',
    busy: false, err: '',
    door: '', ui: {}
};

function savePrefs() {
    try {
        const cur = currentClass();
        localStorage.setItem(PREFS_KEY, JSON.stringify({
            classId: S.classId, studentId: S.studentId,
            dept: cur ? deptKeyOf(cur) : (S.prefDept || ''),
            nudgeOff: S.nudgeOff === true, welcomedStudent: S.welcomedStudent === true, welcomedParent: S.welcomedParent === true
        }));
    } catch (e) { /* ignore */ }
}
function loadPrefs() {
    try {
        const p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
        S.classId = p.classId || '';
        S.prefDept = p.dept || '';
        S.studentId = p.studentId || '';
        S.nudgeOff = p.nudgeOff === true;
        S.welcomedStudent = p.welcomedStudent === true;
        S.welcomedParent = p.welcomedParent === true;
    } catch (e) { /* ignore */ }
}

function isoOf(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
}

/* المجموعة: يوم أو أكتر + ميعاد. بنقرأ days الجديدة، وبنفهم day القديمة لو موجودة */
function classDays(cls) {
    if (!cls) return [];
    if (Array.isArray(cls.days)) {
        return cls.days.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6).sort((a, b) => a - b);
    }
    const n = Number(cls.day);
    return Number.isInteger(n) && n >= 0 && n <= 6 ? [n] : [];
}
function daysLabel(cls) {
    const d = classDays(cls);
    return d.length ? d.map((n) => DAYS[n]).join(' و ') : '';
}
function timeLabel(t) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ''));
    if (!m) return '';
    let h = Number(m[1]);
    const suffix = h < 12 ? 'ص' : 'م';
    h = h % 12;
    if (h === 0) h = 12;
    return h + ':' + m[2] + ' ' + suffix;
}
function groupLine(cls) {
    return [daysLabel(cls), timeLabel(cls && cls.time)].filter(Boolean).join(' · ');
}
/* آخر يوم من أيام المجموعة — النهاردة لو النهاردة من أيامها */
function dateForClass(cls) {
    const days = classDays(cls);
    if (!days.length) return todayIso();
    const now = new Date();
    for (let i = 0; i < 7; i++) {
        const d = new Date(now.getTime());
        d.setDate(now.getDate() - i);
        if (days.indexOf(d.getDay()) >= 0) return isoOf(d);
    }
    return todayIso();
}
function dateForDay(dow) {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() - dow + 7) % 7));
    return isoOf(d);
}

/* قسم من غير مجموعات بيتسجل كصف فيه placeholder: بيبان في الأقسام، ومش بيتحسب مجموعة */
function isPh(c) { return !!(c && c.placeholder); }
function classList() { return S.classes.filter((c) => !isPh(c)); }
function currentClass() { return classList().find((c) => c.id === S.classId) || classList()[0] || null; }
/* ترتيب ثابت: القايمة بتتقرأ بالاسم، فالطلبة مايتبدلوش مكانهم بين حفظ وتاني */
function rosterOf(classId) {
    return S.students.filter((s) => s.classId === classId)
        .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ar'));
}
/* الجمهور: الكل، أو الكل ما عدا ناس، أو ناس بعينهم بس */
function visibleTo(aud, studentId) {
    if (!aud || !aud.mode || aud.mode === 'all') return true;
    const ids = Array.isArray(aud.ids) ? aud.ids : [];
    if (aud.mode === 'only') return ids.indexOf(studentId) >= 0;
    if (aud.mode === 'except') return ids.indexOf(studentId) < 0;
    return true;
}
function audienceLabel(aud, roster) {
    if (!aud || !aud.mode || aud.mode === 'all') return 'الكل';
    const ids = Array.isArray(aud.ids) ? aud.ids : [];
    if (!ids.length) return aud.mode === 'only' ? 'محدش لسه' : 'الكل';
    const names = ids.map((id) => {
        const st = (roster || []).find((x) => x.id === id);
        return st ? st.name.split(' ')[0] : '';
    }).filter(Boolean);
    const shown = names.slice(0, 2).join('، ') + (names.length > 2 ? ' +' + (names.length - 2) : '');
    return aud.mode === 'only' ? shown + ' بس' : 'الكل ما عدا ' + shown;
}
/* اللي الطالب يشوفه: الافتراضي كل حاجة، والمدرس بيقفل اللي عايزه */
/* الإيقاف: true = دايماً، أو تاريخ ينتهي عنده وبعدها بيدخل لوحده */
function banValue(raw) {
    if (!raw) return null;
    if (raw === true) return { forever: true, until: '' };
    const d = new Date(String(raw));
    if (isNaN(d.getTime())) return { forever: true, until: '' };
    return { forever: false, until: String(raw), ended: d.getTime() <= Date.now() };
}
function isBannedNow(raw) {
    const b = banValue(raw);
    if (!b) return false;
    if (b.forever) return true;
    return !b.ended;
}
function banLabel(raw) {
    const b = banValue(raw);
    if (!b) return '';
    if (b.forever) return 'موقوف دايماً';
    if (b.ended) return 'الإيقاف خلص';
    const d = new Date(b.until);
    return 'موقوف لحد ' + shortDate(isoOf(d)) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

/* صلاحيات المساعد: المدرس بيعمل كل حاجة، والمساعد على قد ما اتحدد له */
const PERMS = [
    ['students', 'يضيف ويعدل الطلبة'],
    ['attendance', 'يسجل الحضور'],
    ['homework', 'يسجل الواجب'],
    ['grades', 'يدخل الدرجات'],
    ['files', 'يضيف ملفات ولينكات'],
    ['sections', 'يضيف ويعدل الأقسام'],
    ['forum', 'يدير منتدى الطلبة'],
    ['delete', 'يمسح أي حاجة']
];
/* المساعد بيشوف بيعمل إيه فعلًا، مش «قراءة بس» لمجرد إنه مالوش صلاحية الحضور */
function assistantWhat(perms) {
    const p = perms || {};
    const bits = [];
    if (p.attendance) bits.push('الحضور');
    if (p.homework) bits.push('الواجب');
    if (p.grades) bits.push('الدرجات');
    if (p.files) bits.push('الملفات');
    if (p.students) bits.push('الطلبة');
    if (p.sections) bits.push('الأقسام');
    if (p.forum) bits.push('المنتدى');
    if (!bits.length) return 'قراءة بس';
    return 'بيسجّل ' + bits.slice(0, 2).join(' و') + (bits.length > 2 ? ' وكمان' : '');
}
function canDo(key) {
    if (!S.user) return false;
    if (S.user.role === 'teacher') return true;
    if (S.user.role !== 'assistant') return false;
    const p = S.user.perms || {};
    return p[key] === true;
}

function canSee(st, key) {
    const a = (st && st.access) || {};
    return a[key] !== false;
}

/* ============================== 8. HELPERS ============================= */
/* نسخ + تأكيد: copyText كانت بتتنادى ومش موجودة، فزرار «انسخ النص» كان بيموت */
function copyText(text) {
    const ta = document.createElement('textarea');
    ta.value = String(text == null ? '' : text);
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch (e) { done = false; }
    document.body.removeChild(ta);
    return done;
}
function copyToast(word) {
    S.ui = S.ui || {};
    S.ui.toast = word || 'اتنسخ ✓';
    render();
    clearTimeout(copyToast._t);
    copyToast._t = setTimeout(function () {
        if (S.ui && S.ui.toast) { S.ui.toast = ''; render(); }
    }, 2000);
}
const card = (inner, cls) => '<div class="f-card' + (cls ? ' ' + cls : '') + '">' + inner + '</div>';
const sec = (title, hint) => '<div class="f-sec"><h2 class="f-sec-title">' + esc(title) + '</h2>' + (hint ? '<span class="f-sec-hint">' + esc(hint) + '</span>' : '') + '</div>';
const empty = (t) => '<p class="f-empty">' + esc(t) + '</p>';
/* فاضي ومعاه فعل: مش رسالة سايبة لوحدها */
const emptyAddStudent = (t) => empty(t) +
    '<div class="f-stu-actions"><a class="f-btn f-btn-primary f-btn-inline" href="#/students" data-act="toggleAddStudent">ضيف طالب</a>' +
    '<a class="f-btn f-btn-quiet f-btn-inline" href="#/classes">الأقسام</a></div>';
const btn = (label, act, data, variant, small) =>
    '<button type="button" class="f-btn' + (variant ? ' f-btn-' + variant : '') + (small ? ' f-btn-sm' : '') + '" data-act="' + act + '"' +
    (data ? Object.keys(data).map((k) => ' data-' + k + '="' + esc(data[k]) + '"').join('') : '') + '>' + esc(label) + '</button>';

function stat(label, value, note, tone) {
    return '<div class="f-stat"><span class="f-stat-label">' + esc(label) + '</span>' +
        '<strong class="f-stat-value' + (tone ? ' is-' + tone : '') + '">' + esc(value) + '</strong>' +
        (note ? '<span class="f-stat-note">' + esc(note) + '</span>' : '') + '</div>';
}

function skillBars(items) {
    return '<ul class="f-skills">' + items.map((it) => {
        const rated = it.pct !== null && it.pct !== undefined && it.pct !== '' && !isNaN(Number(it.pct));
        return '<li class="f-skill' + (rated ? '' : ' is-none') + '"><span class="f-skill-name">' + esc(it.label) + '</span>' +
            (rated
                ? '<span class="f-skill-track"><span class="f-skill-fill" style="width:' + Number(it.pct) + '%"></span></span>' +
                  '<span class="f-skill-pct">' + Number(it.pct) + '٪</span>'
                : '<span class="f-skill-track is-empty"></span><span class="f-skill-pct is-none">لسه متقيّمش</span>') + '</li>';
    }).join('') + '</ul>';
}

function dayBars(items) {
    return '<div class="f-bars">' + items.map((it) => {
        const v = it.value === null ? 0 : Math.max(0, Math.min(100, it.value));
        return '<div class="f-bar-col" title="' + esc(it.title) + '">' +
            '<span class="f-bar-num">' + (it.value === null ? '—' : it.value + '٪') + '</span>' +
            '<div class="f-bar-track"><div class="f-bar-fill" style="height:' + v + '%"></div></div>' +
            '<span class="f-bar-lab">' + esc(it.label) + '</span></div>';
    }).join('') + '</div>';
}

function medal(n) { return '<span class="f-medal' + (n <= 3 ? ' is-' + n : '') + '">' + n + '</span>'; }

/* الشريط اللي فوق: كل قسم وعدد طلابه، وانتقال سريع بينهم */
/* فوق خالص: القسم باسمه، وتحته مجموعاته، وتحت كل مجموعة أيامها */
/* واجب الطالب في يوم معيّن: y = عمل، n = لا */
function hwOf(st, date) {
    if (!st) return '';
    const m = st.hw || {};
    return m[date] || '';
}
/* حصيلة الواجب: عمل كام مرة، ولا كام مرة، وآخر يوم اتسجل */
function hwTally(st) {
    const m = (st && st.hw) || {};
    const days = Object.keys(m).sort();
    let y = 0;
    let n = 0;
    days.forEach((d) => {
        if (m[d] === 'y') y++;
        else if (m[d] === 'n') n++;
    });
    const last = days.length ? days[days.length - 1] : '';
    return { y: y, n: n, total: y + n, days: days, last: last, lastVal: last ? m[last] : '' };
}
/* اللي فات الطالب: غياب، تأخير، أو واجب ما اتعملش — الأحدث الأول */
function missedOf(st, limit) {
    const out = [];
    const att = (st && st.attendance) || {};
    const hw = (st && st.hw) || {};
    Object.keys(att).forEach((d) => {
        if (att[d] === 'a') out.push({ date: d, why: 'غياب', kind: 'a' });
        else if (att[d] === 'l') out.push({ date: d, why: 'تأخير', kind: 'l' });
    });
    Object.keys(hw).forEach((d) => {
        if (hw[d] !== 'n') return;
        const hit = out.find((x) => x.date === d);
        if (hit) hit.why = hit.why + ' وواجب ما اتعملش';
        else out.push({ date: d, why: 'واجب ما اتعملش', kind: 'a' });
    });
    out.sort((a, b) => (a.date < b.date ? 1 : (a.date > b.date ? -1 : 0)));
    return limit ? out.slice(0, limit) : out;
}
function groupDaysText(c) {
    const ds = classDays(c);
    if (!ds.length) return 'أيامها لسه مش متحددة';
    return ds.map((d) => DAYS[d]).join(' و ');
}
let openDept = null;
function sectionBar() {
    if (!S.classes.length) return '';
    const cur = currentClass();
    const ds = depts();
    if (openDept && !ds.some((d) => d.key === openDept)) openDept = null;
    const open = ds.filter((d) => d.key === openDept)[0] || null;
    const bar = ds.map((d) => {
        const on = d.key === openDept;
        return '<button type="button" class="f-tree-dept' + (on ? ' is-on' : '') + '" data-act="toggleDept" data-id="' + esc(d.key) + '" aria-expanded="' + (on ? 'true' : 'false') + '">' +
            '<span class="f-tree-k">القسم</span>' +
            '<strong class="f-tree-dept-name">' + esc(d.year + ' · ' + d.type) + '</strong>' +
            '<span class="f-tree-dept-n">' + d.groups.length + ' ' + groupsWord(d.groups.length) + '</span>' +
            '<span class="f-tree-caret">' + (on ? '▴' : '▾') + '</span>' +
            '</button>';
    }).join('');
    const panel = open ? '<div class="f-tree-panel"><div class="f-tree-panel-in">' +
        open.groups.map((c) =>
            '<button type="button" class="f-tree-grp' + (cur && c.id === cur.id ? ' is-on' : '') + '" data-act="pickClass" data-id="' + esc(c.id) + '">' +
            '<span class="f-tree-name">' + esc(className(c)) + '</span>' +
            '<span class="f-tree-days">' + esc(groupDaysText(c)) + '</span>' +
            '<span class="f-tree-n">' + rosterOf(c.id).length + '</span>' +
            '</button>').join('') +
        '<a class="f-tree-add" href="#/classes">+ مجموعة</a>' +
        '</div></div>' : '';
    return '<div class="f-tree" role="group" aria-label="القسم ومجموعاته"><div class="f-tree-bar">' + bar + '</div>' + panel + '</div>';
}

function className(c) {
    const n = c ? String(c.name || '').trim() : '';
    return n || 'مجموعة بدون اسم';
}

/* القسم = السنة الدراسية + نوع الطالب. كل مجموعة مستند class جوه القسم ده. */
function yearOf(c) {
    const y = c ? String(c.year || '').trim() : '';
    return y || yearList()[0];
}
function typeOf(c) {
    const t = c ? String(c.type || '').trim() : '';
    return t || typeList()[0];
}
function deptLabel(c) { return yearOf(c) + ' · ' + typeOf(c); }

/* لون القسم: بيلف على ألوان الموقع بالترتيب، فقسمين مش بيتشابهوا */
function accClass(i) { return 'acc-' + (((Number(i) || 0) % 4) + 4) % 4; }
function accClass6(i) { return 'acc-' + (((Number(i) || 0) % 6) + 6) % 6; }
function deptIndexIn(key) { const i = depts().findIndex((x) => x.key === key); return i < 0 ? 0 : i; }
function deptSubject(d) { const c = d.groups && d.groups[0]; return (c && c.subject) || (d.ph && d.ph.subject) || TEACHER.subject; }
function deptDays(d) {
    const set = [];
    (d.groups || []).forEach((c) => classDays(c).forEach((n) => { if (set.indexOf(n) < 0) set.push(n); }));
    set.sort((a, b) => a - b);
    return set.length ? set.map((n) => DAYS[n]).join(' و') : '';
}
function deptAudience(d) {
    if (!(d.groups || []).length) return 'الكل';
    const labels = (d.groups || []).map((c) => audienceLabel(c.audience, rosterOf(c.id)));
    const uniq = labels.filter((v, i) => labels.indexOf(v) === i);
    return uniq.length === 1 ? uniq[0] : 'مختلف';
}
function deptKeyOf(c) { return yearOf(c) + '|' + typeOf(c); }
function deptOrder(d) {
    const y = yearList().indexOf(d.year);
    const t = typeList().indexOf(d.type);
    return (y < 0 ? 90 : y) * 10 + (t < 0 ? 9 : t);
}
/* أقسام المدرس: كل قسم ومعاه مجموعاته، مرتبين بالسنة وبعدين بالنوع */
function depts() {
    const map = {};
    S.classes.forEach((c) => {
        const k = deptKeyOf(c);
        if (!map[k]) map[k] = { key: k, year: yearOf(c), type: typeOf(c), groups: [], ph: null };
        if (isPh(c)) { if (!map[k].ph) map[k].ph = c; return; }
        map[k].groups.push(c);
    });
    return Object.keys(map).map((k) => map[k]).sort((a, b) => deptOrder(a) - deptOrder(b));
}
function deptStudents(d) { return d.groups.reduce((n, c) => n + rosterOf(c.id).length, 0); }

/* ملفات القسم: الملف بيتبع القسم بتاعه، ومش بيبان في قسم تاني */
function materialIn(m, cls) {
    if (!m || !cls) return false;
    if (Array.isArray(m.depts) && m.depts.length) return m.depts.indexOf(deptKeyOf(cls)) >= 0;
    return m.classId === cls.id;
}
function filesOf(cls) {
    return S.materials.filter((m) => materialIn(m, cls));
}
/* الأقسام اللي الملف رايح لها، بالكلام */
function deptsLabel(keys) {
    const all = depts();
    return (keys || []).map((k) => {
        const d = all.find((x) => x.key === k);
        return d ? d.year + ' · ' + d.type : k;
    }).join('، ');
}
/* الأقسام المختارة، ولو مااختارش حاجة يبقى قسمه الحالي */
function effDepts(ui, cls) {
    /* الملف بيتبع القسم المفتوح زي المجموعة بالظبط، ومفيش اختيار قسم في الفورم */
    return cls ? [deptKeyOf(cls)] : [];
}
/* القسم اللي الطالب متسجل فيه فعلاً — مش القسم المفتوح */
function studentClass(st) {
    if (!st) return null;
    return S.classes.find((c) => c.id === st.classId) || null;
}
function myClassRef(st) {
    return S.classes.find((c) => c.id === (st && st.classId)) || currentClass();
}

function deptPicker(ui) {
    const cls = currentClass();
    if (!cls) return '';
    return '<div class="f-dept-fixed"><span>ينزل في قسم: <b>' + esc(deptLabel(cls)) + '</b></span>' +
        '<span class="f-dept-fixed-note">الملف بيتبع القسم المفتوح، ومش بيتنقل لقسم تاني</span></div>';
}

function classChips() {
    const all = classList();
    if (!all.length) return '';
    const cur = currentClass();
    return '<div class="f-chips" role="group" aria-label="اختيار المجموعة">' + all.map((c) =>
        '<button type="button" class="f-chip' + (cur && c.id === cur.id ? ' is-on' : '') + '" data-act="pickClass" data-id="' + esc(c.id) + '">' + esc(className(c)) + '</button>'
    ).join('') + '</div>';
}

function iconParent() {
    return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 21s-7-4.3-7-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7 3.7C19 16.7 12 21 12 21z"/></svg>';
}

function iconTeacher() {
    return '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8.5 12 4.5l9.5 4-9.5 4-9.5-4z"/><path d="M6.5 10.8V15c0 1.6 2.5 2.9 5.5 2.9s5.5-1.3 5.5-2.9v-4.2"/></svg>';
}
function iconStudent() {
    return '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-1.6-1.4-4-2-8-2v12.5c4 0 6.4.6 8 2 1.6-1.4 4-2 8-2V5c-4 0-6.4.6-8 2z"/><path d="M12 7v12.5"/></svg>';
}

/* ============================== 9. SHELL ============================== */
function printFoot() {
    return '<div class="f-print-foot">' + esc(SITE.name) + ' · ' + esc(TEACHER.subject) + ' · ' + esc(TEACHER.stage) + ' · ' + esc(longDate(new Date())) + '</div>';
}

function shell() {
    if (S.route === '/privacy') return '<div class="f-app">' + viewPrivacy() + '</div>';
    if (S.route && S.route.indexOf('/p/') === 0) return '<div class="f-app">' + viewParent(S.route.slice(3)) + printFoot() + '</div>';
    if (S.booting) return '<div class="f-app"><div class="f-loading">لحظة…</div></div>';
    if (!S.user) return '<div class="f-app">' + (S.err ? errBar() : '') + gate() + '</div>';
    if (S.user.role === 'parent') {
        return '<div class="f-app">' + topbarParent() + '<main class="f-main">' + viewParentHome() + '</main>' + footer() + printFoot() + '</div>';
    }
    const isStudent = S.user.role === 'student';
    return '<div class="f-app">' + topbar(isStudent) + (isStudent ? '' : sectionBar()) + tabs(isStudent) +
        (S.ui && S.ui.toast ? '<div class="f-toast" role="status">' + esc(S.ui.toast) + '</div>' : '') +
        '<main class="f-main">' + errBar() + undoBar() + (S.ui && S.ui.exportMsg ? '<div class="f-okbar">' + esc(S.ui.exportMsg) + '</div>' : '') + view() + '</main>' + footer() + printFoot() + moreSheet() + waSheet() + '</div>';
}

function brandLockup() {
    return '<span class="f-brand">' +
        '<span class="f-brand-name">' + esc(SITE.name) + '</span>' +
        '<span class="f-brand-sep" aria-hidden="true"></span>' +
        '<span class="f-brand-owner">' + esc(SITE.owner) + '</span>' +
        '</span>';
}

function topbar(isStudent) {
    const cls = currentClass();
    const st = S.students.find((s) => s.id === S.user.studentId);
    const g = cls ? groupLine(cls) : '';
    const line = isStudent ? (st ? st.name : (cls ? className(cls) : 'صفحة الطالب')) : (cls ? className(cls) + (g ? ' · ' + g : '') : 'لا يوجد مجموعة بعد');
    return '<div class="f-top">' +
        '<div class="f-top-ctx"><div class="f-top-brand">' + brandLockup() + '</div>' +
        '<span class="f-top-label">' + esc(line) + '</span></div>' +
        '<button type="button" class="f-logout" data-act="logout">خروج</button>' +
        '</div>';
}

function topbarParent() {
    const p = S.parent || {};
    const line = (p.name ? p.name : 'ولي الأمر') + (p.className ? ' · ' + p.className : '');
    return '<div class="f-top">' +
        '<div class="f-top-ctx"><div class="f-top-brand">' + brandLockup() + '</div>' +
        '<span class="f-top-label">' + esc(line) + '</span></div>' +
        '<button type="button" class="f-logout" data-act="logout">خروج</button>' +
        '</div>';
}

const TEACHER_TABS = [
    ['/', 'الرئيسية'], ['/classes', 'الأقسام'], ['/students', 'الطلاب'], ['/reports', 'التقارير']
];
/* الباقي تحت «المزيد» — مش مخبّي، بس مش بياخد مساحة من اللي بيستخدمه كل حصة */
const MORE_ITEMS = [
    ['/attendance', 'الحضور'], ['/attendance-log', 'حضور الأيام اللي فاتت'], ['/grades', 'الدرجات'],
    ['/skills', 'مستوى الطلاب'], ['/files', 'الملفات'], ['/honor', 'أوائل المجموعة'], ['/stats', 'إحصائيات المجموعة']
];
const MORE_NEED = {
    '/students': 'students', '/classes': 'sections', '/attendance': 'attendance',
    '/attendance-log': 'attendance', '/grades': 'grades', '/skills': 'students',
    '/files': 'files', '/honor': 'grades', '/reports': 'students'
};
const STUDENT_TABS = [['/me', 'صفحتي'], ['/my-report', 'تقريري'], ['/files', 'الملفات'], ['/forum', 'المنتدى']];

/* كل حاجة بره التابات الأربعة بتظهر هنا */
function moreItems() {
    const role = S.user && S.user.role;
    let items = MORE_ITEMS.slice();
    if (role === 'teacher') items = items.concat([['/team', 'المدرسين المساعدين']]);
    if (role === 'assistant') items = items.filter(([to]) => !MORE_NEED[to] || canDo(MORE_NEED[to]));
    if (canDo('forum')) items = items.concat([['/forum', 'المنتدى']]);
    return items;
}

function tabs(isStudent) {
    let items = isStudent ? STUDENT_TABS : TEACHER_TABS;
    if (!isStudent && S.user && S.user.role === 'assistant') {
        items = items.filter(([to]) => !MORE_NEED[to] || canDo(MORE_NEED[to]));
    }
    const here = moreItems().some(([to]) => to === S.route);
    return '<nav class="f-tabs" aria-label="أقسام التطبيق">' + items.map(([to, label]) =>
        '<a class="f-tab" href="#' + to + '"' + (S.route === to ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>'
    ).join('') + (isStudent ? '' :
        '<button type="button" class="f-tab f-tab-more' + (here || (S.ui && S.ui.moreOpen) ? ' is-on' : '') + '" data-act="openMore" aria-expanded="' + (S.ui && S.ui.moreOpen ? 'true' : 'false') + '">المزيد</button>') +
        '</nav>';
}

/* ورقة «المزيد» بتطلع من تحت */
/* نص الرسالة اللي هتتبعت لولي الأمر، من غير ما حد يشوفه قبل كده */
function waReportText(st, cls) {
    const text = reportText(st, cls);
    const link = parentLink(st, cls);
    return text + '\n\nالتقرير كامل هنا: ' + link;
}
function lastReportOf(st) {
    const list = (st && st.reports) || [];
    return list.length ? list[list.length - 1] : null;
}
function whenShort(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + ' · ' +
        String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

/* ورقة المعاينة: بيشوف النص بالحرف قبل ما يتبعت */
function waSheet() {
    const w = S.ui && S.ui.waPreview;
    if (!w) return '';
    const phone = String(w.phone || '');
    return '<button type="button" class="f-sheet-back" data-act="waClose" aria-label="إغلاق"></button>' +
        '<div class="f-sheet-panel" role="dialog" aria-label="معاينة الرسالة">' +
        '<div class="f-sheet-top"><strong>الرسالة قبل ما تتبعت</strong>' +
        '<button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="waClose">إغلاق</button></div>' +
        '<p class="f-hint">دي الكلمة اللي هتوصل لولي أمر <bdi>' + esc(w.name || '') + '</bdi> بالحرف. عدّلها لو محتاج.</p>' +
        '<textarea class="f-input f-textarea f-wa-text" rows="9" data-model="waText">' + esc(w.text || '') + '</textarea>' +
        '<p class="f-hint">' + (phone
            ? 'هتتبعت على رقم <bdi dir="ltr">' + esc(phone) + '</bdi>'
            : 'مفيش رقم ولي أمر محفوظ للطالب ده، فواتساب هيفتح وهو يختار المحادثة بنفسه.') + '</p>' +
        (phone ? '' :
            '<div class="f-guardian"><span class="f-guardian-lbl">ضيف رقم ولي الأمر هنا</span>' +
            '<input class="f-input f-guardian-in" dir="ltr" inputmode="tel" data-model="gPhoneVal" value="' + esc(S.ui.gPhoneVal || '') + '" placeholder="01012345678">' +
            '<button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="saveGuardianWa">حفظ الرقم</button></div>') +
        '<div class="f-stu-actions">' +
        '<button type="button" class="f-btn f-btn-primary" data-act="waSend">إرسال على واتساب</button>' +
        '<button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="waCopy">انسخ النص</button>' +
        '</div></div>';
}

/* نسخة من كل البيانات تنزل على جهازه */

function moreSheet() {
    if (!S.ui || !S.ui.moreOpen) return '';
    const items = moreItems();
    return '<button type="button" class="f-sheet-back" data-act="closeMore" aria-label="إغلاق"></button>' +
        '<div class="f-sheet-panel" role="dialog" aria-label="المزيد">' +
        '<div class="f-sheet-top"><strong>المزيد</strong>' +
        '<button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="closeMore">إغلاق</button></div>' +
        '<div class="f-more-grid">' + items.map(([to, label]) =>
            '<a class="f-more-item' + (S.route === to ? ' is-on' : '') + '" href="#' + to + '" data-act="closeMore">' + esc(label) + '</a>').join('') +
        '</div>' +
        '</div>';
}

/* رسالة الخطأ تظهر فوق المحتوى، عشان اللي بيكتب يشوفها من غير ما ينزل لتحت */
function errBar() {
    if (!S.err) return '';
    return '<div class="f-errbar" role="alert"><span>' + esc(S.err) + '</span>' +
        '<button type="button" class="f-errbar-btn" data-act="retryLoad">جرّب تاني</button></div>';
}

/* تسجيل غلط بيوصل لولي الأمر. الشريط ده بيدي فرصة ترجع باللي عملته */
let undoTimer = null;
function armUndo(token) {
    if (undoTimer) clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
        undoTimer = null;
        if (S.ui && S.ui.undo && S.ui.undo.token === token) {
            S.ui.undo = null;
            render();
        }
    }, 20000);
}
function pushUndo(kind, sid, date, prev, next, name) {
    const token = uid('u');
    S.ui.undo = { token: token, kind: kind, sid: sid, date: date, prev: prev || '', next: next || '', name: name || '' };
    armUndo(token);
}
/* تحضير المجموعة كله: التراجع بيرجّع اليوم كله زي ما كان */
function pushUndoGroup(date, prev, count) {
    const token = uid('u');
    S.ui.undo = { token: token, kind: 'group', date: date, prev: prev || {}, count: count || 0, name: '' };
    armUndo(token);
    /* العملية الجماعية بتغيّر الصف كله، فشريط التراجع لازم يبقى في عينه */
    try { if (window.scrollTo) window.scrollTo(0, 0); } catch (e) { /* مش مشكلة */ }
}
function undoBar() {
    const u = S.ui && S.ui.undo;
    if (!u) return '';
    let text;
    if (u.kind === 'group') text = 'تم تحضير المجموعة — ' + u.count + ' طالب';
    else if (u.kind === 'hw') text = 'تم تسجيل «' + (u.next === 'y' ? 'سلّم الواجب' : 'ما سلّمش') + '» — ' + u.name;
    else text = 'تم تسجيل «' + (MARK_LABEL[u.next] || 'مسح التسجيل') + '» — ' + u.name;
    return '<div class="f-undo" role="status">' +
        '<span>' + esc(text) + '</span>' +
        '<button type="button" class="f-undo-btn" data-act="undoMark">تراجع</button></div>';
}

/* مفيش رسالة إنجليزي من Firebase توصل لصاحب الموقع */
function friendlyError(e) {
    if (isNetError(e)) return 'النت قاطع. اللي بتسجله محفوظ على الجهاز وبيترفع لوحده أول ما النت يرجع.';
    const raw = String((e && (e.code || e.message)) || '');
    const msg = String((e && e.message) || '');
    if (/too large|file size|max.*size|exceed/i.test(raw) || /too large|file size|max.*size|exceed/i.test(msg)) {
        return 'الملف كبير على الرفع. صغّر الملف أو قسّمه، وبعدين جرّب تاني.';
    }
    if (/cloudinary/i.test(raw)) {
        return 'الرفع ماقدرش يكمّل. جرّب تاني، ولو فضلت المشكلة كلّم المدرس.';
    }
    if (/storage\//i.test(raw) || /storage\//i.test(msg) || /Firebase Storage/i.test(msg)) {
        return 'الرفع من الجهاز مش متاح دلوقتي. ارفع الملف على Google Drive، شاركه «أي حد عنده اللينك»، وبعدين ضيفه من «أضف اللينك».';
    }
    if (/permission|insufficient/i.test(raw) || /permission|insufficient/i.test(msg)) {
        if (S.user && S.user.role === 'student') {
            return 'مش قادر أفتح بياناتك دلوقتي. اعمل ريفريش كامل للصفحة، ولو فضلت المشكلة كلّم المدرس.';
        }
        return 'مش مسموح لك بالعملية دي. لو محتاجها كلّم المدرس يظبط صلاحيتك.';
    }
    if (/wrong-password|invalid-credential|invalid-login-credentials|user-not-found|invalid-email/i.test(raw) || /wrong-password|invalid-credential|user-not-found/i.test(msg)) {
        return 'الإيميل أو كلمة السر غلط. جرّب تاني.';
    }
    if (/too-many-requests/i.test(raw)) {
        return 'جرّبت كذا مرة. استنى شوية وبعدين جرّب تاني.';
    }
    if (/user-disabled/i.test(raw)) {
        return 'الحساب ده مقفول. كلّم المدرس.';
    }
    if (/network|unavailable|timeout/i.test(raw) || /network|unavailable|timeout/i.test(msg)) {
        return 'النت فصل. جرّب تاني بعد لحظة.';
    }
    if (/quota|resource-exhausted/i.test(raw) || /quota|resource-exhausted/i.test(msg)) {
        return 'الخدمة مشغولة دلوقتي. جرّب بعد شوية.';
    }
    if (/تعذّر تحميل/.test(msg)) return 'الموقع مش قادر يحمّل ملفاته. اتأكد من النت، وبعدين حدّث الصفحة.';
    if (msg && /[\u0600-\u06FF]/.test(msg)) return msg;
    return 'حصلت مشكلة مؤقتة. جرّب تاني، ولو فضلت كلّم المدرس.';
}

const CLOUD_MAX_BYTES = 10 * 1024 * 1024;
const CLOUD_OK_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

/* الفحص ده في التطبيق، مش في إعدادات Cloudinary */
function fileSizeText(b) {
    const n = Number(b) || 0;
    if (n >= 1024 * 1024) return (Math.round((n / (1024 * 1024)) * 10) / 10) + ' ميجا';
    if (n >= 1024) return Math.round(n / 1024) + ' كيلو';
    return n + ' بايت';
}

/* شريط الرفع بيتحرك في مكانه، من غير ما الشاشة كلها تترسم من الأول */
function setUploadPct(pct) {
    const v = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    const bar = document.querySelector('.f-progress[data-up]');
    if (bar) {
        bar.setAttribute('aria-valuenow', String(v));
        const sp = bar.firstElementChild;
        if (sp) sp.style.width = v + '%';
    }
    const txt = document.querySelector('[data-uppct]');
    if (txt) txt.textContent = v + '٪';
}

function cloudFileProblem(file) {
    if (!file) return 'اختار ملف الأول.';
    const type = String(file.type || '').toLowerCase();
    const name = String(file.name || '').toLowerCase();
    const okType = CLOUD_OK_TYPES.indexOf(type) >= 0 || /\.(pdf|jpe?g|png)$/.test(name);
    if (!okType) return 'الملف لازم يكون PDF أو صورة (JPG أو PNG).';
    if (Number(file.size || 0) > CLOUD_MAX_BYTES) {
        return 'الملف كبير (' + fileSizeText(file.size) + ')، والرفع المباشر بيقبل لحد 10 ميجا. ارفعه على Drive والصق اللينك في «ضيف ملف أو لينك» تحت.';
    }
    return '';
}

/* الملفات: بنحوّل اللينك لتحميل حقيقي بدل ما يفتح صفحة المستضيف */
function downloadName(m) {
    const t = String((m && m.title) || 'ملف').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() || 'ملف';
    const src = String((m && m.url) || '');
    const ext = (src.match(/\.([a-z0-9]{2,5})(?:\?|#|$)/i) || [])[1] || '';
    return ext ? t + '.' + ext.toLowerCase() : t;
}
function downloadHref(m) {
    const u = fixUrl((m && m.url) || '');
    if (/res\.cloudinary\.com/.test(u) && u.indexOf('/upload/') >= 0) {
        /* Cloudinary بترجّع الملف كتحميل لما نحط fl_attachment، وبتحافظ على اسم الملف الأصلي */
        return u.replace('/upload/', '/upload/fl_attachment/');
    }
    const dv = u.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
    if (dv) return 'https://drive.google.com/uc?export=download&id=' + dv[1];
    return u;
}
function isDownloadable(m) {
    const u = fixUrl((m && m.url) || '');
    return (/res\.cloudinary\.com/.test(u) && u.indexOf('/upload/') >= 0) || /drive\.google\.com\/file\/d\//.test(u);
}
function fileButton(m, small) {
    const cls = 'f-btn f-btn-primary f-btn-sm f-btn-inline' + (small ? '' : '');
    if (isDownloadable(m)) {
        return '<a class="' + cls + '" href="' + esc(downloadHref(m)) + '" download="' + esc(downloadName(m)) + '" rel="noreferrer">تحميل</a>';
    }
    return '<a class="' + cls + '" href="' + esc(fixUrl(m.url)) + '" target="_blank" rel="noreferrer">فتح</a>';
}

function cloudinaryOn() {
    return !!(String(CLOUDINARY_CLOUD || '').trim() && String(CLOUDINARY_PRESET || '').trim());
}

function cloudinaryUrl() {
    return 'https://api.cloudinary.com/v1_1/' + String(CLOUDINARY_CLOUD).trim() + '/auto/upload';
}

/* رفع مباشر على Cloudinary من غير أي SDK ومن غير أي سر في الصفحة */
let upXhr = null;
function cancelCloudinaryUpload() {
    if (!upXhr) return false;
    try { upXhr.abort(); } catch (e) { /* already gone */ }
    upXhr = null;
    return true;
}
function cloudinaryUpload(file, onPct) {
    return new Promise((resolve, reject) => {
        const form = new FormData();
        form.append('file', file);
        form.append('upload_preset', String(CLOUDINARY_PRESET).trim());
        form.append('folder', String(CLOUDINARY_FOLDER || 'taqimi/materials').trim());
        form.append('tags', String(CLOUDINARY_TAG || 'taqimi').trim());
        const xhr = new XMLHttpRequest();
        xhr.open('POST', cloudinaryUrl(), true);
        if (xhr.upload && onPct) {
            xhr.upload.onprogress = (ev) => {
                if (ev.lengthComputable && ev.total) onPct(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
            };
        }
        xhr.onload = () => {
            let data = null;
            try { data = JSON.parse(xhr.responseText || '{}'); } catch (e) { data = null; }
            upXhr = null;
            if (xhr.status >= 200 && xhr.status < 300 && data && data.secure_url) {
                if (onPct) onPct(100);
                resolve({ url: data.secure_url, publicId: data.public_id || '' });
                return;
            }
            const err = new Error((data && data.error && data.error.message) || 'upload failed');
            err.code = 'cloudinary/' + ((data && data.error && data.error.http_code) || xhr.status || 'unknown');
            reject(err);
        };
        upXhr = xhr;
        xhr.timeout = 180000;
        xhr.onabort = () => { upXhr = null; const e = new Error('cancelled'); e.code = 'cancelled'; reject(e); };
        xhr.onerror = () => { upXhr = null; const e = new Error('network'); e.code = 'network-request-failed'; reject(e); };
        xhr.ontimeout = () => { const e = new Error('timeout'); e.code = 'network-request-failed'; reject(e); };
        xhr.send(form);
    });
}

function footer() {
    return '';
}

/* =============================== 10. GATE ============================= */
function gate() {
    const fb = Api.mode === 'firebase';
    return '<div class="f-gate">' +
        '<div class="f-gate-head"><span class="f-gate-kicker">' + esc(TEACHER.subject) + '</span>' +
        '<h1 class="f-gate-title">' + esc(SITE.name) + '</h1>' +
        '<span class="f-gate-rule" aria-hidden="true"></span>' +
        '<p class="f-gate-owner">' + esc(SITE.owner) + '</p>' +
        '<p class="f-gate-sub">' + esc(TEACHER.stage) + '</p></div>' +
        '<div class="f-doors" role="group" aria-label="اختار الباب">' +
        door('teacher', 'مدرس', 'إدارة القسم والدرجات', iconTeacher()) +
        door('student', 'طالب', 'درجاتي وحضوري والملفات', iconStudent()) +
        door('assistant', 'مساعد', 'يساعد في الحضور والدرجات', iconTeacher()) +
        door('parent', 'ولي الأمر', 'متابعة ابنك وتقاريره', iconParent()) +
        '</div>' +
        (S.door ? gateForm(fb) : '<p class="f-gate-hint">اختار باب الأول.</p>') +
        '<p class="f-gate-foot">المدرس والمساعد بإيميل وكلمة سر، والطالب بكوده.</p>' +
        '</div>';
}

function door(kind, title, note, icon) {
    return '<button type="button" class="f-door' + (S.door === kind ? ' is-on' : '') + '" data-act="door" data-kind="' + kind + '">' +
        '<span class="f-door-icon">' + icon + '</span>' +
        '<span class="f-door-title">' + esc(title) + '</span>' +
        '<span class="f-door-note">' + esc(note) + '</span></button>';
}

function gateForm(fb) {
    const studentDoor = S.door === 'student';
    if (fb && S.door === 'assistant') {
        return '<form class="f-gate-form" data-submit="login">' +
            '<label class="f-field"><span class="f-field-label">الإيميل</span>' +
            '<input class="f-input" dir="ltr" type="email" autocomplete="username" data-model="email" value="' + esc(S.ui.email || '') + '"></label>' +
            '<label class="f-field"><span class="f-field-label">كلمة السر</span>' +
            '<input class="f-input" dir="ltr" type="password" data-model="password" value="' + esc(S.ui.password || '') + '"></label>' +
            '<button type="button" data-act="submit" class="f-btn f-btn-primary" ' + (S.busy ? 'disabled' : '') + '>' + (S.busy ? 'بيدخل…' : 'ادخل') + '</button>' +
            (S.err ? '<p class="f-gate-err">' + esc(S.err) + '</p>' : '') +
            '</form>';
    }
    const inner = studentDoor
        ? '<label class="f-field"><span class="f-field-label">كودك</span>' +
          '<input class="f-input f-input-code" dir="ltr" autocapitalize="characters" autocomplete="username" data-model="code" value="' + esc(S.ui.code || '') + '" placeholder="ABCD2345"></label>' +
          '<p class="f-hint">اكتب الكود اللي خدته من المدرس. الكود لوحده يكفي، مفيش كلمة سر.</p>'
        : fb
        ? '<label class="f-field"><span class="f-field-label">الإيميل</span>' +
          '<input class="f-input" dir="ltr" type="email" autocomplete="username" data-model="email" value="' + esc(S.ui.email || '') + '" placeholder="name@example.com"></label>' +
          '<label class="f-field"><span class="f-field-label">كلمة السر</span>' +
          '<input class="f-input" dir="ltr" type="password" autocomplete="current-password" data-model="password" value="' + esc(S.ui.password || '') + '"></label>'
        : '<label class="f-field"><span class="f-field-label">' + (studentDoor ? 'كود الطالب' : (S.door === 'parent' ? 'كود ولي الأمر' : (S.door === 'assistant' ? 'كود المساعد' : 'كود المدرس'))) + '</span>' +
          '<input class="f-input f-input-code" dir="ltr" type="password" inputmode="numeric" data-model="code" value="' + esc(S.ui.code || '') + '" placeholder="••••"></label>';
    const parentHint = S.door === 'parent' && !studentDoor
        ? '<p class="f-hint">حساب ولي الأمر بيعمله المدرس من صفحة الطالب في «الطلاب» ← «حساب ولي الأمر»، وهو اللي بيبعتلك الإيميل وكلمة السر. لو الحساب مش موجود، كلّم المدرس.</p>' +
          '<p class="f-hint">نسيت كلمة السر؟ المدرس يقدر يبعتلك رابط تغييرها من نفس الصفحة.</p>'
        : '';
    return '<form class="f-gate-form" data-submit="login">' + inner +
        parentHint +
        '<button type="button" data-act="submit" class="f-btn f-btn-primary" ' + (S.busy ? 'disabled' : '') + '>' + (S.busy ? 'بيدخل…' : 'ادخل') + '</button>' +
        (S.err ? '<p class="f-gate-err">' + esc(S.err) + '</p>' : '') +
        '<p class="f-hint"><a class="f-link" href="#/privacy">الخصوصية: إيه اللي بيتحفظ ومين بيشوفه</a></p>' +
        '</form>';
}

/* ============================= 11. ROUTES ============================= */
/* المساعد بيشوف بس الصفحات اللي عنده صلاحيتها */
function routeAllowed(r) {
    const me = S.user || {};
    if (me.role !== 'assistant') return true;
    if (r === '/team') return false;
    if (r === '/students' || r === '/report' || r === '/reports') return canDo('students');
    if (r === '/attendance' || r === '/attendance-log') return canDo('attendance');
    if (r === '/grades' || r === '/skills' || r === '/honor' || r === '/stats') return canDo('grades');
    if (r === '/files') return canDo('files');
    if (r === '/classes') return canDo('sections');
    if (r === '/forum') return canDo('forum');
    return true;
}

function view() {
    const isStudent = S.user.role === 'student';
    const r = S.route;
    if (!routeAllowed(r)) {
        return card(empty('الصفحة دي مش من صلاحياتك. لو محتاجها كلّم المدرس يزوّدها.'));
    }
    if (isStudent) {
        if (r === '/my-report') return viewMyReport();
        if (r === '/files') return viewFiles();
        if (r === '/forum') return viewForum();
        if (r === '/privacy') return viewPrivacy();
        return viewStudent();
    }
    if (r === '/privacy') return viewPrivacy();
    if (r === '/forum') return viewForum();
    if (r === '/team') return viewTeam();
    if (r === '/students') return viewStudents();
    if (r === '/classes') return viewClasses();
    if (r === '/attendance') return viewAttendance();
    if (r === '/attendance-log') return viewAttendanceLog();
    if (r === '/grades') return viewGrades();
    if (r === '/skills') return viewSkills();
    if (r === '/files') return viewFiles();
    if (r === '/honor') return viewHonor();
    if (r === '/report') return viewReport();
    if (r === '/reports') return viewReports();
    if (r === '/stats') return viewDashboard();
    return viewHome();
}

/* ====================== 11b. TEACHER HOME (قايمة الطلبة) ============== */
/* آخر حالة اتسجلت للطالب قبل النهاردة */
function prevMarkOf(st, today) {
    const marks = (st && st.attendance) || {};
    const days = Object.keys(marks).filter((d) => marks[d] && d !== today).sort();
    return days.length ? marks[days[days.length - 1]] : '';
}
const PREV_WORD = { p: 'حضر', a: 'غاب', l: 'اتأخر', e: 'استأذن' };

/* المستأذن: تعليم وشيل من مكان واحد، بنفس طريقة التسجيل العادي */
function applyMark(cls, sid, date, want) {
    const st = S.students.find((x) => x.id === sid);
    if (!st) return;
    const now = (st.attendance || {})[date] || '';
    if (now === want) return;
    const next = Object.assign({}, st.attendance || {});
    if (want) next[date] = want; else delete next[date];
    st.attendance = next;
    pushUndo('att', sid, date, now, want, st.name);
    S.err = '';
    render();
    guard(async () => {
        try {
            await Api.setMark(cls.id, sid, date, want);
        } catch (e) {
            const s2 = S.students.find((x) => x.id === sid);
            if (s2) {
                const back = Object.assign({}, s2.attendance || {});
                if (now) back[date] = now; else delete back[date];
                s2.attendance = back;
            }
            throw e;
        }
        Promise.resolve(syncBoard(cls.id)).catch(() => {});
    });
}

/* زرار «ضيف مستأذن»: بيفتح أسماء اللي لسه مش مستأذنين، ودوسة على الاسم تعلّمه */
function excusedAdder(cls, date, roster, marks) {
    const em = marks || {};
    const rest = roster.filter((st) => ((em[st.id] !== undefined ? em[st.id] : (st.attendance || {})[date]) || '') !== 'e');
    if (!rest.length) return '<p class="f-hint">كل الطلبة مستأذنين النهاردة.</p>';
    if (!S.ui.excPick) {
        return '<div class="f-stu-actions"><button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="excPick" data-on="1">ضيف مستأذن</button></div>';
    }
    return '<div class="f-exc-add">' +
        '<p class="f-hint">دوس على اسم الطالب يبقى مستأذن.</p>' +
        '<div class="f-chips">' + rest.map((st) =>
            '<button type="button" class="f-chip" data-act="excAdd" data-id="' + esc(st.id) + '" data-date="' + esc(date) + '"><bdi>' + esc(st.name) + '</bdi></button>').join('') + '</div>' +
        '<div class="f-stu-actions"><button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="excPick" data-on="0">رجوع</button></div>' +
        '</div>';
}

function viewHome() {
    const cls = currentClass();
    if (!cls) {
        return card(sec('ابدأ من هنا') + '<p class="f-p">لسه مفيش مجموعات. ضيف مجموعة الأول، وبعدها ضيف طلبتها.</p>' +
            '<div class="f-stu-actions"><a class="f-btn f-btn-primary f-btn-inline" href="#/classes">ضيف مجموعة</a></div>');
    }
    const roster = rosterOf(cls.id);
    const today = todayIso();
    const days = classDays(cls);
    const lastIso = dateForClass(cls);
    const offDay = days.length > 0 && lastIso !== today;
    const g = groupLine(cls);
    const canAtt = canDo('attendance');
    const canHw = canDo('homework');
    const canGrades = canDo('grades');
    const canMsg = true;

    if (S.ui.homeMsg) {
        return '<div class="f-home-head"><div><strong>' + esc(cls.name) + '</strong>' +
            '<span>' + esc(longDate(new Date())) + (g ? ' · ' + esc(g) : '') + '</span></div>' +
            btn('رجوع للقايمة', 'homeMsgOff', null, 'quiet', true) + '</div>' +
            dailyEditor(cls);
    }

    const marks = {};
    roster.forEach((st) => { marks[st.id] = (st.attendance || {})[today]; });
    const presentList = roster.filter((st) => marks[st.id] === 'p');
    const absentList = roster.filter((st) => marks[st.id] === 'a');
    const lateList = roster.filter((st) => marks[st.id] === 'l');
    const excusedList = roster.filter((st) => marks[st.id] === 'e');
    const unmarkedList = roster.filter((st) => !marks[st.id]);
    const unpaidList = roster.filter((st) => !st.paid);
    const present = presentList.length;
    const absent = absentList.length;
    const late = lateList.length;
    const unpaid = unpaidList.length;
    const openList = S.ui.homeList || '';
    const LISTS = {
        present: { title: 'الحاضرين النهاردة', people: presentList, note: 'الحضور على حصة النهاردة (' + fmtIso(today) + ').' },
        absent: { title: 'الغياب النهاردة', people: absentList, note: 'الغياب على حصة النهاردة (' + fmtIso(today) + ').' },
        late: { title: 'متأخرين النهاردة', people: lateList, note: 'التأخير على حصة النهاردة (' + fmtIso(today) + ').' },
        excused: { title: 'مستأذنين النهاردة', people: excusedList, note: 'المستأذن مش بيتحسب غياب ولا بينقص من نسبة الحضور.' },
        unmarked: { title: 'لسه متسجلش النهاردة', people: unmarkedList, note: 'سجّلهم من صفهم، أو دوس «تحضير المجموعة — الكل حاضر» فوق.' },
        unpaid: { title: 'لسه مدفعوش', people: unpaidList, note: 'علّم «دفع» من تعديل بيانات الطالب، والرقم ينزل.' }
    };

    const unmarked = roster.filter((st) => !marks[st.id]).length;
    const bulkBar = (canAtt && unmarked)
        ? '<button type="button" class="f-btn f-btn-primary f-att-cta" data-act="markAllPresent" data-date="' + esc(today) + '">تحضير المجموعة — الكل حاضر</button>' +
          '<p class="f-hint">اللي لسه متسجلوش بس (' + unmarked + '). بعدها غيّر اللي غايب أو متأخر أو مستأذن من صفه.</p>'
        : '';
    const rows = roster.length ? '<ul class="f-list f-home-list">' + roster.map((st) => {
        const m = marks[st.id];
        const prev = prevMarkOf(st, today);
        const state = m ? (MARK_LABEL[m] + ' النهاردة') : (prev ? (PREV_WORD[prev] + ' المرة اللي فاتت') : '');
        const hasNote = !!String(st.note || '').trim();
        const hwv = hwOf(st, today);
        const noteBtn = '<button type="button" class="f-seg-btn is-note' + (hasNote ? ' has-note' : '') + '" data-act="' + (hasNote ? 'noteShow' : 'noteEdit') + '" data-id="' + esc(st.id) + '">ملاحظة</button>';
        return '<li class="f-home-row' + (m ? ' is-marked' : '') + '">' +
            '<div class="f-home-name"><span class="f-row-name"><bdi>' + esc(st.name) + '</bdi></span>' +
            (state ? '<span class="f-row-state is-' + esc(m || prev) + '">' + esc(state) + '</span>' : '') + '</div>' +
            '<div class="f-home-acts">' +
            (canAtt || canHw
                ? '<span class="f-seg">' +
                  (canAtt ? ['p', 'l', 'a', 'e'].map((k) =>
                    '<button type="button" class="f-seg-btn is-' + k + (m === k ? ' is-on' : '') + '" data-act="mark" data-id="' + esc(st.id) + '" data-mark="' + k + '" data-date="' + esc(today) + '">' + MARK_LABEL[k] + '</button>'
                  ).join('') : '') +
                  (canHw
                    ? '<button type="button" class="f-seg-btn is-y' + (hwv === 'y' ? ' is-on' : '') + '" data-act="hw" data-hw="y" data-id="' + esc(st.id) + '" data-date="' + esc(today) + '">سلّم الواجب</button>' +
                      '<button type="button" class="f-seg-btn is-n' + (hwv === 'n' ? ' is-on' : '') + '" data-act="hw" data-hw="n" data-id="' + esc(st.id) + '" data-date="' + esc(today) + '">ما سلّمش</button>'
                    : (hwv ? '<span class="f-pill is-' + (hwv === 'y' ? 'p' : 'a') + '">واجب: ' + (hwv === 'y' ? 'عمل' : 'لا') + '</span>' : '')) +
                  (canAtt ? noteBtn : (hasNote ? '<button type="button" class="f-seg-btn is-note has-note" data-act="noteShow" data-id="' + esc(st.id) + '">ملاحظة</button>' : '')) +
                  '</span>'
                : '<span class="f-pill is-' + (m || 'none') + '">' + (m ? MARK_LABEL[m] : 'مش مسجّل') + '</span>' + (hasNote ? '<button type="button" class="f-seg-btn is-note has-note" data-act="noteShow" data-id="' + esc(st.id) + '">ملاحظة</button>' : '')) +
            (canGrades ? '<span class="f-home-sep">' + btn('درجات المجموعة', 'homeGrade', { id: st.id }, 'quiet', true) + '</span>' : '') +
            '</div></li>';
    }).join('') + '</ul>' : card(empty('مفيش طلاب في المجموعة دي لسه. ضيفهم من صفحة «الطلاب».') +
        '<a class="f-btn f-btn-primary f-btn-inline" href="#/students">ضيف طالب</a>' +
        (() => {
            const elsewhere = depts().filter((d) => d.key !== deptKeyOf(cls))
                .map((d) => ({ d: d, g: d.groups.find((g) => rosterOf(g.id).length) }))
                .filter((x) => x.g)[0];
            if (!elsewhere) return '';
            return '<p class="f-home-elsewhere">عندك طلاب في ' +
                '<button type="button" class="f-linkbtn" data-act="pickClass" data-id="' + esc(elsewhere.g.id) + '">' +
                esc(elsewhere.d.year + ' · ' + elsewhere.d.type) + '</button></p>';
        })());

    const noteStu = (S.ui.noteOpen || S.ui.noteFor) ? S.students.find((x) => x.id === (S.ui.noteOpen || S.ui.noteFor)) : null;
    const noteCard = !noteStu ? '' : card(sec('ملاحظة ' + noteStu.name, 'بينك وبين نفسك، مش بتظهر في الصف') +
        (S.ui.noteFor === noteStu.id
            ? '<input class="f-input" data-model="noteText" value="' + esc(S.ui.noteText || '') + '" placeholder="اكتب الملاحظة">' +
              '<div class="f-stu-actions">' + btn('حفظ الملاحظة', 'noteSave', { id: noteStu.id }, 'primary', true) + btn('إلغاء', 'noteCancel', null, 'quiet', true) + '</div>'
            : '<p class="f-p">' + esc(String(noteStu.note || '').trim() || 'مافيش ملاحظة.') + '</p>' +
              '<div class="f-stu-actions">' + btn('تعديل', 'noteEdit', { id: noteStu.id }, 'quiet', true) + btn('إغلاق', 'noteHide', null, 'quiet', true) + '</div>'), 'f-notecard');

    /* المساعد بيشوف اسمه وصلاحياته اللي بيعملها فعلًا، مش اسم المدرس ولا «قراءة بس» غلط */
    const isAssist = !!(S.user && S.user.role === 'assistant');
    const headName = isAssist ? (S.user.name || 'مساعد') : className(cls);
    const headSub = isAssist
        ? 'مساعد · ' + assistantWhat(S.user.perms) + ' · ' + className(cls)
        : deptLabel(cls) + ' · ' + longDate(new Date()) + (g ? ' · ' + g : '');
    return noteCard + '<div class="f-home-head ' + accClass6(deptIndexIn(deptKeyOf(cls))) + '"><div><strong>' + esc(headName) + '</strong>' +
        '<span>' + esc(headSub) + '</span></div>' +
        '<span class="f-home-count-chip">' + esc(studentsWord(roster.length)) + '</span>' +
        btn('رسالة للكل', 'homeMsgOn', null, 'primary', true) + '</div>' +
        (offDay ? '<div class="f-home-last">' +
            '<span>مش يوم حصة. اللي بتسجله هنا بيتحفظ على النهاردة (' + esc(longDate(new Date())) + ').</span>' +
            btn('آخر حصة: ' + longDate(fromIso(lastIso)), 'homeLastLesson', null, 'quiet', true) + '</div>' : '') +
        card(sec('قايمة الطلبة', roster.length ? studentsWord(roster.length) + ' · ' + longDate(fromIso(today)) : '') + bulkBar + rows) +
        (roster.length
            ? '<div class="f-home-counts">' + [
                { k: 'present', n: present, label: 'حاضر' },
                { k: 'absent', n: absent, label: 'غائب' },
                { k: 'late', n: late, label: 'متأخر' },
                { k: 'excused', n: excusedList.length, label: 'مستأذن' },
                { k: 'unmarked', n: unmarked, label: 'لسه متسجلش' }
              ].map((c) =>
                '<button type="button" class="f-home-count is-tap' + (openList === c.k ? ' is-open' : '') + '" data-act="homeCount" data-id="' + c.k + '" aria-expanded="' + (openList === c.k ? 'true' : 'false') + '">' +
                '<strong>' + c.n + '</strong><span>' + c.label + '</span><em class="f-home-count-more">القايمة</em></button>'
              ).join('') + '</div>' +
              (openList && LISTS[openList]
                  ? '<div class="f-home-open">' +
                    '<div class="f-home-open-head"><strong>' + esc(LISTS[openList].title) + '</strong>' +
                    btn('اقفل القايمة', 'homeCount', { id: openList }, 'quiet', true) + '</div>' +
                    (LISTS[openList].people.length
                        ? '<ul class="f-home-names">' + LISTS[openList].people.map((st) =>
                            '<li><span><bdi>' + esc(st.name) + '</bdi></span>' +
                            (openList === 'excused' && canAtt
                                ? '<button type="button" class="f-linkbtn" data-act="excRemove" data-id="' + esc(st.id) + '" data-date="' + esc(today) + '">شيله</button>'
                                : (st.type ? '<span class="f-row-sub">' + esc(st.type) + '</span>' : '')) + '</li>').join('') + '</ul>'
                        : '<p class="f-p">' + (openList === 'excused' ? 'مفيش حد مستأذن النهاردة.' : 'مفيش حد في القايمة دي دلوقتي.') + '</p>') +
                    (openList === 'excused' && canAtt ? excusedAdder(cls, today, roster, marks) : '') +
                    '<p class="f-hint">' + esc(LISTS[openList].note) + '</p>' +
                    '</div>'
                  : '') +
              '<p class="f-hint">الحضور هنا على حصة النهاردة (' + esc(longDate(fromIso(today))) + '). التسجيل بيتمسك لوحده.</p>' +
              '<div class="f-stu-actions f-log-cta"><a class="f-btn f-btn-primary f-btn-inline" href="#/attendance-log">سجل حضور</a>' +
              '<span class="f-hint">كل يوم سجلته، وكل طالب، ومجموعته.</span></div>'
            : '');
}

/* ============================ 12. DASHBOARD =========================== */
function viewDashboard() {
    const cls = currentClass();
    if (!cls) return card(empty('مافيش أقسام لسه. ابدأ من صفحة «الأقسام».') + '<a class="f-btn f-btn-primary f-btn-inline" href="#/classes">روح على الأقسام</a>');
    const roster = rosterOf(cls.id);
    const dates = attendanceDates(cls.id);
    const lastDate = dates.length ? dates[dates.length - 1] : '';
    const lastRate = lastDate ? dayRate(cls.id, lastDate) : null;
    const avg = classAverage(cls.id);
    const ranks = ranking(cls.id);
    const skillAvgs = classSkillAverages(cls.id);
    const weakest = skillAvgs.slice().sort((a, b) => a.pct - b.pct)[0];
    const absences = roster.reduce((n, st) => n + studentAttendance(st).absent, 0);
    const chart = dates.slice(-8);
    const watch = roster.map((st) => {
        const att = studentAttendance(st);
        const avg = studentAverage(st);
        const reasons = [];
        if (attCounted(att) >= 2 && att.rate < 75) reasons.push('حضور ' + att.rate + '٪');
        if (avg !== null && avg < 50) reasons.push('متوسط ' + avg + '٪');
        if (att.absent >= 3) reasons.push(att.absent + ' غياب');
        return { st: st, why: reasons.join(' · ') };
    }).filter((x) => x.why).sort((a, b) => a.st.name.localeCompare(b.st.name)).slice(0, 5);

    const dow = new Date().getDay();
    const todayGroups = S.classes.filter((c) => classDays(c).indexOf(dow) >= 0);

    const helloLine = S.user && S.user.role === 'assistant'
        ? 'أهلاً ' + esc(S.user.name || 'مساعد') + '</strong><span>' + esc(longDate(new Date())) + ' · ' + esc(assistantWhat(S.user.perms))
        : 'أهلاً ' + esc(TEACHER.name) + '</strong><span>' + esc(longDate(new Date())) + ' · ' + esc(cls.name);
    const helloWho = S.user && S.user.role === 'assistant' ? String(S.user.name || 'م').charAt(0) : TEACHER.name.replace('أ. ', '').charAt(0);
    const assistantTop = (S.user && S.user.role === 'assistant')
        ? (!canDo('attendance') && canDo('students')
            ? card(sec('شغلك', 'الطلاب') + '<p class="f-p">المدرس مديك صلاحية الطلاب. من هنا تفتح الطلاب وتشوف بياناتهم.</p>' +
                '<div class="f-stu-actions"><a class="f-btn f-btn-primary f-btn-inline" href="#/students">افتح الطلاب</a></div>')
            : canDo('attendance')
            ? card(sec('شغلك النهاردة', DAYS[dow]) +
                (todayGroups.length
                    ? '<ul class="f-list">' + todayGroups.map((c) =>
                        '<li class="f-row"><div class="f-row-main"><span class="f-row-name">' + esc(c.name) + '</span>' +
                        '<span class="f-row-sub">' + (timeLabel(c.time) || 'من غير ميعاد') + ' · ' + rosterOf(c.id).length + ' طالب</span></div></li>').join('') + '</ul>' +
                      '<div class="f-stu-actions">' + btn('سجّل حضور النهاردة', 'openAttendance', { id: todayGroups[0].id }, 'primary') + '</div>'
                    : '<p class="f-p">مفيش حصة النهاردة في أقسامك. لو فيه حصة فاتت محتاجة تسجيل، افتح الحضور واختار اليوم.</p>' +
                      '<div class="f-stu-actions">' + '<a class="f-btn f-btn-quiet f-btn-inline" href="#/attendance">افتح الحضور</a></div>'))
            : card(sec('شغلك') + '<p class="f-p">المدرس مديك صلاحية القراءة بس. لو محتاج تسجّل حضور أو درجات، كلّمه يزوّد صلاحيتك.</p>'))
        : '';
    return '<div class="f-hello f-hello-teacher"><span class="f-avatar f-avatar-lg">' + esc(helloWho) + '</span>' +
        '<div><strong>' + helloLine + '</span></div></div>' +
        assistantTop +
        (todayGroups.length
            ? card(sec('النهاردة', DAYS[dow]) + '<ul class="f-list">' + todayGroups.map((c) => {
                const n = rosterOf(c.id).length;
                return '<li class="f-row"><div class="f-row-main"><span class="f-row-name">' + esc(c.name) + '</span>' +
                    '<span class="f-row-sub">' + (timeLabel(c.time) || 'من غير ميعاد') + ' · ' + n + ' طالب</span></div>' +
                    '<span class="f-stu-actions">' + btn('سجّل حضور', 'openAttendance', { id: c.id }, 'primary', true) + '</span></li>';
            }).join('') + '</ul>')
            : '') +
        firstRunCard(cls, roster) +
        '<div class="f-stats">' +
        stat('الطلاب', String(roster.length), cls.subject) +
        stat('حضور آخر يوم', lastRate === null ? '—' : lastRate + '٪', lastDate ? shortDate(lastDate) : 'مافيش تسجيل', lastRate !== null && lastRate < 75 ? 'bad' : 'good') +
        stat('متوسط الدرجات', avg === null ? '—' : avg + '٪', 'كل التقييمات') +
        stat('أيام غياب', String(absences), dates.length ? 'خلال ' + dates.length + ' أيام' : '', absences > 10 ? 'warn' : '') +
        '</div>' +
        '<div class="f-print-head"><h1>' + esc(TEACHER.name) + '</h1>' +
        '<p>' + esc(TEACHER.subject) + ' · ' + esc(cls.name) + (groupLine(cls) ? ' · ' + esc(groupLine(cls)) : '') + ' · ' + esc(longDate(new Date())) + '</p></div>' +
        '<div class="f-print-only">' + sectionSummaryTable(roster) + '</div>' +
        (canDo('students') ? dailyEditor(cls) : '') +
        '<div class="f-dash-actions">' + btn('اطبع ملخص المجموعة', 'print', null, 'quiet', true) + '</div>' +
        card(sec('مهارات المجموعة', weakest ? 'أضعف مهارة: ' + weakest.short : '') +
            (roster.length ? skillBars(skillAvgs) : empty('ضيف طلاب الأول.')) +
            '<a class="f-link" href="#/skills">عدّل مهارات الطلاب</a>') +
        card(sec('حضور الحصص', chart.length ? 'آخر ' + chart.length + ' حصة' : '') +
            (chart.length ? dayBars(chart.map((d) => {
                const dd = fromIso(d);
                return { label: DAYS[dd.getDay()].replace('ال', ''), value: dayRate(cls.id, d), title: longDate(dd) };
            })) : empty('مافيش تسجيل حضور لسه.'))) +
        card(sec('أوائل المجموعة', roster.length ? studentsWord(roster.length) : '') +
            (ranks.length ? '<ul class="f-list">' + ranks.slice(0, 3).map((r, i) =>
                '<li class="f-row">' + medal(i + 1) + '<span class="f-row-name">' + esc(r.student.name) + '</span>' +
                '<span class="f-row-meta">' + (r.average === null ? '—' : r.average + '٪') + '</span>' +
                '<span class="f-score">' + r.score + '</span></li>').join('') + '</ul>' : empty('ضيف طلاب الأول.')) +
            '<a class="f-link" href="#/honor">الترتيب الكامل</a>') +
        card(sec('محتاجين متابعة', watch.length ? watch.length + ' طالب' : '') +
            (watch.length ? '<ul class="f-list">' + watch.map((w) => {
                const st = w.st;
                return '<li class="f-row"><span class="f-avatar">' + esc(st.name.charAt(0)) + '</span>' +
                    '<div class="f-row-main"><span class="f-row-name">' + esc(st.name) + '</span>' +
                    '<span class="f-row-sub">' + esc(w.why) + '</span></div>' +
                    '<span class="f-stu-actions">' + btn('تقريره', 'openReport', { id: st.id }, 'quiet', true) + '</span></li>';
            }).join('') + '</ul>' : empty('تمام — مافيش حد محتاج متابعة دلوقتي.'))) +
        '<div class="f-actions"><a class="f-btn f-btn-primary f-btn-inline" href="#/students">إضافة طالب</a>' +
        '<a class="f-btn f-btn-quiet f-btn-inline" href="#/students">دوّر على طالب</a>' +
        '<a class="f-btn f-btn-quiet f-btn-inline" href="#/attendance">سجّل حضور النهاردة</a>' +
        '<a class="f-btn f-btn-quiet f-btn-inline" href="#/grades">ادخل درجات</a></div>';
}

/* ============================= 13. CLASSES ============================ */
/* صفحة الأقسام: تضيف قسم، تمسح قسم، وتدخل على طلاب أي قسم */
/* ملخص القسم للورق: بيتشاف في الطباعة بس */
function sectionSummaryTable(roster) {
    if (!roster.length) return '';
    return '<table class="f-table"><thead><tr><th>الطالب</th><th>الحضور</th><th>الغياب</th><th>المتوسط</th></tr></thead><tbody>' +
        roster.map((st) => {
            const att = studentAttendance(st);
            const avg = studentAverage(st);
            return '<tr><td>' + esc(st.name) + '</td><td>' + attLabel(att) + '</td><td>' + att.absent + '</td><td>' + (avg === null ? '—' : avg + '٪') + '</td></tr>';
        }).join('') + '</tbody></table>';
}

/* أول مرة بيدخل: تلات خطوات، وبتختفي لوحدها أو بالزرار */
function firstRunCard(cls, roster) {
    if (S.nudgeOff) return '';
    if (!S.user || S.user.role !== 'teacher') return '';
    const noDays = !(Array.isArray(cls.days) && cls.days.length);
    const noTime = !cls.time;
    const missing = roster.filter((st) => !st.entry);
    const done1 = !noDays && !noTime;
    const done2 = missing.length === 0;
    if (done1 && done2) return '';
    const step = (n, done, title, note, action) =>
        '<li class="f-row f-nudge-row"><span class="f-nudge-n' + (done ? ' is-done' : '') + '">' + (done ? '✓' : n) + '</span>' +
        '<div class="f-row-main"><span class="f-row-name">' + title + '</span><span class="f-row-sub">' + note + '</span></div>' +
        '<span class="f-stu-actions">' + action + '</span></li>';
    return card('<div class="f-nudge-head"><div><span class="f-sheet-kicker">٣ خطوات</span>' +
        '<h2 class="f-sheet-name">خلّص مجموعتك قبل ما تبعث الأكود</h2></div>' +
        btn('خبّيها', 'nudgeOff', null, 'quiet', true) + '</div>' +
        '<ul class="f-list">' +
        step(1, done1, 'أيام وميعاد المجموعة', done1 ? 'متظبط' : (noDays ? 'المجموعة لسه من غير يوم أو ميعاد' : 'ميعاد المجموعة لسه مش متحدد'), done1 ? '' : btn('ظبط', 'nudgeGo', null, 'primary', true)) +
        step(2, done2, 'أكواد الطلاب', done2 ? 'كل الطلاب عندهم كود' : missing.length + ' طالب من غير كود', done2 ? '' : btn('طلّع الأكواد', 'nudgeCodes', null, 'primary', true)) +
        step(3, done1 && done2, 'ابعت الأكواد', 'انسخهم وابعتهم لكل طالب', btn('انسخ الأكواد', 'nudgeCopy', null, 'quiet', true)) +
        '</ul>' +
        (S.ui.nudgeMsg ? '<p class="f-ok">' + esc(S.ui.nudgeMsg) + '</p>' : ''), 'f-nudge');
}

/* كشف المجموعة: ملف يفتح في إكسل + ورقة تتطبع باليد */
function groupFileRows(cls) {
    return rosterOf(cls.id).map((st, i) => ({
        n: i + 1, name: st.name || '', code: st.entry || '',
        sphone: st.sphone || '', gphone: st.phone || ''
    }));
}
function downloadGroupSheet(cls) {
    if (!cls) return;
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const head = ['#', 'اسم الطالب', 'كود الطالب', 'تليفون الطالب', 'تليفون ولي الأمر', 'ملاحظات', 'حضور', 'واجب'];
    const lines = [head.map(q).join(',')];
    groupFileRows(cls).forEach((r) => lines.push([r.n, r.name, r.code, r.sphone, r.gphone, '', '', ''].map(q).join(',')));
    const csv = '\ufeff' + lines.join('\r\n');
    try {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'طلبة-' + String(className(cls) || 'المجموعة').replace(/[\\/:*?"<>|]/g, '-') + '-' + todayIso() + '.csv';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { try { URL.revokeObjectURL(url); a.remove(); } catch (e) { /* gone */ } }, 1500);
        copyToast('نزل ملف المجموعة ✓');
    } catch (e) {
        S.err = 'مش قادر أنزّل الملف على الجهاز ده.';
        render();
    }
}
function groupSessions(cls, period) {
    const span = period === '1m' ? 28 : 14;
    const days = Array.isArray(cls && cls.days) ? cls.days.map(Number) : [];
    const out = [];
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    for (let i = 0; i < span; i++) {
        /* يوم بيوم بالتقويم مش ٨٦٤٠٠٠٠٠ ثانية، عشان يوم تغيير التوقيت مايخربش الحساب */
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        if (!days.length) { if (d.getDay() === start.getDay()) out.push(d); continue; }
        if (days.indexOf(d.getDay()) >= 0) out.push(d);
    }
    return out;
}
/* ورقة حصة واحدة: عرضي، يوم وتاريخ فوق، وعمود «غياب» يتعلّم عليه اللي غاب، والباقي حاضر */
function dayTimes(cls) {
    if (!cls) return [''];
    if (Array.isArray(cls.times) && cls.times.length) return cls.times.filter(Boolean);
    return [cls.time ? String(cls.time) : ''];
}

function lessonSheetHtml(cls, iso) {
    if (!cls) return '';
    const roster = rosterOf(cls.id).slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ar'));
    const day = iso || dateForClass(cls);
    const times = dayTimes(cls);
    const n = Math.max(1, times.length);
    const head = times.map((t) =>
        '<th class="ab"><span class="tm">' + esc(timeLabel(t) || 'الحصة') + '</span>' +
        '</th>').join('');
    const cell = '<div class="cell">' +
        '<span class="t" title="حاضر"><i><b>ح</b></i></span><span class="t" title="غائب"><i><b>غ</b></i></span>' +
        '<span class="t" title="متأخر"><i><b>ت</b></i></span><span class="t" title="مستأذن"><i><b>إ</b></i></span></div>';
    const body = roster.map((st, i) =>
        '<tr><td class="n">' + (i + 1) + '</td><td class="nm">' + esc(st.name) + '</td>' +
        times.map(() => '<td class="ab">' + cell + '</td>').join('') +
        '<td class="nt"></td></tr>').join('');
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
        '<title>حضور ' + esc(className(cls)) + '</title><style>' +
        '@page{size:A4 landscape;margin:10mm}' +
        '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
        'body{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#000;margin:0;background:#fff}' +
        'table{width:100%;border-collapse:collapse;table-layout:fixed}' +
        'thead{display:table-header-group}' +
        'tr{page-break-inside:avoid;break-inside:avoid}' +
        '.hdr{padding:0 0 5mm}' +
        '.hdr h1{font-size:16pt;margin:0 0 2mm;font-weight:800}' +
        '.hdr p{font-size:11pt;margin:0}' +
        'th,td{border:1pt solid #000;padding:1.2mm 2mm}' +
        'th{font-size:10.5pt;font-weight:800;background:#fff}' +
        'th.n,td.n{width:4mm;text-align:center;font-size:8.5pt;padding:2.4mm .1mm}' +
        'td.nm{width:62mm;font-size:12pt;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        'th.ab,td.ab{width:12mm;text-align:center}' +
        'th.ab .tm{display:block;font-size:10pt;font-weight:800}' +
        'th.ab .gh{display:block;font-size:6pt;font-weight:700;margin-top:1mm}' +
        'td.ab{padding:.6mm}' +
        '.cell{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.15mm;font-size:6.4pt;line-height:1}' +
        '.t{display:flex;align-items:center;justify-content:center}' +
        '.t i{position:relative;display:block;width:2.9mm;height:2.9mm;border:.7pt solid #000}' +
        '.t i b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:4.4pt;font-weight:700;color:#8a8a8a;line-height:1}' +
        'td.nt{width:auto}' +
        '</style></head><body>' +
        '<div class="hdr"><h1>حضور — ' + esc(className(cls)) + '</h1>' +
        '<p>' + esc(DAYS[new Date(day + 'T00:00:00').getDay()]) + ' ' + esc(fmtIso(day)) + ' · ' +
        esc(TEACHER.name) + ' · ' + esc(TEACHER.subject) + ' · ' + esc(studentsWord(roster.length)) +
        ' · ' + (n > 1 ? n + ' حصص في اليوم' : 'حصة واحدة') +
        ' · علّم في كل حصة على حالة كل طالب · ح حاضر · غ غائب · ت متأخر · إ مستأذن</p></div>' +
        '<table><thead><tr><th class="n">#</th><th class="nm">اسم الطالب</th>' + head +
        '<th class="nt">ملاحظات</th></tr></thead>' +
        '<tbody>' + body + '</tbody></table></body></html>';
}

function printLessonSheet(cls, iso) {
    const html = lessonSheetHtml(cls, iso);
    if (!html) return;
    try {
        const f = document.createElement('iframe');
        f.setAttribute('aria-hidden', 'true');
        f.style.cssText = 'position:fixed;left:-9999px;top:0;width:0;height:0;border:0';
        document.body.appendChild(f);
        const d = f.contentWindow.document;
        d.open(); d.write(html); d.close();
        setTimeout(function () {
            try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { /* blocked */ }
            setTimeout(function () { try { f.remove(); } catch (e) { /* gone */ } }, 2000);
        }, 350);
    } catch (e) {
        S.err = 'مش قادر أفتح ورقة الطباعة.';
        render();
    }
}

function groupSheetHtml(cls, period) {
    if (!cls) return '';
    const per = period === '1m' ? '1m' : '2w';
    const sessions = groupSessions(cls, per);
    const rows = groupFileRows(cls);
    const cell = '<div class="cell">' +
        '<span class="t" title="حاضر"><i><b>ح</b></i></span><span class="t" title="غائب"><i><b>غ</b></i></span>' +
        '<span class="t" title="متأخر"><i><b>ت</b></i></span><span class="t" title="مستأذن"><i><b>إ</b></i></span></div>';
    const head = sessions.map((d) => '<th class="sc"><span class="d1">' + esc(DAYS[d.getDay()]) + '</span>' +
        '<span class="d2">' + d.getDate() + '/' + (d.getMonth() + 1) + '</span></th>').join('');
    const body = rows.map((r) => '<tr><td class="n">' + r.n + '</td><td class="nm">' + esc(r.name) + '</td>' +
        sessions.map(() => '<td class="c">' + cell + '</td>').join('') + '<td class="nt"></td></tr>').join('');
    const from = sessions.length ? (sessions[0].getDate() + '/' + (sessions[0].getMonth() + 1)) : '';
    const to = sessions.length ? (sessions[sessions.length - 1].getDate() + '/' + (sessions[sessions.length - 1].getMonth() + 1)) : '';
    const perLabel = per === '1m' ? 'شهر' : 'أسبوعين';
    const landscape = per === '1m';
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
        '<title>كشف ' + esc(className(cls)) + ' — ' + perLabel + '</title><style>' +
        '@page{size:A4 ' + (landscape ? 'landscape' : 'portrait') + ';margin:8mm}' +
        '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
        'body{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#000;margin:0;background:#fff}' +
        'table{width:100%;border-collapse:collapse;table-layout:fixed}' +
        'thead{display:table-header-group}' +
        'tr{page-break-inside:avoid;break-inside:avoid}' +
        '.hdr{padding:0 0 2.5mm}' +
        '.hdr h1{font-size:13pt;margin:0 0 1mm;font-weight:800}' +
        '.hdr p{font-size:9pt;margin:0}' +
        'th,td{border:1pt solid #000;padding:1mm}' +
        'th{font-size:8pt;font-weight:800}' +
        '.sc{width:' + (landscape ? '13mm' : '15mm') + '}' +
        '.sc .d1{display:block;font-size:7pt;font-weight:700}' +
        '.sc .d2{display:block;font-size:7.5pt}' +
        'th.n,td.n{width:4mm;text-align:center;font-size:7.5pt;padding:2.4mm .1mm}' +
        'td.nm{width:34mm;font-size:9.5pt;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        'td.nt{width:auto}' +
        'td.c{padding:.4mm}' +
        '.cell{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.15mm;font-size:' + (landscape ? '6pt' : '6.4pt') + ';line-height:1}' +
        '.t{display:flex;align-items:center;justify-content:center}' +
        '.t i{position:relative;display:block;width:3.1mm;height:3.1mm;border:.7pt solid #000}' +
        '.t i b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:4.4pt;font-weight:700;color:#8a8a8a;line-height:1}' +
        '</style></head><body>' +
        '<div class="hdr"><h1>كشف حضور — ' + esc(className(cls)) + '</h1>' +
        '<p>' + esc(TEACHER.name) + ' · ' + esc(TEACHER.subject) + ' · ' + perLabel +
        ' · ح حاضر · غ غائب · ت متأخر · إ مستأذن' +
        (from ? ' · من ' + from + ' إلى ' + to : '') + ' · ' + sessions.length + ' حصة</p></div>' +
        '<table><thead>' +
        '<tr><th class="n">#</th><th class="nm">اسم الطالب</th>' + head + '<th class="nt">ملاحظات</th></tr>' +
        '</thead><tbody>' + body + '</tbody></table></body></html>';
}
/* ===== تنزيل الكشف PDF: نفس ورقة الطباعة بالحرف، متصوّرة بدقة عالية جوه ملف PDF حقيقي =====
   ليه صورة مش نص؟ عشان العربي يطلع مضبوط وموصول صح على أي متصفح من غير أي مكتبة بره،
   والملف بيشتغل أوفلاين 100%. */
function sheetPage(per) {
    return per === '1m'
        ? { w: 1123, h: 794, pw: 841.89, ph: 595.28 }
        : { w: 794, h: 1123, pw: 595.28, ph: 841.89 };
}

function pdfFromJpegPages(pages, pw, ph) {
    const enc = new TextEncoder();
    const chunks = [];
    let len = 0;
    const push = (x) => {
        const b = typeof x === 'string' ? enc.encode(x) : x;
        chunks.push(b); len += b.length;
    };
    const offsets = [];
    push('%PDF-1.4\n');
    const obj = (n, body) => { offsets[n] = len; push(n + ' 0 obj\n' + body + '\nendobj\n'); };
    const n = pages.length;
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    const kids = [];
    for (let i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(2, '<< /Type /Pages /Count ' + n + ' /Kids [' + kids.join(' ') + '] >>');
    for (let i = 0; i < n; i++) {
        const pn = 3 + i * 3, cn = pn + 1, imn = pn + 2;
        obj(pn, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph +
            '] /Resources << /XObject << /Im' + i + ' ' + imn + ' 0 R >> >> /Contents ' + cn + ' 0 R >>');
        const stream = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im' + i + ' Do Q';
        obj(cn, '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream');
        const jpg = pages[i];
        offsets[imn] = len;
        push(imn + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + jpg.w + ' /Height ' + jpg.h +
            ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.bytes.length +
            ' >>\nstream\n');
        push(jpg.bytes);
        push('\nendstream\nendobj\n');
    }
    const total = 3 + n * 3;
    const xref = len;
    let x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for (let i = 1; i < total; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    push(x);
    push('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    const out = new Uint8Array(len);
    let p = 0;
    chunks.forEach((c) => { out.set(c, p); p += c.length; });
    return out;
}

async function sheetPdfBytes(cls, per) {
    return sheetPdfBytesFromHtml(groupSheetHtml(cls, per), per);
}

async function sheetPdfBytesFromHtml(html, per) {
    const page = sheetPage(per);
    if (!html) return null;
    const extra = '<style>html,body{background:#fff}body{margin:0;padding:8mm}' +
        '@page{size:auto;margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>';
    const doc = html.replace('</head>', extra + '</head>');
    const f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true');
    f.style.cssText = 'position:fixed;left:-10000px;top:0;border:0;width:' + page.w + 'px;height:300px';
    document.body.appendChild(f);
    try {
        const d = f.contentWindow.document;
        d.open(); d.write(doc); d.close();
        await new Promise((r) => setTimeout(r, 420));
        const docH = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight, page.h);
        f.style.height = docH + 'px';
        await new Promise((r) => setTimeout(r, 160));
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + page.w + '" height="' + docH + '">' +
            '<foreignObject x="0" y="0" width="' + page.w + '" height="' + docH + '">' +
            new XMLSerializer().serializeToString(d.documentElement) + '</foreignObject></svg>';
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        await img.decode();
        const scale = 2;
        const full = document.createElement('canvas');
        full.width = page.w * scale;
        full.height = Math.round(docH * scale);
        const fx = full.getContext('2d');
        fx.fillStyle = '#fff';
        fx.fillRect(0, 0, full.width, full.height);
        fx.drawImage(img, 0, 0, full.width, full.height);
        const pageH = page.h * scale;
        const count = Math.max(1, Math.ceil(full.height / pageH));
        const pages = [];
        for (let i = 0; i < count; i++) {
            const c = document.createElement('canvas');
            c.width = full.width;
            c.height = pageH;
            const cx = c.getContext('2d');
            cx.fillStyle = '#fff';
            cx.fillRect(0, 0, c.width, c.height);
            cx.drawImage(full, 0, -i * pageH);
            const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
            pages.push({ bytes: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height });
        }
        return pdfFromJpegPages(pages, page.pw, page.ph);
    } finally {
        try { f.remove(); } catch (e) { /* gone */ }
    }
}

async function downloadLessonPdf(cls) {
    if (!cls || S.ui.pdfBusy) return;
    S.ui.pdfBusy = true;
    S.ui.pdfMsg = '';
    render();
    try {
        const bytes = await sheetPdfBytesFromHtml(lessonSheetHtml(cls), '1m');
        if (!bytes) throw new Error('no sheet');
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'حصة-' + className(cls) + '.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* gone */ } }, 5000);
        S.ui.pdfMsg = 'نزل ملف PDF (' + Math.max(1, Math.round(bytes.length / 1024)) + ' كيلو).';
    } catch (e) {
        S.ui.pdfMsg = 'مش قادر أجهّز الـPDF. جرّب «نسخة للطباعة» واختار «حفظ كـPDF».';
    }
    S.ui.pdfBusy = false;
    render();
}

async function downloadSheetPdf(cls, per) {
    if (!cls || S.ui.pdfBusy) return;
    S.ui.pdfBusy = true;
    S.ui.pdfMsg = '';
    render();
    try {
        const bytes = await sheetPdfBytes(cls, per);
        if (!bytes) throw new Error('no sheet');
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'حضور-' + className(cls) + '-' + (per === '1m' ? 'شهر' : 'أسبوعين') + '.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* gone */ } }, 5000);
        S.ui.pdfMsg = 'نزل ملف PDF (' + Math.max(1, Math.round(bytes.length / 1024)) + ' كيلو).';
    } catch (e) {
        S.ui.pdfMsg = 'مش قادر أجهّز الـPDF. جرّب «نسخة للطباعة» واختار «حفظ كـPDF».';
    }
    S.ui.pdfBusy = false;
    render();
}

function printGroupSheet(cls, period) {
    const html = groupSheetHtml(cls, period);
    if (!html) return;
    try {
        const f = document.createElement('iframe');
        f.setAttribute('aria-hidden', 'true');
        f.style.cssText = 'position:fixed;left:-9999px;top:0;width:0;height:0;border:0';
        document.body.appendChild(f);
        const d = f.contentWindow.document;
        d.open(); d.write(html); d.close();
        setTimeout(function () {
            try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { /* blocked */ }
            setTimeout(function () { try { f.remove(); } catch (e) { /* gone */ } }, 2000);
        }, 350);
    } catch (e) {
        S.err = 'مش قادر أفتح ورقة الطباعة.';
        render();
    }
}

function viewClasses() {
    const cls = currentClass();
    const ui = S.ui;
    const groups = depts();

    const groupRow = (c, mixed) => {
        const n = rosterOf(c.id).length;
        const g = groupLine(c);
        const actions = (canDo('sections') ? btn('تعديل', 'editClass', { id: c.id }, 'open', true) + btn('مين يشوف', 'openAudience', { kind: 'class', id: c.id }, 'quiet', true) : '') +
              btn('طلابه', 'openStudents', { id: c.id }, 'quiet', true) +
              btn('نزّل ملف الطلبة', 'dlStudents', { id: c.id }, 'quiet', true) +
              btn('نسخة للطباعة', 'printSheet', { id: c.id }, 'quiet', true) +
              btn('نزّل PDF', 'pdfSheet', { id: c.id }, 'quiet', true) +
              (canDo('delete') ? '<span class="f-row-del">' + btn('امسح', 'askRemoveClass', { id: c.id }, 'danger-quiet', true) + '</span>' : '');
        return '<li class="f-row f-row-class"><div class="f-row-main"><span class="f-row-name">' + esc(className(c)) +
            (cls && c.id === cls.id ? '<span class="f-now">الحالي</span>' : '') + '</span>' +
            '<span class="f-row-sub">' + (g ? '<b>' + esc(g) + '</b> · ' : '') + studentsWord(n) +
            (mixed ? ' · يشوفه: ' + esc(audienceLabel(c.audience, rosterOf(c.id))) : '') +
            (c.examPlace ? '<br>الامتحان في: ' + esc(c.examPlace) : '') +
            (c.waGroup ? '<br><a class="f-link" href="' + esc(fixUrl(c.waGroup)) + '" target="_blank" rel="noreferrer">جروب المجموعة</a>' : '') +
            (c.payUrl ? '<br><a class="f-link" href="' + esc(fixUrl(c.payUrl)) + '" target="_blank" rel="noreferrer">لينك الدفع</a>' : '') +
            '</span></div>' +
            '<span class="f-row-actions">' + actions + '</span></li>';
    };

    const blocks = [];
    groups.forEach((d, di) => {
        const mixed = deptAudience(d) === 'مختلف';
        const dayLine = deptDays(d);
        blocks.push('<div class="f-card f-dept ' + accClass6(di) + '">' +
            '<div class="f-dept-head">' +
            '<div class="f-dept-top"><h2 class="f-dept-name">' + esc(d.year) + '</h2>' +
            '<span class="f-dept-count">' + esc(studentsWord(deptStudents(d))) + '</span></div>' +
            '<div class="f-dept-sub">' + esc(d.type) + ' · ' + esc(deptSubject(d)) + ' · ' + esc(groupsWord(d.groups.length)) +
            (dayLine ? ' · ' + esc(dayLine) : '') + '</div>' +
            '<p class="f-dept-see">يشوفه: ' + esc(deptAudience(d)) + '</p>' +
            '</div>' +
            (d.groups.length
                ? '<ul class="f-list f-list-gap">' + d.groups.map((c) => groupRow(c, mixed)).join('') + '</ul>'
                : '<p class="f-dept-empty">لسه مفيش مجموعات في القسم ده. ضيف أول مجموعة بـ«ضيف مجموعة هنا».</p>') +
            (canDo('sections') ? '<div class="f-stu-actions f-dept-actions">' + btn('ضيف مجموعة هنا', 'newGroupIn', { id: d.key }, 'quiet', true) + '</div>' : '') +
            '</div>');
        if (canDo('sections') && ui.editClassId && d.groups.some((c) => c.id === ui.editClassId)) blocks.push(classForm(true));
        if (canDo('sections') && !ui.editClassId && ui.clsDept === d.key) blocks.push(classForm(false));
    });

    const head = sec('أقسامك', groups.length
        ? sectionsWord(groups.length) + ' · ' + groupsWord(classList().length) + ' · كل قسم بالسنة الدراسية ونوع الطالب، وجواه مجموعاته وطلابها'
        : '');

    const formOpen = canDo('sections') && !ui.editClassId && !ui.clsDept;
    const topBar = '';
    const topForm = '';
    const addForm = formOpen ? classForm(false) : '';

    return audiencePanel() +
        card(head + (groups.length ? '' : empty('مافيش أقسام لسه. القسم بيتعمل بأول مجموعة جواه: اختار السنة الدراسية ونوع الطالب.'))) +
        topBar + topForm +
        blocks.join('') +
        addForm +
        (canDo('delete') ? card(sec('ابدأ من الأول') +
            '<p class="f-p">لو مش محتاج اللي في القسم المفتوح، امسح بياناته وابدأ من الأول. باقي الأقسام ماتتأثرش. اللي هتمسحه مابيرجعش.</p>' +
            btn('امسح بيانات القسم', 'askReset', null, 'danger-quiet')) : '');
}

/* لوحة الجمهور: الكل / الكل ما عدا / دول بس — نفس اللوحة للقسم وللينك */
function audiencePanel() {
    const a = S.ui.aud;
    if (!a) return '';
    const cls = currentClass();
    const roster = cls ? rosterOf(cls.id) : [];
    const modes = [['all', 'الكل'], ['except', 'الكل ما عدا'], ['only', 'دول بس']];
    const pick = Array.isArray(a.ids) ? a.ids : [];
    return card(sec('مين يشوف: ' + a.title, 'الافتراضي الكل') +
        '<div class="f-chips" role="group" aria-label="الجمهور">' + modes.map((m) =>
            '<button type="button" class="f-chip' + ((a.mode || 'all') === m[0] ? ' is-on' : '') + '" data-act="audMode" data-mode="' + m[0] + '">' + m[1] + '</button>'
        ).join('') + '</div>' +
        ((a.mode || 'all') === 'all'
            ? '<p class="f-hint">كل طلبة المجموعة شايفينه.</p>'
            : '<div class="f-chips" role="group" aria-label="اختار الطلبة">' + roster.map((st) =>
                '<button type="button" class="f-chip' + (pick.indexOf(st.id) >= 0 ? ' is-on' : '') + '" data-act="audPick" data-id="' + esc(st.id) + '">' + esc(st.name) + '</button>'
              ).join('') + '</div>' +
              '<p class="f-hint">' + ((a.mode || 'all') === 'only' ? 'اللي تختاره هنا بس هو اللي هيشوفه.' : 'اللي تختاره هنا هو اللي مش هيشوفه، والباقي بيشوفوه.') + '</p>') +
        '<div class="f-stu-actions">' + btn('حفظ', 'saveAudience', null, 'primary') + btn('إلغاء', 'closeAudience', null, 'quiet') + '</div>');
}

/* فورم المجموعة: بيستخدم للجديد وللتعديل — نفس الحقول */
function classForm(editing) {
    const ui = S.ui;
    const days = Array.isArray(ui.clsDays) ? ui.clsDays : [];
    const inDept = !editing && !!ui.clsDeptLabel;
    const title = editing ? 'تعديل المجموعة' : (inDept ? 'ضيف مجموعة في ' + ui.clsDeptLabel : 'ضيف قسم جديد');
    const hint = editing
        ? 'غيّر السنة أو النوع أو الاسم أو الأيام، وانت حر تعدل وقت ما تحب.'
        : (inDept ? 'المجموعة دي هتتضاف جوه ' + ui.clsDeptLabel + '.' : 'القسم بيتحدد بالسنة الدراسية ونوع الطالب. المجموعات بتتضاف بعد كده من كارت القسم.');
    const years = yearList();
    const types = typeList();
    const yearNow = ui.clsYear || years[0];
    const typeNow = ui.clsType || types[0];
    const yearSel = listField({ label: 'السنة الدراسية', model: 'clsYear', list: years, cur: yearNow, kind: 'year' });
    const typeSel = listField({ label: 'نوع الطالب', model: 'clsType', list: types, cur: typeNow, kind: 'type' });
    /* جوه قسم موجود: السنة والنوع جايين من القسم، مش بنسأله تاني */
    const deptFixed = (inDept || editing)
        ? '<div class="f-dept-fixed"><span>السنة الدراسية: <b>' + esc(yearNow) + '</b></span>' +
          '<span>نوع الطالب: <b>' + esc(typeNow) + '</b></span>' +
          '<span class="f-dept-fixed-note">جايين من القسم ده، ومش بيتغيروا هنا</span></div>'
        : '';
    const extras = (inDept && Array.isArray(ui.clsExtra)) ? ui.clsExtra : [];
    const extraRow = (g, i) => {
        const gd = Array.isArray(g && g.days) ? g.days : [];
        const chips = DAYS.map((d, di) =>
            '<button type="button" class="f-chip' + (gd.indexOf(di) >= 0 ? ' is-on' : '') + '" data-act="toggleExtraDay" data-i="' + i + '" data-day="' + di + '">' + d + '</button>'
        ).join('');
        return '<div class="f-extra">' +
            '<div class="f-extra-head"><span class="f-extra-t">مجموعة إضافية ' + (i + 1) + '</span>' +
            btn('امسحها', 'dropExtra', { i: i }, 'quiet', true) + '</div>' +
            '<label class="f-field"><span class="f-field-label">اسم المجموعة</span>' +
            '<input class="f-input" data-model="clsExtraName" data-i="' + i + '" value="' + esc((g && g.name) || '') + '" placeholder="مثال: مجموعة السبت"></label>' +
            '<div class="f-field"><span class="f-field-label">أيام المجموعة</span>' +
            '<div class="f-chips" role="group" aria-label="أيام المجموعة">' + chips + '</div>' +
            '<span class="f-hint">ينفع أكتر من يوم.</span></div>' +
            '<label class="f-field"><span class="f-field-label">ميعاد المجموعة</span>' +
            '<input class="f-input" type="time" dir="ltr" data-model="clsExtraTime" data-i="' + i + '" value="' + esc((g && g.time) || '') + '"></label>' +
            '</div>';
    };
    const extraBlock = (inDept)
        ? extras.map(extraRow).join('') +
          '<div class="f-stu-actions f-extra-add"><button type="button" data-act="addExtra" class="f-btn f-btn-quiet">+ ضيف مجموعة</button></div>'
        : '';
    const dayButtons = DAYS.map((d, i) =>
        '<button type="button" class="f-chip' + (days.indexOf(i) >= 0 ? ' is-on' : '') + '" data-act="toggleDay" data-day="' + i + '">' + d + '</button>'
    ).join('');
    return card(sec(title, hint) +
        '<form class="f-form f-form-cls" data-submit="' + (editing ? 'saveClass' : 'addClass') + '">' +
        '<fieldset class="f-fblock acc-0"><legend class="f-fblock-t">القسم والمادة</legend>' +
        ((inDept || editing) ? deptFixed : '<div class="f-form-row' + ((ui.typesOpen || ui.yearsOpen) ? ' has-open' : '') + '">' + yearSel + typeSel + '</div>') +
        '<div class="f-form-row"><label class="f-field"><span class="f-field-label">المادة</span>' +
        '<input class="f-input" data-model="clsSubject" value="' + esc(ui.clsSubject || '') + '" placeholder="لغة عربية"></label>' +
        '<label class="f-field"><span class="f-field-label">المرحلة</span>' +
        '<input class="f-input" data-model="clsStage" value="' + esc(ui.clsStage || '') + '" placeholder="ثانوي"></label></div>' +
        '</fieldset>' +
        ((!editing && !inDept)
            ? '<div class="f-stu-actions f-early-add"><button type="button" data-act="submit" class="f-btn f-btn-primary f-btn-wide">+ ضيف قسم جديد</button></div>' +
              '<div class="f-form-after"><span>بعد إنشاء القسم: المجموعة والزيادات (اختياري)</span></div>'
            : '') +
        ((!editing && !inDept) ? '' : '<fieldset class="f-fblock acc-1"><legend class="f-fblock-t">المجموعة</legend>' +
        '<label class="f-field"><span class="f-field-label">اسم المجموعة</span>' +
        '<input class="f-input" data-model="clsName" value="' + esc(ui.clsName || '') + '" placeholder="مثال: مجموعة الخميس"></label>' +
        '<div class="f-field"><span class="f-field-label">أيام المجموعة</span>' +
        '<div class="f-chips" role="group" aria-label="أيام المجموعة">' + dayButtons + '</div>' +
        '<span class="f-hint">دوس على اليوم أو الأيام اللي المجموعة بتجتمع فيها. ينفع أكتر من يوم.</span></div>' +
        '<label class="f-field"><span class="f-field-label">ميعاد المجموعة</span>' +
        '<input class="f-input" type="time" dir="ltr" data-model="clsTime" value="' + esc(ui.clsTime || '') + '"></label>' +
        '</fieldset>') +
        '<fieldset class="f-fblock acc-2"><legend class="f-fblock-t">زيادات (اختياري)</legend>' +
        '<label class="f-field"><span class="f-field-label">مكان الامتحان (اختياري)</span>' +
        '<input class="f-input" data-model="clsExam" value="' + esc(ui.clsExam || '') + '" placeholder="مثال: سنتر النور — الدور التاني"></label>' +
        '<label class="f-field"><span class="f-field-label">لينك جروب الواتساب (اختياري)</span>' +
        '<input class="f-input" dir="ltr" inputmode="url" data-model="clsWa" value="' + esc(ui.clsWa || '') + '" placeholder="https://chat.whatsapp.com/..."></label>' +
        '<label class="f-field"><span class="f-field-label">تليفون المدرس (بيظهر للطلبة وأولياء الأمور)</span>' +
        '<input class="f-input" dir="ltr" inputmode="tel" data-model="clsTeacherPhone" value="' + esc(ui.clsTeacherPhone || '') + '" placeholder="01012345678"></label>' +
        '<label class="f-field"><span class="f-field-label">لينك الدفع (اختياري)</span>' +
        '<input class="f-input" dir="ltr" inputmode="url" data-model="clsPay" value="' + esc(ui.clsPay || '') + '" placeholder="لينك فودافون كاش أو انستاباي"></label>' +
        '<p class="f-hint">الجروب ولينك الدفع بيظهروا للطلبة وأولياء الأمور في صفحة المجموعة، واللينك بيفتح بره التطبيق.</p>' +
        '</fieldset>' +
        ((!editing && !inDept) ? '' :
            '<div class="f-stu-actions">' +
            '<button type="button" data-act="submit" class="f-btn f-btn-primary' + (inDept ? ' f-btn-wide' : '') + '">' + (editing ? 'حفظ التعديلات' : 'أضف المجموعة') + '</button>' +
            (editing ? btn('إلغاء', 'cancelEditClass', null, 'quiet') : btn('إلغاء', 'closeGroupForm', null, 'quiet')) +
            '</div>') +
        '</form>');
}

/* ============================ 12b. FORUM ============================== */
function viewForum() {
    const me = S.user || {};
    const isStaff = me.role === 'teacher' || (me.role === 'assistant' && canDo('forum'));
    const canPost = me.role === 'teacher' || me.role === 'student' || (me.role === 'assistant' && canDo('forum'));
    const posts = (S.posts || []).slice().sort((a, b) => (String(a.ts) < String(b.ts) ? 1 : -1));
    const mine = (p) => p && p.authorUid && p.authorUid === me.uid;

    const rows = posts.length ? '<ul class="f-list">' + posts.map((p) => {
        const when = p.ts ? (shortWhen(p.ts) + ' · ' + clockOf(p.ts)) : '';
        const who = p.role === 'teacher' ? 'المدرس' : p.role === 'assistant' ? 'مساعد' : 'طالب';
        const del = (isStaff || mine(p)) ? btn('امسح', 'removePost', { id: p.id }, 'quiet', true) : '';
        const open = S.ui.replyTo === p.id;
        const reps = (S.replies && S.replies[p.id]) || null;
        const count = reps ? reps.length : (p.replies || 0);
        const replyBox = open
            ? '<div class="f-replies">' +
              (reps === null ? '<p class="f-hint">بيحمّل الردود…</p>' : (reps.length
                  ? '<ul class="f-list">' + reps.map((r) => {
                        const rwho = r.role === 'teacher' ? 'المدرس' : r.role === 'assistant' ? 'مساعد' : 'طالب';
                        const rdel = (isStaff || (r.authorUid && r.authorUid === me.uid)) ? btn('امسح', 'removeReply', { id: p.id, rid: r.id }, 'quiet', true) : '';
                        return '<li class="f-reply"><div class="f-reply-head"><span class="f-reply-name">' + esc(r.authorName || rwho) + '</span>' +
                            '<span class="f-reply-when">' + esc(r.ts ? shortWhen(r.ts) : '') + '</span>' + rdel + '</div>' +
                            '<p class="f-reply-text">' + esc(r.text) + '</p></li>';
                    }).join('') + '</ul>'
                  : '<p class="f-hint">مفيش ردود لسه.</p>')) +
              (canPost
                  ? '<form class="f-form f-form-top" data-submit="addReply" data-id="' + esc(p.id) + '">' +
                    '<label class="f-field"><span class="f-field-label">ردك</span>' +
                    '<textarea class="f-input f-textarea" rows="2" data-model="replyText" placeholder="اكتب رد قصير">' + esc(S.ui.replyText || '') + '</textarea></label>' +
                    '<div class="f-stu-actions"><button type="button" data-act="submit" class="f-btn f-btn-primary">ابعت الرد</button>' +
                    btn('إغلاق', 'closeReplies', null, 'quiet') + '</div></form>'
                  : '') +
              '</div>'
            : '';
        return '<li class="f-post"><div class="f-post-head"><span class="f-post-name">' + esc(p.authorName || who) + '</span>' +
            '<span class="f-tag">' + esc(who) + '</span><span class="f-post-time">' + esc(when) + '</span></div>' +
            '<p class="f-post-text">' + esc(p.text) + '</p>' +
            '<div class="f-post-actions">' +
            btn(open ? 'اقفل الردود' : (count ? 'الردود (' + count + ')' : 'رد'), 'openReplies', { id: p.id }, 'quiet', true) + del +
            '</div>' + replyBox + '</li>';
    }).join('') + '</ul>' : empty('مافيش كلام في المنتدى لسه. أول واحد يكتب حاجة يبدأ الكلام.');

    return card(sec('منتدى الطلبة', posts.length ? posts.length + ' مشاركة · الأحدث فوق' : '') + rows +
        (canPost
            ? '<form class="f-form f-form-top" data-submit="addPost">' +
              '<label class="f-field"><span class="f-field-label">اكتب حاجة للفصل</span>' +
              '<textarea class="f-input f-textarea" rows="3" data-model="postText" placeholder="سؤال، فايدة، أو حاجة عايز تقولها">' + esc(S.ui.postText || '') + '</textarea></label>' +
              '<button type="button" data-act="submit" class="f-btn f-btn-primary">انشر</button></form>'
            : '<p class="f-hint">المدرس لسه مأذنش لك تكتب في المنتدى. تقدر تقرا بس.</p>'));
}

/* ============================= 13a. TEAM ============================== */
function viewTeam() {
    if (!S.user || S.user.role !== 'teacher') return card(empty('الصفحة دي للمدرس بس.'));
    const ui = S.ui;
    const list = S.assistants || [];

    /* فورم واحد للمساعد: بيستخدمه «ضيف مساعد» و«تعديل» — نفس الحقول ونفس الشكل */
    const asstForm = (a) => {
        const editing = !!a;
        const ap = editing ? (ui.asstPerms || {}) : (ui.aPerms || {});
        const name = editing ? (ui.asstName || '') : (ui.aName || '');
        const mail = editing
            ? '<div class="f-field"><span class="f-field-label">الإيميل</span>' +
              '<div class="f-asst-mail" dir="ltr">' + esc(a.email || '') + '</div>' +
              '<span class="f-hint">الإيميل هو مفتاح دخوله ومش بيتغيّر من هنا. لو لازم يتغيّر، امسحه وضيفه تاني بالإيميل الجديد بنفس الصلاحيات.</span></div>'
            : '<label class="f-field"><span class="f-field-label">الإيميل</span>' +
              '<input class="f-input" dir="ltr" type="email" data-model="aEmail" value="' + esc(ui.aEmail || '') + '" placeholder="name@example.com"></label>';
        const pass = editing
            ? '<div class="f-form-row"><label class="f-field"><span class="f-field-label">كلمة السر الحالية</span>' +
              '<input class="f-input" dir="ltr" data-model="asstCur" value="' + esc(ui.asstCur || '') + '" placeholder="لو هتغيّرها"></label>' +
              '<label class="f-field"><span class="f-field-label">كلمة سر جديدة</span>' +
              '<input class="f-input" dir="ltr" data-model="asstNew" value="' + esc(ui.asstNew || '') + '" placeholder="٦ حروف على الأقل"></label></div>' +
              '<span class="f-hint">اكتب الحالية والجديدة وهتتغيّر على طول، والقديمة تبقى مش شغالة. لو مش عارفها، ابعتله رابط يغيّرها بنفسه.</span>'
            : '<label class="f-field"><span class="f-field-label">كلمة السر</span>' +
              '<input class="f-input" dir="ltr" data-model="aPass" value="' + esc(ui.aPass || '') + '" placeholder="٦ حروف على الأقل"></label>';
        const actions = editing
            ? '<div class="f-stu-actions">' + btn('حفظ', 'saveAssistant', { id: a.uid }, 'primary') +
              btn('ابعتله رابط كلمة سر', 'asstReset', { id: a.uid }, 'quiet') +
              btn('إلغاء', 'closeAsst', null, 'quiet') + '</div>'
            : '<button type="button" data-act="submit" class="f-btn f-btn-primary">أضف المساعد</button>';
        const msg = editing ? ui.asstMsg : ui.aMsg;
        const bad = editing ? ui.asstErr : ui.aErr;
        const body = '<div class="f-field"><span class="f-field-label">اسم المساعد</span>' +
            '<input class="f-input" data-model="' + (editing ? 'asstName' : 'aName') + '" value="' + esc(name) + '" placeholder="مثال: أ. محمد"></div>' +
            mail + pass +
            '<div class="f-field"><span class="f-field-label">هيعمل إيه؟</span>' +
            '<div class="f-chips" role="group" aria-label="صلاحيات المساعد">' + PERMS.map((pp) =>
                '<button type="button" class="f-chip' + (ap[pp[0]] ? ' is-on' : '') + '" data-act="' + (editing ? 'asstPerm' : 'aPerm') +
                '" data-key="' + pp[0] + '">' + esc(pp[1]) + '</button>'
            ).join('') + '</div>' +
            '<span class="f-hint">اللي مش مختاره مش هيشوفه ولا يقدر يعمله.</span></div>' +
            actions +
            (msg ? '<p class="' + (bad ? 'f-err' : 'f-ok') + '">' + esc(msg) + '</p>' : '');
        return editing
            ? '<li class="f-row f-asst-edit"><div class="f-row-main"><div class="f-form">' + body + '</div></div></li>'
            : '<form class="f-form" data-submit="addAssistant">' + body + '</form>';
    };

    const rows = list.length ? '<ul class="f-list">' + list.map((a) => {
        const mine = PERMS.filter((pp) => (a.perms || {})[pp[0]] === true).map((pp) => pp[1]);
        const del = btn('امسح', 'askRemoveAssistant', { id: a.uid }, 'quiet', true);
        return '<li class="f-row"><span class="f-avatar">' + esc(String(a.name || a.email || '?').charAt(0)) + '</span>' +
            '<div class="f-row-main"><span class="f-row-name">' + esc(a.name || a.email) + '</span>' +
            '<span class="f-row-sub">' + esc(a.email || '') + '<br>' + esc(mine.length ? 'بيعمل: ' + mine.join(' · ') : 'قراءة بس') + '</span></div>' +
            '<span class="f-row-actions">' + btn('تعديل', 'editAssistant', { id: a.uid }, 'open', true) + del + '</span></li>' +
            (ui.asstEdit === a.uid ? asstForm(a) : '');
    }).join('') + '</ul>' : empty('مافيش مساعدين لسه. ضيف واحد من تحت.');

    return card(sec('المساعدين', list.length ? list.length + ' مساعد' : '') + rows +
            '<p class="f-hint">المساعد بيدخل بإيميله وكلمة السر من باب «مساعد»، وبيشوف الأقسام والطلبة، وبيعمل اللي تسمح له بيه بس. دوس «تعديل» على أي مساعد تغيّر اسمه أو صلاحياته أو كلمة سره.</p>') +
        card(sec('ضيف مساعد') + asstForm(null));
}

/* ============================ 13b. STUDENTS =========================== */
/* صفحة الطلاب: زرار «إضافة طالب»، القايمة، وتقرير كل طالب */
/* بيدوّر بأي شكل للاسم: أحمد/احمد، فاطمة/فاطمه، مصطفى/مصطفي */
function arKey(v) {
    return String(v == null ? '' : v)
        .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
        .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
        .replace(/\u0649/g, '\u064A')
        .replace(/\u0626/g, '\u064A')
        .replace(/\u0624/g, '\u0648')
        .replace(/\u0629/g, '\u0647')
        .replace(/\s+/g, ' ')
        .toLowerCase();
}

function assessmentsOf(cls) {
    const seen = {};
    (S.students || []).filter((st) => st.classId === cls.id).forEach((st) => {
        Object.keys(st.grades || {}).forEach((t) => {
            const g = (st.grades || {})[t] || {};
            if (!seen[t] || !seen[t].max) seen[t] = { title: t, max: Number(g.max) || 0 };
        });
    });
    return Object.keys(seen).map((k) => seen[k]).filter((a) => a.max > 0).sort((a, b) => a.title.localeCompare(b.title));
}

function msgFromAssessment(cls, title, day) {
    const a = assessmentsOf(cls).find((x) => x.title === title);
    const d = new Date(day);
    const dow = isNaN(d.getTime()) ? '' : DAYS[d.getDay()];
    return 'امتحان ' + title + (dow ? ' يوم ' + dow : '') + (a && a.max ? '، من ' + a.max : '') + '.';
}

function tplSlots(text) {
    const out = [];
    String(text || '').replace(/\{([^{}]+)\}/g, (m, name) => {
        const n = String(name).trim();
        if (n && out.indexOf(n) < 0) out.push(n);
        return m;
    });
    return out;
}

function tplFill(text, vals) {
    return String(text || '').replace(/\{([^{}]+)\}/g, (m, name) => {
        const v = vals[String(name).trim()];
        return (v === undefined || v === null || String(v) === '') ? m : String(v);
    });
}

function tplList(cls) { return (cls && Array.isArray(cls.templates)) ? cls.templates : []; }

function dailyEditor(cls) {
    const date = String(S.ui.msgDate || todayIso());
    const cur = S.ui.msgText !== undefined ? String(S.ui.msgText || '') : msgFor(cls, date);
    const days = msgDays(cls).slice(0, 6);
    const tpls = tplList(cls);
    const using = S.ui.tplUse ? tpls.find((t) => t.id === S.ui.tplUse) : null;
    const slots = using ? tplSlots(using.text) : [];
    const vals = S.ui.tplVals || {};

    return card(sec('رسالة للطلبة وأولياء الأمور', 'بتظهر في اليوم اللي تختاره') +
        (tpls.length
            ? '<div class="f-field"><span class="f-field-label">رسايلي الجاهزة</span>' +
              '<div class="f-chips" role="group" aria-label="رسايل جاهزة">' + tpls.map((t) =>
                  '<button type="button" class="f-chip' + (S.ui.tplUse === t.id ? ' is-on' : '') + '" data-act="useTpl" data-id="' + esc(t.id) + '">' + esc(t.text.length > 28 ? t.text.slice(0, 28) + '…' : t.text) + '</button>').join('') + '</div>' +
              '<span class="f-hint">دوس على واحدة، املأ الفراغات، وبعدين اختار اليوم واحفظ. تقدر تمسح اللي مش محتاجه.</span></div>'
            : '') +
        (using
            ? '<div class="f-field"><span class="f-field-label">املأ الفراغات</span>' +
              slots.map((n) => '<label class="f-field"><span class="f-field-label">' + esc(n) + '</span>' +
                  '<input class="f-input" data-model="tplVal" data-slot="' + esc(n) + '" value="' + esc(vals[n] || '') + '"></label>').join('') +
              '<div class="f-stu-actions">' +
              btn('حطها في الرسالة', 'fillTpl', null, 'primary', true) +
              btn('امسح الرسالة الجاهزة', 'delTpl', { id: using.id }, 'quiet', true) +
              btn('رجوع', 'closeTpl', null, 'quiet', true) + '</div></div>'
            : '') +
        '<form class="f-form" data-submit="saveMsg">' +
        '<label class="f-field"><span class="f-field-label">اليوم</span>' +
        '<input class="f-input" dir="ltr" type="date" data-model="msgDate" value="' + esc(date) + '">' +
        '<span class="f-hint">الافتراضي النهاردة. غيّره لو عايز الرسالة تظهر في يوم تاني.</span></label>' +
        '<label class="f-field"><span class="f-field-label">نص الرسالة</span>' +
        '<textarea class="f-input f-textarea" rows="2" data-model="msgText" placeholder="مثال: امتحان النحو يوم الخميس، من 20.">' + esc(cur) + '</textarea>' +
        '<span class="f-hint">لو عايز تعملها رسالة جاهزة، حط الفراغات بين قوسين زي {اليوم} أو {الدرجة}، واحفظها من الزرار اللي تحت.</span></label>' +
        '<div class="f-stu-actions"><button type="button" data-act="submit" class="f-btn f-btn-primary">حفظ الرسالة</button>' +
        '<button type="button" data-act="submit" data-submit="saveTpl" class="f-btn f-btn-quiet">احفظها كرسالة جاهزة</button>' +
        (cls.waGroup ? '<a class="f-btn f-btn-quiet f-btn-inline" href="' + esc(fixUrl(cls.waGroup)) + '" target="_blank" rel="noreferrer">افتح جروب المجموعة</a>' : '') +
        '</div></form>' +
        (days.length
            ? '<div class="f-sec f-sec-tight"><span class="f-sec-hint">رسايل محفوظة</span></div><ul class="f-list">' + days.map((d) =>
                '<li class="f-row"><div class="f-row-main"><span class="f-row-name">' + esc(fmtIso(d)) +
                (d === todayIso() ? ' · النهاردة' : (d > todayIso() ? ' · جاية' : '')) + '</span>' +
                '<span class="f-row-sub">' + esc(msgFor(cls, d)) + '</span></div>' +
                '<span class="f-row-actions">' + btn('امسح', 'delMsg', { id: d }, 'quiet', true) + '</span></li>').join('') + '</ul>'
            : '') +
        '<p class="f-hint">الرسالة بتظهر للطلبة وأولياء الأمور في يومها بس، والرسالة اللي ليها يوم جاي بتفضل مستخبية لحد يومها. الرسايل القديمة بتفضل محفوظة. إحنا مش بنبعت واتساب لوحدنا: بتفتح الجروب وتلصقها.</p>');
}

function welcomeCard(who) {
    const seen = who === 'student' ? S.welcomedStudent : S.welcomedParent;
    if (seen) return '';
    const text = who === 'student'
        ? 'أهلاً بيك في ' + SITE.name + '. هنا تلاقي درجاتك وحضورك والمهارات وملفات المجموعة، ورسالة المدرس اليومية. حسابك بكود خاص بيك، ومتشاركوش مع حد.'
        : 'أهلاً بيك. الصفحة دي بتوريك تقرير ابنك: الحضور والدرجات والمهارات وملاحظات المدرس، ورسالة النهاردة. التقرير بيتحدّث لوحده كل ما المدرس يسجّل حاجة.';
    return card(sec('أهلاً') + '<p class="f-p">' + esc(text) + '</p>' +
        '<div class="f-stu-actions">' + btn('تمام', 'welcomeOff', { who: who }, 'primary', true) + '</div>', 'f-welcome');
}

function viewPrivacy() {
    return card(sec('الخصوصية', 'إيه اللي بيتحفظ ومين بيشوفه') +
        '<p class="f-p">اللي بيتحفظ: اسم الطالب، تليفونه وتليفون ولي أمره، حضوره في حصص المجموعة، درجاته، مستوى مهاراته، ملاحظات المدرس، ورسايل المدرس لولي الأمر.</p>' +
        '<p class="f-p">مين بيشوف إيه: المدرس بيشوف كل حاجة في أقسامه. المساعد بيشوف بس اللي المدرس أذنله فيه. الطالب بيشوف بياناته هو بس. ولي الأمر بيشوف تقرير ابنه هو بس.</p>' +
        '<p class="f-p">الأكواد: كود دخول كل طالب بيتحفظ في مكان منفصل، والطالب مابيشوفش كود زميله، ومفيش حد بيقدر يسرد أكواد الطلبة.</p>' +
        '<p class="f-p">فين البيانات: محفوظة على خدمات استضافة جوجل، ومحدش بيوصلها غير اللي معاه حسابه أو رابطه.</p>' +
        '<p class="f-p">رابط ولي الأمر: اللي معاه الرابط بيشوف تقرير الطالب من غير كلمة سر، فبلاش يتشارك بره الأسرة.</p>' +
        '<p class="f-p">لو عايز تمسح بيانات: كلّم المدرس، وهو بيقدر يمسح الطالب أو المجموعة من التطبيق.</p>' +
        '<p class="f-hint">البيانات دي لتنظيم المجموعة بس، ومابتتباعش ومابتتعرضش على حد.</p>' +
        '<p class="f-hint"><a class="f-link" href="#/">رجوع</a></p>');
}

/* خانة اختيار من قايمة المدرس + زرار يضيف ويمسح منها */
function listField(o) {
    const list = o.list;
    const isType = o.kind === 'type';
    const open = isType ? !!S.ui.typesOpen : !!S.ui.yearsOpen;
    const openAct = isType ? 'openTypes' : 'openYears';
    const delAct = isType ? 'delType' : 'delYear';
    const addKind = isType ? 'addType' : 'addYear';
    const addModel = isType ? 'newType' : 'newYear';
    const addLabel = isType ? '+ نوع' : '+ سنة';
    const ph = isType ? 'مثال: بكالوريا علمي' : 'مثال: تمهيدي';
    const hint = isType
        ? 'دوس × على النوع اللي مش عايزه. النوع اللي عليه قسم أو طالب مش هيتشال.'
        : 'دوس × على السنة اللي مش عايزها. السنة اللي عليها قسم مش هتتشال.';
    return '<div class="f-field"><span class="f-field-label">' + esc(o.label) + '</span>' +
        '<div class="f-pick-row">' +
        '<select class="f-input" data-model="' + o.model + '">' + list.map((v) =>
            '<option value="' + esc(v) + '"' + (o.cur === v ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select>' +
        '<button type="button" class="f-btn f-btn-quiet f-btn-sm" data-act="' + openAct + '">' + (open ? 'تمام' : addLabel) + '</button>' +
        '</div>' +
        (open ? '<div class="f-pick-manage">' +
            '<div class="f-chips">' + list.map((v) =>
                '<span class="f-chip is-on">' + esc(v) +
                '<button type="button" class="f-chip-x" data-act="' + delAct + '" data-name="' + esc(v) + '" aria-label="امسح ' + esc(v) + '">×</button></span>').join('') + '</div>' +
            '<div class="f-pick-row" data-submit="' + addKind + '">' +
            '<input class="f-input" data-model="' + addModel + '" value="' + esc(S.ui[addModel] || '') + '" placeholder="' + esc(ph) + '">' +
            '<button type="button" data-act="submit" class="f-btn f-btn-primary f-btn-sm">ضيف</button></div>' +
            '<span class="f-hint">' + esc(hint) + '</span></div>' : '') +
        '</div>';
}

function typePicker() {
    const cur = String(S.ui.stuType || '');
    const list = (S.types && S.types.length) ? S.types : STU_TYPES;
    return '<label class="f-field"><span class="f-field-label">نوع الطالب</span>' +
        '<select class="f-input" data-model="stuType">' +
        '<option value=""' + (cur ? '' : ' selected') + '>— من غير نوع —</option>' +
        list.map((t) => '<option value="' + esc(t) + '"' + (cur === t ? ' selected' : '') + '>' + esc(t) + '</option>').join('') +
        '</select><span class="f-hint">القايمة دي انت اللي بتظبطها من صفحة «الأقسام»، وتقدر تضيف أو تمسح منها.</span></label>';
}

/* أنواع الطلاب: قايمة المدرس، بيضيف ويمسح منها بنفسه */
function typesCard() {
    const list = (S.types && S.types.length) ? S.types : [];
    return card(sec('أنواع الطلاب', list.length ? list.length + ' نوع' : 'لسه مفيش أنواع') +
        (list.length
            ? '<div class="f-chips" role="group" aria-label="أنواع الطلاب">' + list.map((t) =>
                '<span class="f-chip is-on">' + esc(t) +
                '<button type="button" class="f-chip-x" data-act="delType" data-name="' + esc(t) + '" aria-label="امسح ' + esc(t) + '">×</button></span>').join('') + '</div>'
            : '<p class="f-hint">ضيف الأنواع اللي بتستخدمها، زي: عام، ثانوي عام، بكالوريا.</p>') +
        '<form class="f-form" data-submit="addType">' +
        '<label class="f-field"><span class="f-field-label">ضيف نوع</span>' +
        '<input class="f-input" data-model="newType" value="' + esc(S.ui.newType || '') + '" placeholder="مثال: بكالوريا علمي"></label>' +
        '<div class="f-stu-actions"><button type="button" data-act="submit" class="f-btn f-btn-primary">ضيف النوع</button></div></form>' +
        '<p class="f-hint">القايمة دي بتظهرلك وقت إضافة الطالب أو تعديله.</p>');
}

/* الرسايل بتتخزن في classes/{id}.msgs = { "2026-12-19": "النص" }، والمدرس بيختار اليوم */
function msgDays(cls) {
    const m = (cls && cls.msgs) || {};
    const keys = Object.keys(m).filter((k) => m[k]).sort().reverse();
    if (cls && cls.dailyText && cls.dailyDate && keys.indexOf(String(cls.dailyDate)) < 0) keys.push(String(cls.dailyDate));
    return keys.sort().reverse();
}
/* اللي فات والنهاردة بس — ده اللي الطالب وولي الأمر بيشوفوه */
function msgDaysShown(cls) {
    const today = todayIso();
    return msgDays(cls).filter((d) => d <= today);
}
function msgFor(cls, iso) {
    const m = (cls && cls.msgs) || {};
    if (m[iso]) return String(m[iso]);
    if (cls && cls.dailyText && String(cls.dailyDate || '') === iso) return String(cls.dailyText);
    return '';
}
function dailyCard(cls) {
    const today = todayIso();
    const mine = msgFor(cls, today);
    const older = msgDaysShown(cls).filter((d) => d !== today).slice(0, 3);
    if (!mine && !older.length) return '';
    return card(sec('رسايل المجموعة', mine ? 'رسالة النهاردة' : 'مفيش رسالة النهاردة') +
        (mine ? '<p class="f-p">' + esc(mine) + '</p>' : '<p class="f-hint">مفيش رسالة جديدة النهاردة لسه.</p>') +
        (older.length
            ? '<div class="f-sec f-sec-tight"><span class="f-sec-hint">رسايل فاتت</span></div><ul class="f-list">' +
              older.map((d) => '<li class="f-row"><div class="f-row-main"><span class="f-row-name">' + esc(fmtIso(d)) + '</span>' +
                  '<span class="f-row-sub">' + esc(msgFor(cls, d)) + '</span></div></li>').join('') + '</ul>'
            : ''));
}
function sectionLinksCard(cls) {
    if (!cls) return '';
    const bits = [];
    if (cls.waGroup) bits.push('<a class="f-btn f-btn-quiet f-btn-inline" href="' + esc(fixUrl(cls.waGroup)) + '" target="_blank" rel="noreferrer">جروب المجموعة على واتساب</a>');
    if (cls.payUrl) bits.push('<a class="f-btn f-btn-primary f-btn-inline" href="' + esc(fixUrl(cls.payUrl)) + '" target="_blank" rel="noreferrer">ادفع اشتراك المجموعة</a>');
    if (!bits.length) return '';
    return card(sec('المجموعة', cls.altName ? cls.altName : '') + '<div class="f-share">' + bits.join('') + '</div>' +
        (cls.examPlace ? '<p class="f-hint">الامتحان في: ' + esc(cls.examPlace) + '</p>' : ''));
}
function telLink(num) {
    const n = String(num || '').replace(/[^0-9+]/g, '');
    if (!n) return '';
    return '<a class="f-link" dir="ltr" href="tel:' + esc(n) + '">' + esc(num) + '</a>';
}
function phonesCard(student, cls) {
    const rows = [];
    if (student && student.sphone) rows.push(['تليفون الطالب', telLink(student.sphone)]);
    if (student && student.phone) rows.push(['تليفون ولي الأمر', telLink(student.phone)]);
    if (cls && cls.teacherPhone) rows.push(['تليفون المدرس', telLink(cls.teacherPhone)]);
    if (!rows.length) return '';
    return card(sec('التليفونات') + '<ul class="f-list">' + rows.map((r) =>
        '<li class="f-row"><span class="f-row-name">' + esc(r[0]) + '</span><span class="f-row-meta">' + r[1] + '</span></li>').join('') + '</ul>');
}
function privacyLink() {
    return '<p class="f-hint"><a class="f-link" href="#/privacy">الخصوصية: إيه اللي بيتحفظ ومين بيشوفه</a></p>';
}

/* كارت الطالب: كل حاجة عنه في مكان واحد، ومن غير تابات */
function studentCardPanel(st, cls) {
    const att = studentAttendance(st);
    const mine = gradesOf(st);
    const avg = studentAverage(st);
    const hwt = hwTally(st);
    const miss = missedOf(st, 4);
    const liveRows = ranking(cls.id);
    const place = liveRows.findIndex((r) => r.student.id === st.id) + 1;
    const dates = Object.keys(st.attendance || {}).sort().slice(-6);
    const hwToday = hwOf(st, todayIso());
    const isT = S.user && S.user.role === 'teacher';
    const canEdit = canDo('students');
    const link = parentLink(st, cls);

    /* سطر واحد يلخّص كل حاجة */
    const bits = [];
    if (att.marked) bits.push('غايب ' + att.absent + ' من ' + att.marked + ' حصة');
    if (hwt.n) bits.push('ما سلّمش الواجب ' + hwt.n + ' مرة');
    if (avg !== null) bits.push('متوسطه ' + avg + '٪');
    if (place > 0) bits.push('ترتيبه ' + place + ' من ' + liveRows.length);
    const summary = bits.length ? bits.join(' · ') : 'لسه مفيش حاجة متسجلة عنه.';

    const del = !canDo('delete') ? '' : btn('امسح', 'askRemoveStudent', { id: st.id }, 'quiet', true);
    const banBtn = !canEdit ? '' : (isBannedNow(st.banned)
        ? btn('رجّعه', 'toggleBan', { id: st.id }, 'primary', true)
        : btn('وقف', 'openBan', { id: st.id }, 'quiet', true));

    const su = S.ui;
    const codePanel = su.codeStudent === st.id
        ? card(sec('كود دخول ' + st.name, 'الكود ده للطالب، ومش بيتشارك مع حد تاني') +
            '<div class="f-codebox" dir="ltr">' + esc(su.codeShown || st.entry || '—') + '</div>' +
            '<div class="f-stu-actions">' +
            btn('انسخ الكود', 'copyCode', { id: st.id }, 'primary') +
            (su.confirmRotate === st.id
                ? btn('أكيد، كود جديد', 'rotateCode', { id: st.id }, 'danger') + btn('رجوع', 'cancelConfirm', null, 'quiet')
                : btn('كود جديد', 'askRotate', { id: st.id }, 'quiet')) +
            btn('إغلاق', 'closeCode', null, 'quiet') + '</div>' +
            '<p class="f-hint">ابعت الكود للطالب على واتساب. بيدخل من باب «طالب» ويكتب الكود وبس — مفيش كلمة سر. من غير الكود محدش يقدر يدخل.</p>',
            'f-codecard')
        : '';
    const editPanel = su.editStudentId === st.id
        ? '<form class="f-form f-form-top" data-submit="saveStudent">' +
          '<p class="f-hint">تعديل بيانات ' + esc(st.name) + '</p>' +
          '<label class="f-field"><span class="f-field-label">اسم الطالب</span>' +
          '<input class="f-input" data-model="stuName" value="' + esc(su.stuName || '') + '"></label>' +
          '<label class="f-field"><span class="f-field-label">تليفون الطالب</span>' +
          '<input class="f-input" dir="ltr" inputmode="tel" data-model="stuSPhone" value="' + esc(su.stuSPhone || '') + '" placeholder="01012345678"></label>' +
          '<label class="f-field"><span class="f-field-label">تليفون ولي الأمر</span>' +
          '<input class="f-input" dir="ltr" inputmode="tel" data-model="stuPhone" value="' + esc(su.stuPhone || '') + '" placeholder="01012345678"></label>' +
          '<p class="f-hint">نوع الطالب من القسم: ' + esc(deptLabel(cls)) + '.</p>' +
          '<div class="f-field"><span class="f-field-label">الاشتراك</span>' +
          '<div class="f-chips" role="group" aria-label="الاشتراك">' +
          '<button type="button" class="f-chip' + (su.stuPaid ? ' is-on' : '') + '" data-act="togglePaid" data-on="1">دفع</button>' +
          '<button type="button" class="f-chip' + (!su.stuPaid ? ' is-on' : '') + '" data-act="togglePaid" data-on="0">لسه</button>' +
          '</div></div>' +
          '<div class="f-stu-actions">' +
          '<button type="button" data-act="submit" class="f-btn f-btn-primary">حفظ التعديل</button>' +
          btn('إلغاء', 'cancelEditStudent', null, 'quiet') + '</div></form>'
        : '';
    const banPanel = su.banStudent === st.id
        ? card(sec('إيقاف ' + st.name, 'تقدر ترجّعه في أي وقت') +
            '<p class="f-hint">حدد لحد امتى يقف، وهو بيدخل لوحده بعدها. أو وقفه دايماً لحد ما ترجّعه.</p>' +
            '<label class="f-field"><span class="f-field-label">موقوف لحد</span>' +
            '<input class="f-input" dir="ltr" type="datetime-local" data-model="banUntil" value="' + esc(su.banUntil || '') + '"></label>' +
            '<div class="f-stu-actions">' +
            btn('وقف لحد التاريخ ده', 'applyBan', { id: st.id }, 'primary') +
            btn('وقف دايماً', 'applyBanForever', { id: st.id }, 'danger') +
            btn('إلغاء', 'closeBan', null, 'quiet') + '</div>', 'f-codecard')
        : '';
    return card('<div class="f-card-head"><div><strong class="f-card-title"><bdi>' + esc(st.name) + '</bdi></strong>' +
            '<span class="f-card-sub">' + esc(deptLabel(cls)) + (st.type ? ' · ' + esc(st.type) : '') + '</span></div>' +
            btn('رجوع', 'closeStudent', null, 'quiet', true) + '</div>' +
        '<p class="f-sum">' + esc(summary) + '</p>' +
        '<div class="f-stats">' +
            stat('الحضور', attLabel(att),
                attCounted(att) ? (att.present + att.late) + ' من ' + attCounted(att) + ' حصة' : 'لسه متسجلش',
                attCounted(att) && att.rate < 75 ? 'bad' : 'good') +
            stat('غياب', String(att.absent), att.late ? 'وتأخير ' + att.late : 'من ' + att.marked) +
            stat('الواجب', hwt.total ? hwt.y + '/' + hwt.total : '—', hwt.n ? 'ما سلّمش ' + hwt.n : 'كل الواجب') +
            stat('المتوسط', avg === null ? '—' : avg + '٪', mine.length + ' تقييم') +
        '</div>' +
        '<p class="f-hint">واجب النهاردة: ' + (hwToday === 'y' ? 'عمله' : hwToday === 'n' ? 'ما عملوش' : 'لسه ما اتسجلش') + '</p>' +
        '<div class="f-guardian">' +
        (S.ui.gPhoneEdit === st.id
            ? '<span class="f-guardian-lbl">رقم ولي الأمر</span>' +
              '<input class="f-input f-guardian-in" dir="ltr" inputmode="tel" data-model="gPhoneVal" value="' + esc(S.ui.gPhoneVal || st.phone || '') + '" placeholder="01012345678">' +
              btn('حفظ الرقم', 'saveGuardian', { id: st.id }, 'primary', true) + btn('إلغاء', 'cancelGuardian', null, 'quiet', true)
            : '<span class="f-guardian-lbl">ولي الأمر: ' + (st.phone ? telLink(st.phone) : 'مافيش رقم محفوظ') + '</span>' +
              (canEdit ? btn(st.phone ? 'عدّل الرقم' : 'ضيف رقم ولي الأمر', 'editGuardian', { id: st.id }, st.phone ? 'quiet' : 'primary', true) : '')) +
        '</div>' +
        '<p class="f-report-line">' + (function () {
            const last = lastReportOf(st);
            if (!last) return 'لسه مابعتش تقرير لولي أمره.';
            const days = Math.floor((Date.now() - new Date(last.at).getTime()) / 86400000);
            const late = days >= 30;
            const head = last.kind === 'sent' ? 'آخر تقرير اتبعت: ' : 'آخر مرة فتحت تقريره للإرسال: ';
            return head + esc(whenShort(last.at)) + (last.to ? ' لرقم <bdi dir="ltr">' + esc(last.to) + '</bdi>' : '') +
                (late ? ' — فات أكتر من شهر، ابعتله تقرير جديد.' : '');
        })() + '</p>' +
        (lastReportOf(st) && lastReportOf(st).kind !== 'sent' && canEdit
            ? '<div class="f-stu-actions">' + btn('علّم إن التقرير اتبعت', 'markReportSent', { id: st.id }, 'quiet', true) + '</div>'
            : '') +
        (miss.length
            ? '<div class="f-sec"><h2 class="f-sec-title">اللي فاته</h2></div><ul class="f-list">' + miss.map((x) =>
                '<li class="f-row"><span class="f-row-name">' + esc(fmtIso(x.date)) + '</span>' +
                '<span class="f-pill is-' + x.kind + '">' + esc(x.why) + '</span></li>').join('') + '</ul>'
            : '') +
        (dates.length
            ? '<div class="f-sec"><h2 class="f-sec-title">آخر أيام الحضور</h2></div><ul class="f-list">' + dates.slice().reverse().map((d) =>
                '<li class="f-row"><span class="f-row-name">' + esc(fmtIso(d)) + '</span>' +
                '<span class="f-pill is-' + (st.attendance[d] || 'none') + '">' + esc(MARK_LABEL[st.attendance[d]] || 'مش مسجّل') + '</span></li>').join('') + '</ul>'
            : '') +
        (mine.length
            ? '<div class="f-sec"><h2 class="f-sec-title">الدرجات</h2></div><table class="f-table"><thead><tr><th>التقييم</th><th>الدرجة</th><th>النسبة</th></tr></thead><tbody>' +
              mine.map((g) => '<tr><td>' + esc(g.title) + '</td><td><bdi dir="ltr">' + g.score + ' / ' + g.max + '</bdi></td><td>' + Math.round(gradePct(g)) + '٪</td></tr>').join('') +
              '</tbody></table>'
            : '<p class="f-hint">لسه مفيش درجات.</p>') +
        '<div class="f-sec"><h2 class="f-sec-title">الملاحظة</h2>' +
        (S.ui.noteFor === st.id
            ? '<input class="f-input" data-model="noteText" value="' + esc(S.ui.noteText || '') + '" placeholder="اكتب الملاحظة">' +
              '<div class="f-stu-actions">' + btn('حفظ الملاحظة', 'noteSave', { id: st.id }, 'primary', true) + btn('إلغاء', 'noteCancel', null, 'quiet', true) + '</div>'
            : '<div class="f-note-line"><p class="f-p">' + esc(String(st.note || '').trim() || 'مافيش ملاحظة.') + '</p>' +
              (canEdit ? btn('تعديل الملاحظة', 'noteEdit', { id: st.id }, 'quiet', true) : '') + '</div>') +
        '</div>' +
        codePanel + editPanel + banPanel +
        '<div class="f-sec"><h2 class="f-sec-title">أوامر</h2></div>' +
        '<div class="f-stu-actions">' +
        btn('تقريره لولي الأمر', 'openReport', { id: st.id }, 'primary', true) +
        (canEdit ? btn('كوده', 'openCode', { id: st.id }, 'quiet', true) + btn('تعديل بياناته', 'editStudent', { id: st.id }, 'quiet', true) : '') +
        banBtn + del +
        '</div>' +
        '<div class="f-share">' +
        '<a class="f-btn f-btn-open f-btn-inline" href="' + esc(link) + '" target="_blank" rel="noreferrer" data-act="openReportTab" data-href="' + esc(link) + '">افتح تقريره</a>' +
        '</div>', 'f-studentcard');
}

function viewStudents() {
    const cls = currentClass();
    if (!cls) return card(empty('مافيش أقسام لسه. ابدأ من صفحة «الأقسام».') +
        '<a class="f-btn f-btn-primary f-btn-inline" href="#/classes">اذهب إلى الأقسام</a>');
    const roster = rosterOf(cls.id);
    const ui = S.ui;
    const openStu = ui.openStudent ? S.students.find((x) => x.id === ui.openStudent) : null;
    if (openStu) return studentCardPanel(openStu, S.classes.find((c) => c.id === openStu.classId) || cls);
    const open = ui.addStudentOpen === true;
    const editing = ui.editStudentId ? roster.find((x) => x.id === ui.editStudentId) : null;

    const editForm = editing
        ? '<form class="f-form f-form-top" data-submit="saveStudent">' +
          '<p class="f-hint">تعديل بيانات ' + esc(editing.name) + '</p>' +
          '<label class="f-field"><span class="f-field-label">اسم الطالب</span>' +
          '<input class="f-input" data-model="stuName" value="' + esc(ui.stuName || '') + '"></label>' +
          '<label class="f-field"><span class="f-field-label">تليفون الطالب</span>' +
          '<input class="f-input" dir="ltr" inputmode="tel" data-model="stuSPhone" value="' + esc(ui.stuSPhone || '') + '" placeholder="01012345678"></label>' +
          '<label class="f-field"><span class="f-field-label">تليفون ولي الأمر</span>' +
          '<input class="f-input" dir="ltr" inputmode="tel" data-model="stuPhone" value="' + esc(ui.stuPhone || '') + '" placeholder="01012345678"></label>' +
          '<p class="f-hint">نوع الطالب من القسم: ' + esc(deptLabel(cls)) + '.</p>' +
          '<div class="f-field"><span class="f-field-label">الاشتراك</span>' +
          '<div class="f-chips" role="group" aria-label="الاشتراك">' +
          '<button type="button" class="f-chip' + (ui.stuPaid ? ' is-on' : '') + '" data-act="togglePaid" data-on="1">دفع</button>' +
          '<button type="button" class="f-chip' + (!ui.stuPaid ? ' is-on' : '') + '" data-act="togglePaid" data-on="0">لسه</button>' +
          '</div></div>' +
          '<div class="f-stu-actions">' +
          '<button type="button" data-act="submit" class="f-btn f-btn-primary">حفظ التعديل</button>' +
          btn('إلغاء', 'cancelEditStudent', null, 'quiet') + '</div></form>'
        : '';

    const form = open
        ? '<form class="f-form f-form-top" data-submit="addStudent">' +
          '<label class="f-field"><span class="f-field-label">اسم الطالب</span>' +
          '<input class="f-input" data-model="stuName" value="' + esc(ui.stuName || '') + '" placeholder="اسم الطالب"></label>' +
          '<label class="f-field"><span class="f-field-label">تليفون الطالب (اختياري)</span>' +
          '<input class="f-input" dir="ltr" inputmode="tel" data-model="stuSPhone" value="' + esc(ui.stuSPhone || '') + '" placeholder="01012345678"></label>' +
          '<label class="f-field"><span class="f-field-label">تليفون ولي الأمر</span>' +
          '<input class="f-input" dir="ltr" inputmode="tel" data-model="stuPhone" value="' + esc(ui.stuPhone || '') + '" placeholder="01012345678"></label>' +
          '<p class="f-hint">نوع الطالب من القسم: ' + esc(deptLabel(cls)) + '.</p>' +
          '<p class="f-hint">انت بتضيف الاسم بس. التطبيق بيعمل للطالب كود دخول خاص، وتديهوله من زرار «كوده» في القايمة — وبيدخل بالكود وبس.</p>' +
          '<div class="f-stu-actions">' +
          '<button type="button" data-act="submit" class="f-btn f-btn-primary">حفظ الطالب</button>' +
          btn('إلغاء', 'toggleAddStudent', null, 'quiet') + '</div></form>'
        : '';

    const q = String(ui.q || '').trim();
    const kq = arKey(q);
    /* البحث بيدوّر في كل الأقسام، مش في المجموعة اللي هو واقف فيها بس */
    const matchQ = (st) => arKey(st.name).indexOf(kq) >= 0 || String(st.phone || '').indexOf(q) >= 0;
    const typeFilter = String(ui.typeFilter || '');
    const matchT = (st) => !typeFilter || String(st.type || '').trim() === typeFilter;
    const shown = (kq ? S.students.filter(matchQ) : roster).filter(matchT)
        .slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ar'));
    const typeChips = Array.from(new Set(S.students.map((st) => String(st.type || '').trim()).filter(Boolean)));
    const groupSheetBtns = '<div class="f-stu-actions f-sheet-btns">' +
        btn('نزّل ملف الطلبة', 'dlStudents', { id: cls.id }, 'quiet', true) +
        btn('نسخة للطباعة', 'printSheet', { id: cls.id }, 'quiet', true) +
        btn('نزّل PDF', 'pdfSheet', { id: cls.id }, 'quiet', true) + '</div>' +
        (S.ui.printPick === cls.id
            ? '<div class="f-stu-actions f-sheet-btns"><span class="f-hint">' +
              (S.ui.pdfBusy ? 'بيتجهّز… استنى شوية' : 'نسخة للطباعة ولا ملف PDF؟') + '</span>' +
              btn('نسخة للطباعة — أسبوعين', 'printSheet2w', { id: cls.id }, 'primary', true) +
              btn('نسخة للطباعة — شهر', 'printSheet1m', { id: cls.id }, 'primary', true) +
              btn('نزّل PDF — أسبوعين', 'pdfSheet2w', { id: cls.id }, 'quiet', true) +
              btn('نزّل PDF — شهر', 'pdfSheet1m', { id: cls.id }, 'quiet', true) +
              btn('حصة واحدة — نسخة للطباعة', 'printLesson', { id: cls.id }, 'quiet', true) +
              btn('حصة واحدة — نزّل PDF', 'pdfLesson', { id: cls.id }, 'quiet', true) +
              btn('إلغاء', 'printCancel', null, 'quiet', true) + '</div>'
            : '') +
        (S.ui.pdfMsg ? '<p class="f-hint">' + esc(S.ui.pdfMsg) + '</p>' : '');
    const typeBar = typeChips.length > 1
        ? '<div class="f-chips f-typebar" role="group" aria-label="نوع الطالب">' +
          '<button type="button" class="f-chip' + (!typeFilter ? ' is-on' : '') + '" data-act="pickType" data-key="">الكل</button>' +
          typeChips.map((t) => '<button type="button" class="f-chip' + (typeFilter === t ? ' is-on' : '') + '" data-act="pickType" data-key="' + esc(t) + '">' + esc(t) + '</button>').join('') +
          '</div>'
        : '';
    const elsewhere = kq ? shown.filter((st) => st.classId !== cls.id).length : 0;
    const clsOfStu = (st) => S.classes.find((c) => c.id === st.classId) || cls;

    const list = shown.length
        ? '<ul class="f-list">' + shown.map((st) => {
            const att = studentAttendance(st);
            const avg = studentAverage(st);
            const del = !canDo('delete') ? '' : btn('امسح', 'askRemoveStudent', { id: st.id }, 'quiet', true);
            const isB = isBannedNow(st.banned);
            const banBtn = !canDo('students') ? '' : (isB
                ? btn('رجّعه', 'toggleBan', { id: st.id }, 'primary', true)
                : btn('وقف', 'openBan', { id: st.id }, 'quiet', true));
            return '<li class="f-row"><span class="f-avatar">' + esc(st.name.charAt(0)) + '</span>' +
                '<button type="button" class="f-row-main f-row-open" data-act="openStudent" data-id="' + esc(st.id) + '"><span class="f-row-name"><bdi>' + esc(st.name) + '</bdi></span>' +
                '<span class="f-row-sub">' + (isBannedNow(st.banned) ? '<b class="f-banned">' + esc(banLabel(st.banned)) + ' — مش بيدخل</b> · ' : '') +
                (kq ? esc(className(clsOfStu(st))) + ' · ' + esc(deptLabel(clsOfStu(st))) + ' · ' : '') +
                (st.type ? esc(st.type) + ' · ' : '') + 'حضور ' + attLabel(att) + ' · متوسط ' + (avg === null ? '—' : avg + '٪') +
                (st.entry ? ' · كوده <bdi dir="ltr">' + esc(st.entry) + '</bdi>' : '') + '</span></button>' +
                '<span class="f-stu-actions">' + (canDo('students') ? btn('كوده', 'openCode', { id: st.id }, 'quiet', true) : '') +
                btn('تقريره', 'openReport', { id: st.id }, 'quiet', true) +
                (canDo('students') ? btn('تعديل', 'editStudent', { id: st.id }, 'quiet', true) + banBtn : '') + del + '</span></li>';
        }).join('') + '</ul>'
        : '';
    /* أول ما يدخل ومفيش طلاب: التنبيه تحت العنوان على طول، والفورم تحته */
    const emptyFirst = (!shown.length && !q) ? empty('مافيش طلاب في المجموعة دي. دوس «إضافة طالب» واكتب الاسم.') : '';
    const emptySearch = (!shown.length && q) ? empty('مافيش طالب بالاسم ده في أي قسم.') : '';

    const codeStudent = ui.codeStudent ? roster.find((x) => x.id === ui.codeStudent) : null;
    const codePanel = codeStudent
        ? card(sec('كود دخول ' + codeStudent.name, 'الكود ده للطالب، ومش بيتشارك مع حد تاني') +
            '<div class="f-codebox" dir="ltr">' + esc(ui.codeShown || codeStudent.entry || '—') + '</div>' +
            '<div class="f-stu-actions">' +
            btn('انسخ الكود', 'copyCode', { id: codeStudent.id }, 'primary') +
            (ui.confirmRotate === codeStudent.id
                ? btn('أكيد، كود جديد', 'rotateCode', { id: codeStudent.id }, 'danger') + btn('رجوع', 'cancelConfirm', null, 'quiet')
                : btn('كود جديد', 'askRotate', { id: codeStudent.id }, 'quiet')) +
            btn('إغلاق', 'closeCode', null, 'quiet') + '</div>' +
            '<p class="f-hint">ابعت الكود للطالب على واتساب. بيدخل من باب «طالب» ويكتب الكود وبس — مفيش كلمة سر. من غير الكود محدش يقدر يدخل.</p>',
            'f-codecard')
        : '';

    const banStudent = ui.banStudent ? roster.find((x) => x.id === ui.banStudent) : null;
    const banPanel = banStudent
        ? card(sec('إيقاف ' + banStudent.name, 'تقدر ترجّعه في أي وقت') +
            '<p class="f-hint">حدد لحد امتى يقف، وهو بيدخل لوحده بعدها. أو وقفه دايماً لحد ما ترجّعه.</p>' +
            '<label class="f-field"><span class="f-field-label">موقوف لحد</span>' +
            '<input class="f-input" dir="ltr" type="datetime-local" data-model="banUntil" value="' + esc(ui.banUntil || '') + '"></label>' +
            '<div class="f-stu-actions">' +
            btn('وقف لحد التاريخ ده', 'applyBan', { id: banStudent.id }, 'primary') +
            btn('وقف دايماً', 'applyBanForever', { id: banStudent.id }, 'danger') +
            btn('إلغاء', 'closeBan', null, 'quiet') + '</div>', 'f-codecard')
        : '';

    return codePanel + banPanel + card(sec(kq ? 'نتيجة البحث' : 'طلاب ' + className(cls),
            kq ? shown.length + ' طالب' + (elsewhere ? ' · منهم ' + elsewhere + ' في أقسام تانية' : '') : studentsWord(roster.length)) +
        emptyFirst +
        groupSheetBtns +
        '<form class="f-search" data-submit="searchStudents">' +
        '<input class="f-input" data-model="q" value="' + esc(q) + '" placeholder="دوّر على طالب بالاسم في كل الأقسام">' +
        '<button type="button" data-act="submit" class="f-btn f-btn-quiet">دوّر</button>' +
        (q ? '<a class="f-btn f-btn-quiet f-btn-inline" href="#/students" data-act="clearSearch">امسح البحث</a>' : '') +
        '</form>' +
        typeBar +
        (canDo('students') ? '<button type="button" class="f-add-btn" data-act="toggleAddStudent">' + (open ? 'إلغاء الإضافة' : 'إضافة طالب') + '</button>' : '') +
        editForm + form + list + emptySearch +
        (ui.acctMsg ? '<p class="' + (ui.acctErr ? 'f-err' : 'f-ok') + '">' + esc(ui.acctMsg) + '</p>' : ''));
}

/* ============================ 14. ATTENDANCE ========================== */
/* أقرب يوم حصة قبل أو بعد تاريخ معيّن */
function stepLessonDate(cls, date, step) {
    const days = classDays(cls);
    let d = fromIso(date || todayIso());
    for (let i = 0; i < 60; i++) {
        d = addDays(d, step);
        if (!days.length || days.indexOf(d.getDay()) >= 0) return iso(d);
    }
    return date || todayIso();
}

/* آخر حصة متسجلة قبل اليوم ده، وحالات طلابها */
function prevLessonOf(cls, date) {
    const days = attendanceDates(cls.id).filter((d) => d < date).sort();
    if (!days.length) return null;
    const d = days[days.length - 1];
    const marks = {};
    rosterOf(cls.id).forEach((st) => {
        const m = (st.attendance || {})[d];
        if (m) marks[st.id] = m;
    });
    return Object.keys(marks).length ? { date: d, marks: marks } : null;
}

/* رقم الحصة: ترتيب الأيام المسجلة لحد اليوم ده */
function lessonNo(cls, date) {
    return attendanceDates(cls.id).filter((x) => x <= date).length;
}

function viewAttendance() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف مجموعة الأول من صفحة «الأقسام».'));
    const roster = rosterOf(cls.id);
    /* نفس تاريخ الرئيسية: النهاردة. لو جاي من «آخر حصة» التاريخ بيتحدد من هناك */
    const date = S.ui.date || todayIso();
    const dd = fromIso(date);
    const marks = {};
    roster.forEach((st) => { marks[st.id] = (st.attendance || {})[date] || ''; });
    const marked = roster.filter((st) => marks[st.id]).length;
    const left = roster.length - marked;
    /* العدّادات بتحسب اللي اتسجل فعلاً، مش الافتراضي */
    const counts = { p: 0, a: 0, l: 0, e: 0 };
    roster.forEach((st) => { const k = marks[st.id]; if (k) counts[k] = (counts[k] || 0) + 1; });
    const canAtt = canDo('attendance');
    const canHw = canDo('homework');
    const no = lessonNo(cls, date);
    const isToday = date === todayIso();

    /* فوق الأسماء: الحصة وتاريخها، وسهمين للّي قبل واللّي بعد */
    const head = '<div class="f-lesson">' +
        '<button type="button" class="f-lesson-arrow" data-act="attStep" data-step="-1">السابق ›</button>' +
        '<div class="f-lesson-mid"><strong>' + (no ? 'الحصة ' + no : 'حصة جديدة') + '</strong>' +
        '<span>' + esc(longDateFull(dd)) + (isToday ? ' · النهاردة' : '') + '</span></div>' +
        '<button type="button" class="f-lesson-arrow" data-act="attStep" data-step="1">‹ التالي</button>' +
        '</div>';

    const aq = String(S.ui.attQ || '').trim();
    const akq = arKey(aq);
    const afilter = String(S.ui.attFilter || '');
    const visible = roster.filter((st) => {
        if (akq && arKey(st.name).indexOf(akq) < 0) return false;
        const m = marks[st.id];
        if (afilter === 'left') return !m;
        if (afilter === 'p') return m === 'p';
        if (afilter === 'a') return m === 'a';
        if (afilter === 'l') return m === 'l';
        if (afilter === 'e') return m === 'e';
        return true;
    });
    const filterBar = roster.length ? '<div class="f-chips f-att-filter" role="group" aria-label="فلتر الحضور">' +
        [['', 'الكل'], ['left', 'مش متسجل'], ['a', 'غائب'], ['l', 'متأخر'], ['e', 'مستأذن']].map(([k, label]) =>
            '<button type="button" class="f-chip' + (afilter === k ? ' is-on' : '') + '" data-act="attFilter" data-key="' + k + '">' + esc(label) + '</button>').join('') +
        '</div>' : '';
    const searchBar = roster.length > 20
        ? '<form class="f-search" data-submit="searchAtt">' +
          '<input class="f-input" data-model="attQ" value="' + esc(aq) + '" placeholder="دوّر على طالب في المجموعة">' +
          '<button type="button" data-act="submit" class="f-btn f-btn-quiet">دوّر</button>' +
          (aq ? '<button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="clearAttQ">امسح</button>' : '') +
          '</form>'
        : '';

    const rows = visible.length ? '<ul class="f-list">' + visible.map((st) => {
        const m = marks[st.id];
        const hwv = hwOf(st, date);
        return '<li class="f-att' + (m ? '' : ' is-new') + '">' +
            '<button type="button" class="f-att-name" data-act="openStudent" data-id="' + esc(st.id) + '"><bdi>' + esc(st.name) + '</bdi></button>' +
            (m === 'e' ? '<span class="f-pill is-e">مستأذن</span>' : '') +
            '<span class="f-seg">' +
            (canAtt
                ? ['p', 'l', 'a', 'e'].map((k) =>
                    '<button type="button" class="f-seg-btn is-' + k + (m === k ? ' is-on' : '') + '" data-act="mark" data-id="' + esc(st.id) + '" data-mark="' + k + '" data-date="' + esc(date) + '"' +
                    (m === k ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + MARK_LABEL[k] + '</button>'
                  ).join('')
                : '<span class="f-pill is-' + (m || 'none') + '">' + (m ? MARK_LABEL[m] : 'مش مسجّل') + '</span>') +
            (canHw
                ? '<button type="button" class="f-seg-btn is-y' + (hwv === 'y' ? ' is-on' : '') + '" data-act="hw" data-hw="y" data-id="' + esc(st.id) + '" data-date="' + esc(date) + '">سلّم الواجب</button>' +
                  '<button type="button" class="f-seg-btn is-n' + (hwv === 'n' ? ' is-on' : '') + '" data-act="hw" data-hw="n" data-id="' + esc(st.id) + '" data-date="' + esc(date) + '">ما سلّمش</button>'
                : (hwv ? '<span class="f-pill is-' + (hwv === 'y' ? 'p' : 'a') + '">واجب: ' + (hwv === 'y' ? 'عمل' : 'لا') + '</span>' : '')) +
            '</span></li>';
    }).join('') + '</ul>'
        : (roster.length
            ? card(empty('مفيش حد في الفلتر ده.') + '<div class="f-stu-actions"><button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="attFilter" data-key="">شوف الكل</button></div>')
            : emptyAddStudent('مافيش طلاب في المجموعة دي لسه. ضيف أول طالب وارجع سجّل حضورهم.'));

    const prev = prevLessonOf(cls, date);
    const prevBtn = (canAtt && prev)
        ? btn('انسخ من الحصة اللي فاتت (' + shortDate(prev.date) + ')', 'copyPrev', { date: date }, 'quiet')
        : '';
    return card(head +
        (canAtt && left
            ? '<button type="button" class="f-btn f-btn-primary f-att-cta" data-act="markAllPresent">تحضير المجموعة — الكل حاضر</button>' +
              '<p class="f-hint">اللي لسه متسجلوش باينين «حاضر». دوس الزرار ده يتسجلوا كلهم مرة واحدة، وبعدها غيّر اللي غايب أو متأخر بالضغط على حالته.</p>'
            : '') +
        (prevBtn ? '<div class="f-prev-row">' + prevBtn + '<span class="f-hint">بينسخ الحضور بس من حصة ' + esc(shortDate(prev ? prev.date : '')) + '، ويستبدل تسجيل النهاردة. الواجب مش بيتنسخ.</span></div>' : '') +
        (canAtt ? '<p class="f-hint f-att-hint">دوس على الحالة اللي عايزها جنب اسم الطالب: حاضر، متأخر، غائب، أو مستأذن. وعدّادات فوق بتفتح قايمة كل مجموعة.</p>' : '') +
        searchBar +
        filterBar +
        '<p class="f-tally">' +
        '<span class="f-tally-m">اتسجل <bdi>' + marked + '</bdi> من <bdi>' + roster.length + '</bdi></span>' +
        [['p', 'حاضر', counts.p], ['a', 'غائب', counts.a], ['l', 'متأخر', counts.l], ['e', 'مستأذن', counts.e]].map((c) =>
            '<button type="button" class="f-tally-btn f-tally-' + c[0] + (afilter === c[0] ? ' is-on' : '') + '" data-act="attFilter" data-key="' + c[0] + '" aria-pressed="' + (afilter === c[0] ? 'true' : 'false') + '">' +
            c[1] + ' <bdi>' + c[2] + '</bdi></button>').join('') +
        '</p>' +
        rows +
        (afilter === 'e' && roster.length ? excusedAdder(cls, date, roster, marks) : '') +
        '<div class="f-day-row">' +
        (S.ui.datePick
            ? '<label class="f-day-date"><span>التاريخ:</span>' +
              '<input class="f-input" type="date" dir="ltr" data-model="date" value="' + esc(date) + '"></label>'
            : btn('غيّر التاريخ', 'showDatePick', null, 'quiet', true)) +
        '</div>' +
        '<details class="f-more"><summary>خيارات اليوم</summary>' +
        '<p class="f-hint">مسح تسجيل اليوم بيشيل حضور كل طلاب المجموعة في اليوم ده، والتراجع بيرجّعه في ٦ ثواني.</p>' +
        (canDo('delete') ? (S.ui.confirmDay === date
            ? btn('أكيد، امسح تسجيل ' + longDateFull(dd), 'clearDay', { date: date }, 'danger')
            : btn('امسح تسجيل اليوم', 'askClearDay', { date: date }, 'quiet')) : '') +
        '</details>');
}

/* ====================== 14b. سجل الحضور ============================== */
/* كل يوم اتسجل في المجموعة: مين حاضر ومين غايب ومين متأخر، ومجموع كل طالب */
function logDays(cls) {
    const roster = rosterOf(cls.id);
    return attendanceDates(cls.id).slice().sort().reverse().map((d) => {
        const m = { p: 0, a: 0, l: 0, e: 0, none: 0 };
        roster.forEach((st) => {
            const k = (st.attendance || {})[d] || 'none';
            m[m[k] === undefined ? 'none' : k] += 1;
        });
        return { date: d, p: m.p, a: m.a, l: m.l, e: m.e, none: m.none, marked: m.p + m.a + m.l + m.e };
    });
}

function viewAttendanceLog() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف مجموعة الأول من صفحة «الأقسام».'));
    const ui = S.ui;
    const roster = rosterOf(cls.id);
    const who = ui.logStudent ? roster.find((x) => x.id === ui.logStudent) : null;

    if (who) {
        const t = studentAttendance(who);
        const days = Object.keys(who.attendance || {}).filter((d) => who.attendance[d]).sort().reverse();
        return card(sec('سجل ' + who.name, deptLabel(cls) + ' · ' + className(cls)) +
            '<p class="f-tally"><span>حاضر <bdi>' + t.present + '</bdi></span>' +
            '<span class="f-tally-a">غائب <bdi>' + t.absent + '</bdi></span>' +
            '<span class="f-tally-l">متأخر <bdi>' + t.late + '</bdi></span>' +
            (t.excused ? '<span class="f-tally-e">مستأذن <bdi>' + t.excused + '</bdi></span>' : '') +
            '<span>النسبة <bdi>' + attLabel(t) + '</bdi></span></p>' +
            (days.length
                ? '<ul class="f-list">' + days.map((d) => '<li class="f-att"><span class="f-att-name">' + esc(longDateFullIso(d)) + '</span>' +
                    '<span class="f-pill is-' + esc(who.attendance[d]) + '">' + esc(MARK_LABEL[who.attendance[d]] || '') + '</span></li>').join('') + '</ul>'
                : empty('مفيش أيام متسجلة للطالب ده.') ) +
            '<div class="f-stu-actions">' + btn('رجوع للسجل', 'logBack', null, 'quiet') + '</div>');
    }

    const days = logDays(cls);
    if (!days.length) {
        return card(sec('سجل الحضور', deptLabel(cls) + ' · ' + className(cls)) +
            empty('لسه مفيش يوم متسجل في المجموعة دي. سجّل أول يوم من صفحة «الحضور»، وارجع هنا تلاقي السجل كله.') +
            '<div class="f-stu-actions"><a class="f-btn f-btn-primary f-btn-inline" href="#/attendance">روح على الحضور</a></div>');
    }

    const first = days[days.length - 1].date;
    const last = days[0].date;
    const marks = days.reduce((n, d) => n + d.marked, 0);

    const students = roster.length ? '<ul class="f-list">' + roster.map((st) => {
        const t = studentAttendance(st);
        return '<li class="f-att"><button type="button" class="f-log-row" data-act="logStudent" data-id="' + esc(st.id) + '">' +
            '<span class="f-att-name">' + esc(st.name) + '</span>' +
            '<span class="f-row-sub">حاضر ' + t.present + ' · غائب ' + t.absent + ' · متأخر ' + t.late +
            (t.excused ? ' · مستأذن ' + t.excused : '') + ' · ' + attLabel(t) + '</span></button></li>';
    }).join('') + '</ul>' : empty('مفيش طلاب في المجموعة دي.');

    const dayRows = '<ul class="f-list">' + days.map((d) =>
        '<li class="f-att f-att-day"><div class="f-log-day">' +
        '<span class="f-att-name">' + esc(longDateFullIso(d.date)) + '</span>' +
        '<span class="f-row-sub">حاضر ' + d.p + ' · غائب ' + d.a + ' · متأخر ' + d.l +
        (d.e ? ' · مستأذن ' + d.e : '') + (d.none ? ' · لسه ' + d.none : '') + '</span></div>' +
        btn('افتح اليوم', 'logDay', { id: d.date }, 'quiet', true) + '</li>').join('') + '</ul>';

    return card(sec('سجل الحضور', deptLabel(cls) + ' · ' + className(cls)) +
        '<div class="f-stu-actions">' + btn('اطبع السجل', 'print', null, 'quiet', true) + '</div>') +
        '<p class="f-p">السجل فيه ' + daysWord(days.length) + ' و' + marksWord(marks) + '، من ' +
        esc(longDateFullIso(first)) + ' لـ ' + esc(longDateFullIso(last)) + '. كل يوم وراه زرار يفتحه، وكل طالب تقدر تشوف أيامه.</p>' +
        card(sec('الطلبة', 'حاضر / غائب / متأخر / مستأذن لكل طالب') + students) +
        card(sec('الأيام', 'من الأحدث للأقدم') + dayRows);
}

/* ============================== 15. GRADES ============================ */
function classTitles(classId) {
    const set = {};
    rosterOf(classId).forEach((st) => gradesOf(st).forEach((g) => { set[g.title] = (g.max || 0); }));
    return Object.keys(set).map((t) => ({ title: t, max: set[t] }));
}

function viewGrades() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف مجموعة الأول من صفحة «الأقسام».'));
    const roster = rosterOf(cls.id);
    const titles = classTitles(cls.id);
    const picked = S.ui.title && titles.some((t) => t.title === S.ui.title) ? S.ui.title : (titles[0] ? titles[0].title : '');
    const max = (titles.find((t) => t.title === picked) || {}).max || (Number(S.ui.newMax) || 20);
    const mine = roster.map((st) => ({ st, g: gradesOf(st).find((x) => x.title === picked) })).filter((r) => r.g);
    const avg = mine.length ? Math.round(mine.reduce((a, r) => a + gradePct(r.g), 0) / mine.length) : null;

    const chips = titles.length ? '<div class="f-chips" role="group" aria-label="اختيار التقييم">' + titles.map((t) =>
        '<button type="button" class="f-chip' + (t.title === picked ? ' is-on' : '') + '" data-act="pickTitle" data-title="' + esc(t.title) + '">' + esc(t.title) + '</button>'
    ).join('') + '</div>' : empty('مافيش تقييمات لسه. ضيف واحد من تحت.');

    const rows = picked && roster.length ? '<ul class="f-list">' + roster.map((st) => {
        const g = gradesOf(st).find((x) => x.title === picked);
        const cell = canDo('grades')
            ? '<input class="f-input f-input-num" dir="ltr" type="number" min="0" max="' + max + '"' +
              ' data-act="score" data-id="' + esc(st.id) + '" data-title="' + esc(picked) + '" data-max="' + max + '" value="' + (g ? g.score : '') + '">'
            : '<b>' + (g ? g.score : '—') + '</b>';
        return '<li class="f-grade"><span class="f-grade-name">' + esc(st.name) + '</span>' +
            '<span class="f-grade-in">' + cell +
            '<span class="f-grade-max">من ' + max + '</span></span></li>';
    }).join('') + '</ul>' + '<p class="f-tally"><span>متوسط التقييم ده <bdi>' + (avg === null ? '—' : avg + '٪') + '</bdi></span></p>' : '';

    const delAssessment = picked && titles.length && canDo('delete')
        ? (S.ui.confirmAssessment === picked
            ? btn('أكيد، امسح التقييم', 'removeAssessment', { title: picked }, 'danger') + ' ' + btn('رجوع', 'cancelConfirm', null, 'quiet')
            : btn('امسح التقييم ده', 'askRemoveAssessment', { title: picked }, 'quiet'))
        : '';

    return card(sec('الدرجات', picked ? 'من ' + max : '') + chips + rows +
            (delAssessment ? '<div class="f-stu-actions f-delrow">' + delAssessment + '</div>' : '')) +
        (canDo('grades') ? card(sec('ضيف تقييم') + '<form class="f-form-row" data-submit="addAssessment">' +
            '<label class="f-field"><span class="f-field-label">اسم التقييم</span>' +
            '<input class="f-input" data-model="newTitle" value="' + esc(S.ui.newTitle || '') + '" placeholder="امتحان النحو"></label>' +
            '<label class="f-field"><span class="f-field-label">الدرجة النهائية</span>' +
            '<input class="f-input f-input-num" dir="ltr" type="number" min="1" data-model="newMax" value="' + esc(S.ui.newMax || '20') + '"></label>' +
            '<button type="button" data-act="submit" class="f-btn f-btn-primary">أضف التقييم لكل الطلاب</button></form>') : '');
}

/* ============================== 16. SKILLS ============================ */
function viewSkills() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف مجموعة الأول من صفحة «الأقسام».'));
    const roster = rosterOf(cls.id);
    const student = roster.find((s) => s.id === S.ui.skillStudent) || roster[0];
    const avgs = classSkillAverages(cls.id);

    const picker = student ? '<div class="f-chips" role="group" aria-label="اختيار الطالب">' + roster.map((st) =>
        '<button type="button" class="f-chip' + (st.id === student.id ? ' is-on' : '') + '" data-act="pickSkillStudent" data-id="' + esc(st.id) + '">' + esc(st.name) + '</button>'
    ).join('') + '</div>' : '';

    const rows = student ? '<ul class="f-list">' + SKILLS.map((sk) => {
        const cur = Number((student.skills || {})[sk.key]) || 0;
        const levels = [1, 2, 3, 4, 5].map((lv) =>
            (canDo('students')
                ? '<button type="button" class="f-level' + (cur === lv ? ' is-on' : '') + '" data-act="level" data-id="' + esc(student.id) + '" data-key="' + sk.key + '" data-level="' + lv + '">' + lv + '</button>'
                : '<span class="f-level' + (cur === lv ? ' is-on' : '') + '">' + lv + '</span>')
        ).join('');
        return '<li class="f-skillrow"><div class="f-skillrow-head"><span class="f-skillrow-name">' + esc(sk.label) + '</span>' +
            '<span class="f-skillrow-lvl">' + (cur ? levelLabel(cur) : '—') + '</span></div>' +
            '<div class="f-levels">' + levels + '</div></li>';
    }).join('') + '</ul>' + '<p class="f-hint">١ ضعيف · ٢ مقبول · ٣ جيد · ٤ جيد جداً · ٥ ممتاز</p>' : empty('ضيف طلاب الأول.');

    return classChips() +
        card(sec('مهارات اللغة', 'متوسط المجموعة') + (roster.length ? skillBars(avgs) : empty('ضيف طلاب الأول.')) +
            '<p class="f-hint">المهارات دي بتدخل في ترتيب لوحة الشرف (٢٥٪) وبتظهر في تقرير ولي الأمر.</p>') +
        card(sec('مهارات الطالب', 'اختار الطالب') + picker + rows);
}

/* =============================== 17. FILES ============================ */
/* نوع الملف من اللينك، عشان يبان واضح ويوصلك بسرعة */
function linkKind(url) {
    const u = String(url || '').toLowerCase();
    if (u.indexOf('youtu') >= 0) return 'فيديو';
    if (u.indexOf('chat.whatsapp') >= 0 || u.indexOf('wa.me') >= 0) return 'جروب واتساب';
    if (u.indexOf('t.me') >= 0) return 'تليجرام';
    if (u.indexOf('drive.google') >= 0 || u.indexOf('docs.google') >= 0) return 'درايف';
    if (u.indexOf('dropbox') >= 0) return 'درايف';
    if (/\.pdf($|\?)/.test(u)) return 'PDF';
    return 'لينك';
}
function linkIcon(kind) {
    const k = String(kind || '');
    if (k === 'فيديو') return '▶';
    if (k === 'جروب واتساب') return '💬';
    if (k === 'تليجرام') return '✈';
    if (k === 'درايف') return '📁';
    if (k === 'PDF') return 'PDF';
    return '🔗';
}
function fixUrl(raw) {
    const u = String(raw || '').trim();
    if (!u) return '';
    return /^https?:\/\//i.test(u) ? u : 'https://' + u.replace(/^\/+/, '');
}

function viewFiles() {
    /* المساعد اللي عنده صلاحية الملفات بيشوف ملفات القسم كلها زي المدرس،
       و«دول بس» بتخفي عن الطالب مش عن الفريق */
    const isStaff = S.user.role === 'teacher' || (S.user.role === 'assistant' && canDo('files'));
    const cls = currentClass();
    if (!cls) return card(empty('مافيش أقسام لسه. ابدأ من صفحة «الأقسام».'));
    const list = filesOf(cls).filter((m) => isStaff || visibleTo(m.audience, S.user.studentId));
    const ui = S.ui;

    const rows = list.length ? '<ul class="f-list">' + list.map((m) => {
        const del = !canDo('delete') ? '' : ui.confirmFile === m.id
            ? '<span class="f-file-confirm">هتمسح «' + esc(m.title) + '» من ملفات القسم؟</span>' +
              btn('أكيد، امسح', 'removeFile', { id: m.id }, 'danger', true) + btn('رجوع', 'cancelConfirm', null, 'quiet', true)
            : btn('امسح', 'askRemoveFile', { id: m.id }, 'danger', true);
        const kk = m.kind || linkKind(m.url);
        return '<li class="f-file"><span class="f-file-icon">' + esc(linkIcon(kk)) + '</span>' +
            '<span class="f-row-main"><span class="f-row-name">' + esc(m.title) + '</span>' +
            '<span class="f-row-sub">' + esc(kk) + (isStaff ? ' · يشوفه: ' + esc(audienceLabel(m.audience, rosterOf(cls.id))) : '') + '</span></span>' +
            fileButton(m) +
            (isStaff ? '<span class="f-row-actions">' + btn('مين يشوف', 'openAudience', { kind: 'file', id: m.id }, 'quiet', true) + '</span>' : '') +
            (del ? '<span class="f-row-danger">' + del + '</span>' : '') + '</li>';
    }).join('') + '</ul>' : empty(isStaff
        ? 'مافيش ملفات لسه. ضيف أول واحد من تحت.'
        : (S.user && S.user.role === 'student'
            ? 'المدرس لسه مارفعش ملفات للقسم ده. أول ما يرفع حاجة، هتلاقيها هنا على طول.'
            : 'المدرس لسه مارفعش ملفات للقسم ده.'));

    const canWriteFiles = canDo('files');
    const upload = isStaff && canWriteFiles && !cloudinaryOn() ? card(sec('رفع ملف من الجهاز', 'مش متاح دلوقتي') +
        '<p class="f-p">الرفع المباشر من الجهاز مش متاح دلوقتي. استخدم «أضف اللينك» اللي فوق: ارفع الملف على Drive وشاركه «أي حد عنده اللينك». ده بيشتغل عادي.</p>' +
        '<form class="f-form" data-submit="uploadFile">' +
        '<label class="f-field"><span class="f-field-label">اسم الملف</span>' +
        '<input class="f-input" data-model="fileTitle" value="' + esc(ui.fileTitle || '') + '" placeholder="مثال: مذكرة النحو — الوحدة الأولى"></label>' +
        '<label class="f-field"><span class="f-field-label">الملف (PDF)</span>' +
        '<input class="f-input" type="file" accept="application/pdf" data-model="filePick"></label>' +
        '<div class="f-chips" role="group" aria-label="نوع الملف">' + KINDS.map((k) =>
            '<button type="button" class="f-chip' + ((ui.fileKind || KINDS[0]) === k ? ' is-on' : '') + '" data-act="pickKind" data-kind="' + esc(k) + '">' + esc(k) + '</button>'
        ).join('') + '</div>' +
        '<button type="button" data-act="submit" class="f-btn f-btn-primary" ' + (S.busy ? 'disabled' : '') + '>' + (S.busy ? 'بيرفع…' : 'ارفع الملف') + '</button>' +
        (ui.fileMsg ? '<p class="' + (ui.fileErr ? 'f-err' : 'f-ok') + '">' + esc(ui.fileMsg) + '</p>' : '') +
        '</form>') : '';

    const pickedLabel = ui.file ? (String(ui.file.name || 'الملف') + ' · ' + fileSizeText(ui.file.size)) : '';
    const cloudUp = isStaff && canWriteFiles && cloudinaryOn() ? card(sec('ارفع ملف من الجهاز', 'PDF أو صورة') +
        '<p class="f-dest">هيتحفظ في: ملفات <strong>' + esc(deptsLabel(effDepts(ui, cls)) || deptLabel(cls)) + '</strong>' +
        ' — ومش بيبان في قسم تاني.</p>' +
        '<form class="f-form" data-submit="uploadCloud">' +
        '<label class="f-field"><span class="f-field-label">اسم الملف</span>' +
        '<input class="f-input" data-model="fileTitle" value="' + esc(ui.fileTitle || '') + '" placeholder="مثال: مذكرة النحو — الوحدة الأولى"></label>' +
        (S.busy
            ? ''
            : '<label class="f-field"><span class="f-field-label">الملف</span>' +
              '<input class="f-input" type="file" accept="application/pdf,image/*" data-model="filePick"></label>' +
              (pickedLabel ? '<p class="f-picked">الملف المختار: <strong>' + esc(pickedLabel) + '</strong></p>' : '')) +
        '<div class="f-chips" role="group" aria-label="نوع الملف">' + KINDS.map((k) =>
            '<button type="button" class="f-chip' + ((ui.fileKind || KINDS[0]) === k ? ' is-on' : '') + '" data-act="pickKind" data-kind="' + esc(k) + '">' + esc(k) + '</button>'
        ).join('') + '</div>' +
        deptPicker(ui) +
        (S.busy
            ? '<p class="f-picked f-picked-bar"><strong>' + esc(pickedLabel || 'الملف') + '</strong>' +
              '<span class="f-up-pct" data-uppct>' + Number(ui.upPct || 0) + '٪</span></p>' +
              '<div class="f-progress" data-up role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Number(ui.upPct || 0) + '"><span style="width:' + Number(ui.upPct || 0) + '%"></span></div>' +
              '<div class="f-up-row"><button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="cancelUpload">إلغاء الرفع</button></div>'
            : '<div class="f-up-row"><button type="button" data-act="submit" class="f-btn f-btn-primary">ارفع الملف</button>' +
              (ui.fileErr && ui.file ? '<button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="retryUpload">جرّب تاني</button>' : '') + '</div>') +
        (ui.fileMsg ? '<p class="' + (ui.fileErr ? 'f-err' : 'f-ok') + '">' + esc(ui.fileMsg) + '</p>' : '') +
        '</form>') : '';

    const linkAdd = isStaff && canWriteFiles ? card(sec('ضيف ملف أو لينك', 'ارفع على Drive والصق اللينك') +
        '<p class="f-p">ارفع الملف على Google Drive، دوس «مشاركة»، واختار «أي حد عنده اللينك»، وبعدين الصق اللينك هنا. من غير الخطوة دي الطالب هيلاقي صفحة بتقول مش مسموح.</p>' +
        '<form class="f-form" data-submit="addLink">' +
        '<label class="f-field"><span class="f-field-label">اسم الملف</span>' +
        '<input class="f-input" data-model="linkTitle" value="' + esc(ui.linkTitle || '') + '" placeholder="مثال: شرح البلاغة"></label>' +
        '<label class="f-field"><span class="f-field-label">اللينك</span>' +
        '<input class="f-input" dir="ltr" data-model="linkUrl" value="' + esc(ui.linkUrl || '') + '" placeholder="https://drive.google.com/..."></label>' +
        deptPicker(ui) +
        '<button type="button" data-act="submit" class="f-btn f-btn-primary">أضف اللينك</button></form>') : '';

    const hasCloudFiles = list.some((m) => m.publicId);
    return (isStaff ? '' : '') +
        card(sec('ملفات ' + deptLabel(cls), list.length ? list.length + ' ملف' : '') +
            '<p class="f-hint">دي ملفات القسم ده بس. أي قسم تاني ليه ملفاته لوحده.</p>' + rows +
            (hasCloudFiles && canDo('delete')
                ? '<p class="f-hint">لو مسحت ملف مرفوع، بيتشال من التطبيق ومن قايمة المجموعة، والملف نفسه بيفضل محفوظ في مكانه على النت لحد ما تمسحه من هناك.</p>'
                : '')) +
        (cloudinaryOn() ? cloudUp + linkAdd : linkAdd + upload);
}

/* =============================== 18. HONOR ============================ */
function viewHonor() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف مجموعة الأول من صفحة «الأقسام».'));
    const ranks = ranking(cls.id);
    if (!ranks.length) return card(sec('لوحة الشرف') + empty('ضيف طلاب ودرجات الأول.'));

    return card(sec('لوحة الشرف', 'درجات ٥٠٪ + حضور ٢٥٪ + مهارات ٢٥٪') +
        '<div class="f-podium">' + ranks.slice(0, 3).map((r, i) =>
            '<div class="f-podium-item is-' + (i + 1) + '">' + medal(i + 1) +
            '<span class="f-podium-name">' + esc(r.student.name) + '</span>' +
            '<strong class="f-podium-score">' + r.score + '</strong>' +
            '<span class="f-podium-sub">درجات ' + (r.average === null ? '—' : r.average + '٪') + ' · حضور ' + attLabel(r) + ' · مهارات ' + (r.skills === null ? '—' : r.skills + '٪') + '</span></div>').join('') + '</div>' +
        '<ul class="f-list">' + ranks.map((r, i) =>
            '<li class="f-row">' + medal(i + 1) + '<span class="f-row-name">' + esc(r.student.name) + '</span>' +
            '<span class="f-row-meta">حضور ' + attLabel(r) + '</span><span class="f-score">' + r.score + '</span></li>').join('') + '</ul>');
}

/* ============================== 19. REPORT ============================ */
function reportText(student, cls) {
    const att = studentAttendance(student);
    const mine = gradesOf(student);
    const avg = studentAverage(student);
    const ranks = ranking(cls.id);
    const place = ranks.findIndex((r) => r.student.id === student.id) + 1;
    const sk = student.skills || {};
    const lines = [
        'تقرير من ' + SITE.name,
        'تقرير الطالب: ' + student.name,
        'المجموعة: ' + cls.name + ' — ' + cls.subject,
        'المدرس: ' + TEACHER.name,
        '',
        'الحضور: حضر ' + att.present + ' · اتأخر ' + att.late + ' · غاب ' + att.absent + ' · استأذن ' + att.excused,
        attCounted(att)
            ? 'من ' + attCounted(att) + ' يوم محسوب من ' + att.marked + ' مسجل — نسبة الحضور ' + att.rate + '٪'
            : 'لسه مفيش حضور محسوب للطالب ده.',
        '',
        'الدرجات:'
    ];
    mine.forEach((g) => lines.push('• ' + g.title + ': ' + g.score + ' من ' + g.max + ' (' + Math.round(gradePct(g)) + '٪)'));
    if (avg !== null) lines.push('المتوسط: ' + avg + '٪');
    if (place > 0) lines.push('الترتيب في المجموعة: ' + place + ' من ' + ranks.length);
    const levels = SKILLS.filter((k) => sk[k.key]);
    if (levels.length) {
        lines.push('');
        lines.push('مستوى المهارات:');
        levels.forEach((k) => lines.push('• ' + k.label + ': ' + levelLabel(sk[k.key])));
    }
    if (student.note && student.note.trim()) { lines.push(''); lines.push('ملاحظة المدرس: ' + student.note.trim()); }
    return lines.join('\n');
}

/* رابط ولي الأمر: البيانات نفسها متشفرة في الرابط، فبيفتح من غير حساب */
function encodePayload(obj) {
    const json = JSON.stringify(obj);
    if (typeof TextEncoder === 'undefined' || typeof btoa === 'undefined') return '';
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodePayload(str) {
    try {
        if (typeof atob === 'undefined') return null;
        const b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) { return null; }
}
function parentPayload(st, cls) {
    const att = studentAttendance(st);
    const mine = gradesOf(st);
    const avg = studentAverage(st);
    const sk = st.skills || {};
    return encodePayload({
        v: 1,
        n: st.name,
        c: cls ? cls.name : '',
        s: cls ? (groupLine(cls) || cls.subject) : '',
        t: TEACHER.name,
        a: att.rate, m: att.marked, ab: att.absent, lt: att.late, exs: att.excused,
        lg: (function () { const g = newestGrade(st); return g ? [g.title, g.score, g.max] : null; })(),
        g: avg === null ? -1 : avg,
        x: mine.slice(-8).map((x) => [x.title, x.score, x.max]),
        /* المهارة اللي مش متقيّمة بتتبعت null، والرابط بيوريها «لسه متقيّمش» زي جوه التطبيق */
        k: SKILLS.map((k) => [k.short, (sk[k.key] === null || sk[k.key] === undefined || sk[k.key] === '') ? null : skillPct(Number(sk[k.key]))]),
        ty: st.type || '', sp: st.sphone || '', gp: st.phone || '',
        tp: cls ? (cls.teacherPhone || '') : '', wa: cls ? (cls.waGroup || '') : '', py: cls ? (cls.payUrl || '') : '',
        ex: cls ? (cls.examPlace || '') : '', dy: cls ? msgFor(cls, todayIso()) : '', dd: todayIso(),
        ms: cls ? msgDaysShown(cls).slice(0, 5).map((d) => [d, msgFor(cls, d)]) : [],
        o: String(st.note || '').slice(0, 220),
        d: todayIso()
    });
}
function parentLink(st, cls) {
    const base = String(location.href).split('#')[0];
    return base + '#/p/' + parentPayload(st, cls);
}

function viewReport() {
    let cls = currentClass();
    if (!cls) return card(empty('ضيف مجموعة الأول من صفحة «الأقسام».'));
    const roster = rosterOf(cls.id);
    /* الطالب المختار ممكن يكون من قسم تاني: بنجيبه من كل الطلاب وبنستخدم قسمه هو */
    const picked = S.ui.reportStudent ? S.students.find((s) => s.id === S.ui.reportStudent) : null;
    const student = picked || roster[0];
    if (student) cls = studentClass(student) || cls;
    if (!student) return card(emptyAddStudent('ضيف طلاب الأول من صفحة «الطلاب»، وبعدها التقرير هيتعمل لوحده.'));

    const att = studentAttendance(student);
    const mine = gradesOf(student);
    const avg = studentAverage(student);
    const text = reportText(student, cls);
    const phone = normalizePhone(student.phone);
    const shareText = text + (S.ui.parentLink && S.ui.parentLinkFor === student.id ? '\n\nالتقرير كامل هنا: ' + S.ui.parentLink : '');
    const waLink = 'https://wa.me/' + (phone || '') + '?text=' + encodeURIComponent(shareText);
    const sk = student.skills || {};

    const picker = '<div class="f-chips" role="group" aria-label="اختيار الطالب">' + roster.map((st) =>
        '<button type="button" class="f-chip f-chip-two' + (st.id === student.id ? ' is-on' : '') + '" data-act="pickReportStudent" data-id="' + esc(st.id) + '">' +
        '<bdi>' + esc(st.name) + '</bdi>' +
        '<small>' + esc(st.phone ? normalizePhone(st.phone) : (st.entry ? 'كود ' + st.entry : 'بدون كود')) + '</small></button>'
    ).join('') + '</div>';

    return '<div class="f-print-head"><h1>' + esc(TEACHER.name) + '</h1>' +
        '<p>' + esc(TEACHER.subject) + ' · ' + esc(cls.name) + ' · ' + esc(student.name) + ' · ' + esc(longDate(new Date())) + '</p></div>' +
        card(sec('اختار الطالب', studentsWord(roster.length)) + picker, 'f-print-hide') +
        card('<div class="f-sheet-head"><div><span class="f-sheet-kicker">تقرير ولي الأمر · ' + esc(TEACHER.name) + '</span>' +
            '<h2 class="f-sheet-name">' + esc(student.name) + '</h2>' +
            '<span class="f-sheet-sub">' + esc(cls.name) + ' · ' + esc(cls.subject) +
            (student.phone ? ' · ولي الأمر <bdi dir="ltr">' + esc(normalizePhone(student.phone)) + '</bdi>' : '') + '</span></div>' +
            '<div class="f-sheet-badge" aria-label="' + (avg === null ? 'مفيش درجات لسه' : 'متوسط الدرجات ' + avg + ' بالمئة') + '">' +
            '<span class="f-sheet-badge-l">متوسط الدرجات</span>' +
            '<strong>' + (avg === null ? 'مفيش درجات' : avg + '٪') + '</strong></div></div>' +
            '<div class="f-sheet-grid">' +
            '<div><span>الحضور</span><strong>' + attLabel(att) + '</strong></div>' +
            '<div><span>أيام مسجّلة</span><strong>' + att.marked + '</strong></div>' +
            '<div><span>غياب</span><strong class="' + (att.absent ? 'is-bad' : '') + '">' + att.absent + '</strong></div>' +
            '<div><span>تأخير</span><strong class="' + (att.late ? 'is-warn' : '') + '">' + att.late + '</strong></div>' +
            (att.excused ? '<div><span>مستأذن</span><strong>' + att.excused + '</strong></div>' : '') + '</div>' +
            '<table class="f-table"><thead><tr><th>التقييم</th><th>الدرجة</th><th>النسبة</th></tr></thead><tbody>' +
            (mine.length ? mine.map((g) => '<tr><td>' + esc(g.title) + '</td><td><bdi dir="ltr">' + g.score + ' / ' + g.max + '</bdi></td><td>' + Math.round(gradePct(g)) + '٪</td></tr>').join('')
                : '<tr><td colspan="3">مافيش درجات لسه.</td></tr>') +
            '</tbody></table>' +
            '<div class="f-sheet-skills"><span class="f-sheet-subhead">مستوى المهارات</span>' +
            skillBars(SKILLS.map((k) => ({ label: k.label, pct: (sk[k.key] === null || sk[k.key] === undefined || sk[k.key] === '') ? null : skillPct(Number(sk[k.key])) }))) + '</div>' +
            (student.note ? '<div class="f-print-only f-print-note"><b>ملاحظة المدرس:</b> ' + esc(student.note) + '</div>' : '') +
            '<label class="f-field"><span class="f-field-label">ملاحظة المدرس (تظهر في التقرير)</span>' +
            '<textarea class="f-input f-textarea" rows="3" data-act="note" data-id="' + esc(student.id) + '" placeholder="مثال: تحسّن واضح في التعبير، محتاج شغل أكتر على الإعراب.">' + esc(student.note || '') + '</textarea></label>' +
            '<div class="f-share">' + btn('ابعت على واتساب', 'waPreview', { id: student.id }, 'primary') +
            btn('رابط ولي الأمر', 'makeParentLink', { id: student.id }, 'quiet') +
            btn('انسخ التقرير', 'copyReport', { id: student.id }, 'quiet') +
            '<button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="print">اطبع أو احفظ PDF</button></div>' +
            (S.ui.parentLink && S.ui.parentLinkFor === student.id
                ? '<div class="f-linkbox"><input class="f-input" dir="ltr" readonly value="' + esc(S.ui.parentLink) + '" onclick="this.select()"><p class="f-hint">الرابط ده بيفتح تقرير الطالب من غير حساب ولا كلمة سر — ابعته لولي الأمر وهو يشوف الدرجات والحضور. اللي معاه الرابط بس هو اللي يشوفه.</p></div>'
                : '') +
            '<p class="f-hint">واتساب هيفتح على رقم <bdi dir="ltr">' + esc(phone || '—') + '</bdi> لو مسجّل، والتقرير مكتوب جاهز.</p>', 'f-sheet') +
        card(parentAccountCard(student, cls), 'f-print-hide') +
        card(sec('نص التقرير') + '<pre class="f-pre">' + esc(text) + '</pre>', 'f-print-hide');
}

/* تقرير المجموعة: كل الطلبة في جدول واحد */
function groupReportCard(cls) {
    const roster = rosterOf(cls.id);
    if (!roster.length) return card(emptyAddStudent('مافيش طلاب في المجموعة دي لسه، فمفيش حاجة تتجمع.'));
    const rows = roster.map((st) => {
        const att = studentAttendance(st);
        const avg = studentAverage(st);
        const hwt = hwTally(st);
        return { st: st, att: att, avg: avg, hw: hwt };
    });
    const avgAll = (() => {
        const vals = rows.map((r) => r.avg).filter((v) => v !== null);
        return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
    })();
    const marked = rows.reduce((n, r) => n + Math.max(0, r.att.marked - r.att.excused), 0);
    const present = rows.reduce((n, r) => n + r.att.present + r.att.late * 0.5, 0);
    const rate = marked ? Math.round((present / marked) * 100) : 0;
    const hwBad = rows.reduce((n, r) => n + r.hw.n, 0);
    const table = '<table class="f-table"><thead><tr><th>الطالب</th><th>الحضور</th><th>غياب</th><th>الواجب</th><th>المتوسط</th></tr></thead><tbody>' +
        rows.map((r) => '<tr><td><button type="button" class="f-linkbtn" data-act="openStudent" data-id="' + esc(r.st.id) + '">' + esc(r.st.name) + '</button></td>' +
            '<td>' + attLabel(r.att) + '</td><td>' + r.att.absent + '</td>' +
            '<td>' + (r.hw.total ? r.hw.y + '/' + r.hw.total : '—') + '</td>' +
            '<td>' + (r.avg === null ? '—' : r.avg + '٪') + '</td></tr>').join('') + '</tbody></table>';
    return card(sec('تقرير ' + className(cls), roster.length + ' طالب') +
        '<div class="f-stats">' +
            stat('حضور المجموعة', marked ? rate + '٪' : '—', marked + ' تسجيل') +
            stat('متوسط المجموعة', avgAll === null ? '—' : avgAll + '٪', 'من الدرجات') +
            stat('واجب ما اتعملش', String(hwBad), hwBad ? 'محتاج متابعة' : 'كله تمام') +
        '</div>' + table +
        '<div class="f-share"><button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="print">اطبع أو احفظ PDF</button></div>');
}

function viewReports() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف مجموعة الأول من صفحة «الأقسام».'));
    const mode = S.ui.repMode === 'group' ? 'group' : 'student';
    const toggle = '<div class="f-toggle" role="group" aria-label="نوع التقرير">' +
        '<button type="button" class="f-toggle-btn' + (mode === 'student' ? ' is-on' : '') + '" data-act="repMode" data-mode="student">تقرير طالب</button>' +
        '<button type="button" class="f-toggle-btn' + (mode === 'group' ? ' is-on' : '') + '" data-act="repMode" data-mode="group">تقرير المجموعة</button>' +
        '</div>';
    return toggle + (mode === 'group' ? groupReportCard(cls) : viewReport());
}

/* =========================== 19b. PARENT LINK ======================== */
function viewParent(payload) {
    const d = decodePayload(payload);
    if (!d || !d.n) {
        return '<div class="f-parent"><div class="f-parent-card">' +
            '<h1 class="f-parent-name">الرابط مش مظبوط</h1>' +
            '<p class="f-parent-sub">اطلب من المدرس يبعتلك الرابط تاني.</p></div></div>';
    }
    const grades = Array.isArray(d.x) ? d.x : [];
    const skills = Array.isArray(d.k) ? d.k : [];
    return '<div class="f-parent">' +
        '<div class="f-parent-head"><span class="f-parent-kicker">تقرير ولي الأمر</span>' +
        '<h1 class="f-parent-name">' + esc(d.n) + '</h1>' +
        '<p class="f-parent-sub">' + esc(d.c || '') + (d.s ? ' · ' + esc(d.s) : '') + ' · ' + esc(d.t || '') + '</p></div>' +
        '<div class="f-parent-grid">' +
        '<div><span>الحضور</span><strong>' + (Number(d.m) > 0 ? esc(d.a) + '٪' : '—') + '</strong></div>' +
        '<div><span>الغياب</span><strong>' + esc(d.ab) + '</strong></div>' +
        '<div><span>التأخير</span><strong>' + esc(d.lt) + '</strong></div>' +
        '<div><span>مستأذن</span><strong>' + esc(Number(d.exs) || 0) + '</strong></div>' +
        '<div><span>المتوسط</span><strong>' + (Number(d.g) < 0 ? '—' : esc(d.g) + '٪') + '</strong></div>' +
        '</div>' +
        (d.hw && (Number(d.hw.y) + Number(d.hw.n)) > 0
            ? '<p class="f-parent-rank">الواجب: عمل <bdi>' + esc(d.hw.y) + '</bdi> من <bdi>' + esc(Number(d.hw.y) + Number(d.hw.n)) + '</bdi> يوم</p>'
            : '') +
        (d.mi
            ? '<p class="f-parent-rank is-warn">آخر حاجة فاتته: ' + esc(d.mi[1]) + ' يوم ' + esc(fmtIso(d.mi[0])) + '</p>'
            : (Number(d.m) > 0 ? '<p class="f-parent-rank">مفيش حاجة فاتته</p>' : '')) +
        (grades.length
            ? '<table class="f-table"><thead><tr><th>التقييم</th><th>الدرجة</th><th>النسبة</th></tr></thead><tbody>' +
              grades.map((g) => '<tr><td>' + esc(g[0]) + '</td><td><bdi dir="ltr">' + esc(g[1]) + ' / ' + esc(g[2]) + '</bdi></td><td>' + (Number(g[2]) > 0 ? Math.round((Number(g[1]) / Number(g[2])) * 100) : 0) + '٪</td></tr>').join('') +
              '</tbody></table>'
            : '<p class="f-empty">مافيش درجات مسجلة لسه.</p>') +
        (skills.length
            ? '<div class="f-parent-skills"><span class="f-parent-subhead">مستوى المهارات</span>' +
              skillBars(skills.map((k) => ({ label: k[0], pct: (k[1] === null || k[1] === undefined || k[1] === '') ? null : Number(k[1]) }))) + '</div>'
            : '') +
        (d.lg ? '<p class="f-parent-rank">آخر درجة: ' + esc(d.lg[0]) + ' — <bdi dir="ltr">' + esc(String(d.lg[1])) + ' / ' + esc(String(d.lg[2])) + '</bdi></p>' : '') +
        (d.ty ? '<p class="f-parent-rank">نوع الطالب: ' + esc(d.ty) + '</p>' : '') +
        (d.dy ? '<div class="f-parent-note"><span>رسالة النهاردة</span><p>' + esc(d.dy) + '</p></div>' : '') +
        ((d.py || d.wa)
            ? '<div class="f-parent-links">' +
              (d.py ? '<a class="f-btn f-btn-primary f-btn-inline" href="' + esc(fixUrl(d.py)) + '" target="_blank" rel="noreferrer">ادفع اشتراك المجموعة</a>' : '') +
              (d.wa ? '<a class="f-btn f-btn-quiet f-btn-inline" href="' + esc(fixUrl(d.wa)) + '" target="_blank" rel="noreferrer">جروب المجموعة على واتساب</a>' : '') +
              '</div>' : '') +
        (d.ex ? '<p class="f-parent-rank">الامتحان في: ' + esc(d.ex) + '</p>' : '') +
        ((d.tp || d.gp || d.sp)
            ? '<div class="f-parent-note"><span>التليفونات</span>' +
              (d.sp ? '<p>الطالب: ' + telLink(d.sp) + '</p>' : '') +
              (d.gp ? '<p>ولي الأمر: ' + telLink(d.gp) + '</p>' : '') +
              (d.tp ? '<p>المدرس: ' + telLink(d.tp) + '</p>' : '') + '</div>' : '') +
        (d.o ? '<div class="f-parent-note"><span>ملاحظة المدرس</span><p>' + esc(d.o) + '</p></div>' : '') +
        '<p class="f-parent-foot">آخر تحديث: ' + esc(fmtIso(d.d)) + ' · تقرير من ' + esc(d.t || 'المدرس') + '</p>' +
        '</div>';
}

/* ========================= 19c. PARENT ACCOUNT ======================== */
function emailKey(email) { return String(email || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '_'); }

function genPassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
}

/* التقرير اللي بيتحفظ لولي الأمر: مستند واحد بيقراه هو بس */
function buildParentSnapshot(st, cls) {
    const att = studentAttendance(st);
    const mine = gradesOf(st);
    const avg = studentAverage(st);
    const sk = st.skills || {};
    const liveRows = ranking(cls.id);
    const place = liveRows.findIndex((r) => r.student.id === st.id) + 1;
    const files = filesOf(cls).filter((m) => visibleTo(m.audience, st.id))
        .map((m) => ({ t: m.title, k: m.kind || linkKind(m.url), u: m.url }));
    const marks = st.attendance || {};
    const days = Object.keys(marks).sort().slice(-10).map((d) => [d, marks[d] || '']);
    const hwt = hwTally(st);
    const miss = missedOf(st, 5);
    return {
        name: st.name, className: cls.name, subject: cls.subject || '',
        group: groupLine(cls) || '', teacher: TEACHER.name,
        rate: att.rate, marked: att.marked, cnt: attCounted(att), absent: att.absent, late: att.late, excused: att.excused,
        last: (function () { const g = newestGrade(st); return g ? [g.title, g.score, g.max] : null; })(),
        avg: avg === null ? -1 : avg, rank: place, rankOf: liveRows.length,
        grades: mine.slice(-12).map((g) => ({ t: g.title, s: g.score, m: g.max })),
        skills: SKILLS.map((k) => [k.short, (sk[k.key] === null || sk[k.key] === undefined || sk[k.key] === '') ? null : skillPct(Number(sk[k.key]))]),
        note: String(st.note || '').slice(0, 300),
        files: files, days: days, msgs: (st.parentMsgs || []).slice(-10),
        hw: { y: hwt.y, n: hwt.n, today: hwOf(st, todayIso()), last: hwt.last ? [hwt.last, hwt.lastVal] : null },
        miss: miss.length ? [miss[0].date, miss[0].why] : null,
        missed: miss.map((x) => [x.date, x.why]),
        type: st.type || '', sphone: st.sphone || '', gphone: st.phone || '',
        teacherPhone: cls.teacherPhone || '', waGroup: cls.waGroup || '', payUrl: cls.payUrl || '',
        examPlace: cls.examPlace || '', altName: cls.altName || '',
        daily: msgFor(cls, todayIso()), dailyDate: todayIso(),
        dayMsgs: msgDaysShown(cls).slice(0, 5).map((d) => [d, msgFor(cls, d)]),
        updated: todayIso()
    };
}

function dateOf(iso) {
    const str = String(iso || '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
        const [y, m, day] = str.split('-').map(Number);
        return new Date(y, m - 1, day);
    }
    return new Date(str);
}

function fmtIso(iso) {
    const d = dateOf(iso);
    if (!iso || isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}

/* ساعة الرسالة بتوقيت الجهاز، مش UTC */
function clockOf(ts) {
    const d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function shortWhen(iso) {
    const d = dateOf(iso);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()];
}

function parentShareText(p) {
    const hw = p && p.hw;
    const hwTotal = hw ? Number(hw.y) + Number(hw.n) : 0;
    return 'تقرير ' + p.name + ' — ' + (p.className || '') + '\n' +
        'الحضور ' + (Number(p.cnt) > 0 ? p.rate + '٪' : '—') + ' · غياب ' + p.absent + ' · تأخير ' + p.late +
        (Number(p.excused) > 0 ? ' · مستأذن ' + p.excused : '') + '\n' +
        (hwTotal > 0 ? 'الواجب: عمل ' + hw.y + ' من ' + hwTotal + ' يوم\n' : '') +
        (p.miss ? 'آخر حاجة فاتته: ' + p.miss[1] + ' يوم ' + shortWhen(p.miss[0]) + '\n' : (Number(p.marked) > 0 ? 'مفيش حاجة فاتته\n' : '')) +
        'المتوسط ' + (Number(p.avg) < 0 ? '—' : p.avg + '٪') + '\n' + TEACHER.name;
}

function parentLinkFromSnapshot(p) {
    const base = String(location.href).split('#')[0];
    return base + '#/p/' + encodePayload({
        v: 1, n: p.name, c: p.className, s: p.group || '', t: TEACHER.name,
        a: p.rate, m: p.marked, ab: p.absent, lt: p.late, exs: p.excused, g: p.avg,
        x: (p.grades || []).map((g) => [g.t, g.s, g.m]),
        k: p.skills || [], o: String(p.note || '').slice(0, 220), d: p.updated || todayIso(),
        ty: p.type || '', sp: p.sphone || '', gp: p.gphone || '', tp: p.teacherPhone || '',
        lg: p.last || null,
        wa: p.waGroup || '', py: p.payUrl || '', ex: p.examPlace || '',
        dy: p.daily || '', dd: p.dailyDate || '', ms: p.msgs || [],
        hw: p.hw || null, mi: p.miss || null
    });
}

function viewParentHome() {
    const p = S.parent;
    if (!p) {
        return '<div class="f-parent"><div class="f-parent-head"><span class="f-parent-kicker">تقرير ولي الأمر</span>' +
            '<h1 class="f-parent-name">لسه مفيش تقرير</h1>' +
            '<p class="f-parent-sub">المدرس لسه مفتحش التقرير. كلّمه وهو بيفتحه من عنده.</p></div></div>';
    }
    const grades = Array.isArray(p.grades) ? p.grades : [];
    const skills = Array.isArray(p.skills) ? p.skills : [];
    const files = Array.isArray(p.files) ? p.files : [];
    const msgs = Array.isArray(p.msgs) ? p.msgs : [];
    const days = Array.isArray(p.days) ? p.days : [];
    const text = parentShareText(p);
    const link = parentLinkFromSnapshot(p);
    const wa = 'https://wa.me/?text=' + encodeURIComponent(text + '\n' + link);
    const tg = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text);
    return '<div class="f-parent">' +
        welcomeCard('parent') +
        '<div class="f-parent-head"><span class="f-parent-kicker">تقرير ولي الأمر</span>' +
        '<h1 class="f-parent-name">' + esc(p.name) + '</h1>' +
        '<p class="f-parent-sub">' + esc(p.className || '') + (p.group ? ' · ' + esc(p.group) : '') + ' · ' + esc(p.teacher || TEACHER.name) + '</p></div>' +
        '<div class="f-parent-grid">' +
        '<div><span>الحضور</span><strong>' + (Number(p.cnt) > 0 ? esc(p.rate) + '٪' : '—') + '</strong></div>' +
        '<div><span>الغياب</span><strong>' + esc(p.absent) + '</strong></div>' +
        '<div><span>التأخير</span><strong>' + esc(p.late) + '</strong></div>' +
        '<div><span>مستأذن</span><strong>' + esc(Number(p.excused) || 0) + '</strong></div>' +
        '<div><span>المتوسط</span><strong>' + (Number(p.avg) < 0 ? '—' : esc(p.avg) + '٪') + '</strong></div>' +
        '</div>' +
        (p.last ? '<p class="f-parent-rank">آخر درجة: ' + esc(p.last[0]) + ' — <bdi dir="ltr">' + esc(String(p.last[1])) + ' / ' + esc(String(p.last[2])) + '</bdi></p>' : '') +
        (p.hw && (Number(p.hw.y) + Number(p.hw.n)) > 0
            ? '<p class="f-parent-rank">الواجب: عمل <bdi>' + esc(p.hw.y) + '</bdi> من <bdi>' + esc(Number(p.hw.y) + Number(p.hw.n)) + '</bdi> يوم</p>'
            : '') +
        (p.miss
            ? '<p class="f-parent-rank is-warn">آخر حاجة فاتته: ' + esc(p.miss[1]) + ' يوم ' + esc(fmtIso(p.miss[0])) + '</p>'
            : (Number(p.marked) > 0 ? '<p class="f-parent-rank">مفيش حاجة فاتته</p>' : '')) +
        (Number(p.rankOf) > 0 && Number(p.rank) > 0
            ? '<p class="f-parent-rank">الترتيب في المجموعة: ' + esc(p.rank) + ' من ' + esc(p.rankOf) + '</p>'
            : '') +
        (p.type ? '<p class="f-parent-rank">نوع الطالب: ' + esc(p.type) + '</p>' : '') +
        (p.daily ? '<div class="f-parent-note"><span>رسالة النهاردة</span><p>' + esc(p.daily) + '</p></div>' : '') +
        ((p.payUrl || p.waGroup)
            ? '<div class="f-parent-links">' +
              (p.payUrl ? '<a class="f-btn f-btn-primary f-btn-inline" href="' + esc(fixUrl(p.payUrl)) + '" target="_blank" rel="noreferrer">ادفع اشتراك المجموعة</a>' : '') +
              (p.waGroup ? '<a class="f-btn f-btn-quiet f-btn-inline" href="' + esc(fixUrl(p.waGroup)) + '" target="_blank" rel="noreferrer">جروب المجموعة على واتساب</a>' : '') +
              '</div>' : '') +
        (p.examPlace ? '<p class="f-parent-rank">الامتحان في: ' + esc(p.examPlace) + '</p>' : '') +
        ((p.teacherPhone || p.gphone || p.sphone)
            ? '<div class="f-parent-note"><span>التليفونات</span>' +
              (p.sphone ? '<p>الطالب: ' + telLink(p.sphone) + '</p>' : '') +
              (p.gphone ? '<p>ولي الأمر: ' + telLink(p.gphone) + '</p>' : '') +
              (p.teacherPhone ? '<p>المدرس: ' + telLink(p.teacherPhone) + '</p>' : '') + '</div>' : '') +
        (msgs.length ? '<div class="f-parent-note"><span>رسائل من المدرس</span>' +
            msgs.slice().reverse().map((m) => '<p>' + esc(m.t) + '</p>').join('') + '</div>' : '') +
        (grades.length ? '<table class="f-table"><thead><tr><th>التقييم</th><th>الدرجة</th><th>النسبة</th></tr></thead><tbody>' +
            grades.map((g) => '<tr><td>' + esc(g.t) + '</td><td><bdi dir="ltr">' + esc(g.s) + ' / ' + esc(g.m) + '</bdi></td><td>' +
                (Number(g.m) > 0 ? Math.round((Number(g.s) / Number(g.m)) * 100) : 0) + '٪</td></tr>').join('') +
            '</tbody></table>' : '<p class="f-empty">مافيش درجات مسجلة لسه.</p>') +
        (skills.length ? '<div class="f-parent-skills"><span class="f-parent-subhead">مستوى المهارات</span>' +
            skillBars(skills.map((k) => ({ label: k[0], pct: (k[1] === null || k[1] === undefined || k[1] === '') ? null : Number(k[1]) }))) + '</div>' : '') +
        (days.length ? '<div class="f-parent-skills"><span class="f-parent-subhead">آخر أيام الحضور</span><ul class="f-list">' +
            days.slice().reverse().map((d) => '<li class="f-row"><span class="f-row-name">' + esc(longDate(fromIso(d[0]))) + '</span>' +
                '<span class="f-pill is-' + (d[1] || 'none') + '">' + (d[1] ? MARK_LABEL[d[1]] : 'مش مسجّل') + '</span></li>').join('') +
            '</ul></div>' : '') +
        (files.length ? '<div class="f-parent-skills"><span class="f-parent-subhead">ملفات المجموعة</span><ul class="f-list">' +
            files.map((f) => '<li class="f-file"><span class="f-file-icon">' + esc(linkIcon(f.k || linkKind(f.u))) + '</span>' +
                '<span class="f-row-main"><span class="f-row-name">' + esc(f.t) + '</span>' +
                '<span class="f-row-sub">' + esc(f.k || linkKind(f.u)) + '</span></span>' +
                fileButton({ title: f.t, url: f.u, kind: f.k }, true) + '</li>').join('') + '</ul></div>' : '') +
        (p.note ? '<div class="f-parent-note"><span>ملاحظة المدرس</span><p>' + esc(p.note) + '</p></div>' : '') +
        '<div class="f-share">' +
        '<a class="f-btn f-btn-primary f-btn-inline" href="' + esc(wa) + '" target="_blank" rel="noreferrer">ابعت على واتساب</a>' +
        '<a class="f-btn f-btn-quiet f-btn-inline" href="' + esc(tg) + '" target="_blank" rel="noreferrer">شارك على تيليجرام</a>' +
        '</div>' +
        '<p class="f-parent-foot">آخر تحديث: ' + esc(fmtIso(p.updated)) + ' · تقرير من ' + esc(p.teacher || TEACHER.name) + '</p>' +
        '</div>';
}

/* كارت المدرس: بيعمل حساب ولي الأمر وبيبعتله رسالة */
function parentAccountCard(st, cls) {
    if (!canDo('students')) return '';
    const isT = S.user && S.user.role === 'teacher';
    const rec = (cls.parents || {})[st.id] || null;
    const phone = normalizePhone(st.phone);
    const link = parentLink(st, cls);
    const text = reportText(st, cls);
    const wa = 'https://wa.me/' + (phone || '') + '?text=' + encodeURIComponent(text + '\n\nالتقرير كامل هنا: ' + link);
    const tg = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent('تقرير ' + st.name);
    const body = rec
        ? '<p class="f-p">الحساب شغال على <bdi dir="ltr">' + esc(rec.email) + '</bdi> — بيدخل من باب «ولي الأمر» ويشوف تقرير ابنه بس.</p>' +
          (isT ? '<div class="f-stu-actions">' + btn('لينك يغيّر كلمة السر', 'parentReset', { id: st.id }, 'quiet', true) +
          btn('شيل الحساب', 'askRemoveParent', { id: st.id }, 'quiet', true) + '</div>' +
          (S.ui.confirmRemoveParent === st.id
              ? '<div class="f-stu-actions">' + btn('أكيد، شيل الحساب', 'removeParentAcct', { id: st.id }, 'danger', true) +
                btn('رجوع', 'cancelConfirm', null, 'quiet', true) + '</div>'
              : '') : '')
        : (isT ? '<form class="f-form" data-submit="createParent">' +
          '<label class="f-field"><span class="f-field-label">إيميل ولي الأمر</span>' +
          '<input class="f-input" dir="ltr" type="email" data-model="pEmail" value="' + esc(S.ui.pEmail || '') + '" placeholder="parent@example.com"></label>' +
          '<label class="f-field"><span class="f-field-label">كلمة السر</span>' +
          '<input class="f-input" dir="ltr" data-model="pPass" value="' + esc(S.ui.pPass || '') + '" placeholder="٦ حروف على الأقل"></label>' +
          '<p class="f-hint">بتعمل الحساب بإيميل ولي الأمر وكلمة سر من عندك، وتديهوله. بيدخل من باب «ولي الأمر» ويشوف تقرير ابنه بس — مش أي طالب تاني.</p>' +
          '<div class="f-stu-actions"><button type="button" data-act="submit" class="f-btn f-btn-primary">اعمل الحساب</button>' +
          btn('كلمة سر عشوائية', 'genParentPass', null, 'quiet') + '</div></form>'
          : '<p class="f-hint">مفيش حساب لولي الأمر لسه. المدرس هو اللي بيعمله.</p>');
    const msgs = (st.parentMsgs || []).slice().reverse().slice(0, 5);
    const msgForm = !rec ? '' : '<form class="f-form f-form-top" data-submit="sendParentMsg">' +
        '<label class="f-field"><span class="f-field-label">رسالة لولي الأمر (بتوصله في حسابه)</span>' +
        '<textarea class="f-input f-textarea" rows="2" data-model="pMsg" placeholder="مثال: أحمد اتحسن في التعبير، محتاج مراجعة الإعراب في البيت.">' + esc(S.ui.pMsg || '') + '</textarea></label>' +
        '<div class="f-stu-actions"><button type="button" data-act="submit" class="f-btn f-btn-primary">ابعت لولي الأمر</button></div></form>' +
        (msgs.length ? '<ul class="f-list">' + msgs.map((m) => '<li class="f-row"><span class="f-row-name">' + esc(m.t) + '</span>' +
            '<span class="f-hint">' + esc(shortWhen(m.at)) + '</span></li>').join('') + '</ul>' : '');
    return card(sec('حساب ولي الأمر', rec ? 'شغال' : 'لسه مش متعمل') + body + msgForm +
        '<div class="f-share">' +
        '<a class="f-btn f-btn-quiet f-btn-inline" href="' + esc(wa) + '" target="_blank" rel="noreferrer">واتساب</a>' +
        '<a class="f-btn f-btn-quiet f-btn-inline" href="' + esc(tg) + '" target="_blank" rel="noreferrer">تيليجرام</a>' +
        '</div>' +
        (S.ui.acctMsg ? '<p class="' + (S.ui.acctErr ? 'f-err' : 'f-ok') + '">' + esc(S.ui.acctMsg) + '</p>' : ''));
}

/* ============================= 20. STUDENT ============================ */
/* واجب الطالب بعينه: النهاردة، والحصيلة، واللي فاته */
function homeworkCard(st) {
    const t = hwTally(st);
    const today = todayIso();
    const tv = hwOf(st, today);
    const all = missedOf(st);
    const shown = all.slice(0, 4);
    const todayLine = tv === 'y' ? 'عملت واجب النهاردة' : (tv === 'n' ? 'واجب النهاردة ما اتعملش' : 'المدرس لسه ما سجّلش واجب النهاردة');
    return card(sec('واجبي', t.total ? t.total + ' يوم متسجل' : '') +
        '<p class="f-hw-today is-' + (tv || 'none') + '"><strong>' + esc(todayLine) + '</strong>' +
        '<span>' + esc(longDateFull(fromIso(today))) + '</span></p>' +
        (t.total
            ? '<p class="f-hint">عملت الواجب <strong>' + t.y + '</strong> مرة، وما عملتوش <strong>' + t.n + '</strong> مرة.' +
              (t.last ? ' آخر يوم: ' + esc(fmtIso(t.last)) + '.' : '') + '</p>'
            : '<p class="f-hint">لسه مفيش أيام واجب متسجلة. أول ما المدرس يسجل، هتلاقيها هنا.</p>') +
        (shown.length
            ? '<div class="f-sec"><h2 class="f-sec-title">اللي فاتني</h2><span class="f-sec-hint">' + all.length + ' يوم</span></div>' +
              '<ul class="f-list">' + shown.map((x) =>
                '<li class="f-row"><span class="f-row-name">' + esc(fmtIso(x.date)) + '</span>' +
                '<span class="f-pill is-' + x.kind + '">' + esc(x.why) + '</span></li>').join('') + '</ul>' +
              (all.length > shown.length ? '<p class="f-hint">وفيه كمان ' + (all.length - shown.length) + ' يوم قبل كده.</p>' : '')
            : '<p class="f-p">مفيش حاجة فاتتك. كمّل كده.</p>'));
}
function lastGradeCard(student, seeGrades, mine) {
    if (!seeGrades) return '';
    const last = newestGrade(student);
    if (!last) return card(sec('آخر درجة') + '<p class="f-p">مفيش درجات لسه. أول تقييم هيظهر هنا.</p>');
    const pct = Math.round(gradePct(last));
    return card(sec('آخر درجة', esc(last.title)) +
        '<div class="f-last"><strong>' + esc(String(last.score)) + ' من ' + esc(String(last.max)) + '</strong>' +
        '<span class="f-pill is-' + (pct >= 75 ? 'present' : pct >= 50 ? 'late' : 'absent') + '">' + pct + '٪</span></div>' +
        (last.date ? '<p class="f-hint">' + esc(fmtIso(last.date)) + '</p>' : ''));
}

/* تقرير الطالب لنفسه: زي تقرير ولي الأمر بالظبط، بس بكلام يخصه هو */
function viewMyReport() {
    const student = S.students.find((s) => s.id === S.user.studentId && (!S.user.classId || s.classId === S.user.classId));
    if (!student) return card(empty('حسابك مش مربوط بطالب في المجموعة. كلّم المدرس.'));
    const cls = S.classes.find((c) => c.id === student.classId) || currentClass();
    const att = studentAttendance(student);
    const mine = gradesOf(student);
    const avg = studentAverage(student);
    const sk = student.skills || {};
    const days = Object.keys(student.attendance || {}).sort().reverse().slice(0, 8);
    const hasSkills = SKILLS.some((k) => Number(sk[k.key]) > 0);

    const head = '<div class="f-print-head"><h1>' + esc(student.name) + '</h1>' +
        '<p>' + esc(className(cls)) + ' · ' + esc(TEACHER.subject) + ' · ' + esc(TEACHER.name) + '</p></div>';

    const attCard = card(sec('حضوري', att.marked ? att.marked + ' حصة متسجلة' : 'لسه مفيش حضور متسجل') +
        (att.marked
            ? '<div class="f-sheet-grid">' +
              '<div><span>حاضر</span><strong>' + att.present + '</strong></div>' +
              '<div><span>غايب</span><strong class="' + (att.absent ? 'is-bad' : '') + '">' + att.absent + '</strong></div>' +
              '<div><span>متأخر</span><strong class="' + (att.late ? 'is-warn' : '') + '">' + att.late + '</strong></div>' +
              '<div><span>مستأذن</span><strong>' + att.excused + '</strong></div>' +
              '</div>' +
              '<p class="f-hint">' + (attCounted(att) ? 'نسبتك في الحضور ' + att.rate + '٪ من ' + attCounted(att) + ' حصة.' : 'حضورك بيتسجل، ولسه مفيش يوم محسوب.') + '</p>'
            : '<p class="f-hint">لسه المدرس ما سجّلش حضور. أول ما يسجّل هتشوفه هنا.</p>'));

    const daysCard = days.length
        ? card(sec('آخر الأيام', 'آخر ' + days.length + ' يوم') +
            '<ul class="f-list">' + days.map((d) =>
                '<li class="f-row"><span class="f-row-name">' + esc(fmtIso(d)) + '</span>' +
                '<span class="f-pill is-' + (student.attendance[d] || 'none') + '">' + esc(MARK_LABEL[student.attendance[d]] || 'مش مسجّل') + '</span></li>').join('') + '</ul>')
        : '';

    const isExam = (g) => /امتحان|اختبار/.test(String(g.title || ''));
    const exams = mine.filter(isExam).slice().sort((a, b) => {
        const da = String(a.date || ''), db = String(b.date || '');
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return da < db ? 1 : (da > db ? -1 : 0);
    });
    const examsCard = '<div class="f-card f-dept acc-1">' +
        '<div class="f-dept-head">' +
        '<div class="f-dept-top"><h2 class="f-dept-name">الامتحانات</h2>' +
        '<span class="f-dept-count">' + (exams.length ? exams.length + ' امتحان' : 'لسه مفيش') + '</span></div>' +
        '<div class="f-dept-sub">كل امتحان بتاريخه ودرجته ونسبته، الأحدث الأول</div>' +
        '</div>' +
        (exams.length
            ? '<ul class="f-list">' + exams.map((g) =>
                '<li class="f-row f-exam-row"><span class="f-row-main">' +
                '<span class="f-row-name">' + esc(g.title) + '</span>' +
                '<span class="f-row-sub">' + (g.date ? esc(fmtIso(g.date)) : 'من غير تاريخ') +
                ' · <bdi dir="ltr">' + esc(g.score) + ' / ' + esc(g.max) + '</bdi> · ' + Math.round(gradePct(g)) + '٪</span>' +
                '</span></li>').join('') + '</ul>'
            : '<p class="f-hint">لسه مفيش امتحانات متسجلة. أول امتحان تاخده هتلاقيه هنا.</p>') +
        '</div>';

    const gradesCard = card(sec('درجاتي', mine.length ? mine.length + ' تقييم' : 'لسه مفيش درجات') +
        (mine.length
            ? '<table class="f-table"><thead><tr><th>التقييم</th><th>درجتك</th><th>النسبة</th></tr></thead><tbody>' +
              mine.map((g) => '<tr><td>' + esc(g.title) + '</td><td><bdi dir="ltr">' + g.score + ' / ' + g.max + '</bdi></td><td>' + Math.round(gradePct(g)) + '٪</td></tr>').join('') +
              '</tbody></table>' +
              (avg === null ? '' : '<p class="f-hint">متوسطك ' + avg + '٪.</p>')
            : '<p class="f-hint">لسه مفيش درجات متسجلة. أول ما تاخد تقييم هتلاقيه هنا.</p>'));

    const skillsCard = hasSkills
        ? card(sec('مهاراتي') + skillBars(SKILLS.map((k) => ({ label: k.label, pct: (sk[k.key] === null || sk[k.key] === undefined || sk[k.key] === '') ? null : skillPct(Number(sk[k.key])) }))))
        : card(sec('مهاراتي') + '<p class="f-hint">لسه المدرس ما سجّلش مستواك في المهارات.</p>');

    const noteCard = card(sec('ملاحظة المدرس') +
        (String(student.note || '').trim()
            ? '<p class="f-p">' + esc(student.note) + '</p>'
            : '<p class="f-hint">مفيش ملاحظة لسه.</p>'));

    return head + attCard + daysCard + examsCard + gradesCard + skillsCard + noteCard;
}

function viewStudent() {
    const cls = currentClass();
    const student = S.students.find((s) => s.id === S.user.studentId && (!S.user.classId || s.classId === S.user.classId));
    if (!student) {
        if (S.user.studentId || Api.mode !== 'demo') return card(empty('حسابك مش مربوط بطالب في المجموعة. كلّم المدرس.'));
        return card(sec('مين أنت؟', 'من قايمة مجموعتك') +
            '<div class="f-chips" role="group" aria-label="اختيار القسم">' + classList().map((c) =>
                '<button type="button" class="f-chip' + (c.id === S.classId ? ' is-on' : '') + '" data-act="pickClass" data-id="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('') + '</div>' +
            (rosterOf(S.classId).length ? '<div class="f-chips" role="group" aria-label="اختيار الطالب">' + rosterOf(S.classId).map((st) =>
                '<button type="button" class="f-chip" data-act="pickMe" data-id="' + esc(st.id) + '">' + esc(st.name) + '</button>').join('') + '</div>'
                : emptyAddStudent('مافيش طلاب في المجموعة دي لسه.')));
    }

    if (isBannedNow(student.banned)) {
        return card('<div class="f-blocked"><h2>حسابك موقوف</h2><p>المدرس وقف دخولك على الموقع. كلّمه لو تحب ترجع.</p></div>');
    }
    const myClass = S.classes.find((c) => c.id === student.classId) || cls;
    const att = studentAttendance(student);
    const mine = gradesOf(student);
    const avg = studentAverage(student);
    const dates = Object.keys(student.attendance || {}).sort();
    const recent = dates.slice(-6);
    const sk = student.skills || {};
    const list = SKILLS.map((k) => ({ key: k.key, label: k.label, v: Number(sk[k.key]) || 0 })).filter((k) => k.v > 0);
    const sorted = list.slice().sort((a, b) => b.v - a.v);
    const files = filesOf(myClassRef(student)).filter((m) => visibleTo(m.audience, student.id));
    const liveRows = ranking(student.classId);
    const myPlace = liveRows.findIndex((r) => r.student.id === student.id) + 1;
    const allowed = visibleTo(myClass ? myClass.audience : null, student.id);
    const seeGrades = allowed && canSee(student, 'grades');
    const seeAtt = allowed && canSee(student, 'attendance');
    const seeSkills = allowed && canSee(student, 'skills');
    const seeNote = allowed && canSee(student, 'note');

    const stats = [
        seeGrades ? stat('المتوسط', avg === null ? '—' : avg + '٪', 'كل التقييمات') : '',
        seeAtt ? stat('الحضور', attLabel(att), attCounted(att) ? attCounted(att) + ' أيام' : 'لسه متسجلش', attCounted(att) && att.rate < 75 ? 'bad' : 'good') : '',
        seeGrades ? stat('الترتيب', myPlace > 0 ? String(myPlace) : '—', liveRows.length ? 'من ' + liveRows.length : 'لسه') : ''
    ].filter(Boolean).join('');

    return '<div class="f-hello"><span class="f-avatar f-avatar-lg">' + esc(student.name.charAt(0)) + '</span>' +
        '<div><strong>أهلاً ' + esc(student.name) + '</strong><span>' + esc(myClass ? myClass.name : '') +
        (myClass && groupLine(myClass) ? ' · ' + esc(groupLine(myClass)) : '') + ' · ' + esc(TEACHER.name) + '</span></div></div>' +
        dailyCard(myClass) +
        welcomeCard('student') +
        (!allowed ? card('<p class="f-p">المدرس لسه مفتحش لك درجاتك وحضورك في المجموعة دي. كلّمه لو في حاجة.</p>') : '') +
        (stats ? '<div class="f-stats">' + stats + '</div>' : '') +
        lastGradeCard(student, seeGrades, mine) +
        (seeAtt ? homeworkCard(student) : '') +
        sectionLinksCard(myClass) +
        phonesCard(student, myClass) +
        (seeSkills && list.length ? card(sec('مستواي في اللغة', 'من المدرس') + skillBars(list.map((k) => ({ label: k.label, pct: skillPct(k.v) }))) +
            (sorted.length ? '<p class="f-hint">أقوى حاجة عندك: <strong>' + esc(sorted[0].label) + '</strong> · محتاج تشتغل على: <strong>' + esc(sorted[sorted.length - 1].label) + '</strong></p>' : '')) : '') +
        (seeNote && student.note && student.note.trim() ? card(sec('ملاحظة المدرس') + '<p class="f-p">' + esc(student.note) + '</p>') : '') +
        (seeGrades ? card(sec('درجاتي', mine.length + ' تقييم') + (mine.length
            ? '<table class="f-table"><thead><tr><th>التقييم</th><th>الدرجة</th><th>النسبة</th></tr></thead><tbody>' +
              mine.map((g) => '<tr><td>' + esc(g.title) + '</td><td><bdi dir="ltr">' + g.score + ' / ' + g.max + '</bdi></td><td>' + Math.round(gradePct(g)) + '٪</td></tr>').join('') +
              '</tbody></table>'
            : empty('مافيش درجات لسه.'))) : '') +
        (seeAtt ? card(sec('حضوري', recent.length + ' أيام') + (recent.length
            ? '<ul class="f-list">' + recent.map((d) => {
                const m = (student.attendance || {})[d];
                return '<li class="f-row"><span class="f-row-name">' + esc(longDateFullIso(d)) + '</span>' +
                    '<span class="f-pill is-' + (m || 'none') + '">' + (m ? MARK_LABEL[m] : 'مش مسجّل') + '</span></li>';
            }).join('') + '</ul>'
            : empty('مافيش تسجيل لسه.'))) : '') +
        card(sec('مذكرات وملفات المجموعة', files.length ? files.length + ' ملف' : '') + (files.length
            ? '<ul class="f-list">' + files.map((m) =>
                '<li class="f-file"><span class="f-file-icon">' + esc(linkIcon(m.kind || linkKind(m.url))) + '</span><span class="f-row-main"><span class="f-row-name">' + esc(m.title) + '</span>' +
                '<span class="f-row-sub">' + esc(m.kind || linkKind(m.url)) + '</span></span>' +
                fileButton(m) + '</li>').join('') + '</ul>'
            : empty('المدرس لسه ماضافش ملفات.')) +
            '<a class="f-link" href="#/files">كل الملفات</a>') +
        privacyLink();
}
/* ============================== 21. EVENTS ============================ */
/* تأكيد المسح بيطلع في دايلوج بره الصف: مفيش زرار مسح جنب زرار مسح */
function confirmOverlay() {
    const ui = S.ui || {};
    let title = '', line = '', act = '', id = '';
    /* ملاحظة الطالب: بتفتح في دايلوج وسط الشاشة، مش كارت فوق الصفحة */
    if (ui.noteFor) {
        const st = S.students.find((x) => x.id === ui.noteFor);
        if (st) {
            return '<div class="f-modal" role="dialog" aria-modal="true"><div class="f-modal-box">' +
                '<h3 class="f-modal-t">ملاحظة ' + esc(st.name) + '</h3>' +
                '<p class="f-modal-p">بينك وبين نفسك، وبتظهر في تقرير الطالب.</p>' +
                '<textarea class="f-input f-textarea" rows="3" data-model="noteText" placeholder="اكتب الملاحظة">' + esc(ui.noteText || '') + '</textarea>' +
                '<div class="f-modal-actions">' +
                btn('حفظ الملاحظة', 'noteSave', { id: st.id }, 'primary') +
                btn('إلغاء', 'noteCancel', null, 'quiet') +
                '</div></div></div>';
        }
    }
    if (ui.noteOpen) {
        const st = S.students.find((x) => x.id === ui.noteOpen);
        if (st) {
            return '<div class="f-modal" role="dialog" aria-modal="true"><div class="f-modal-box">' +
                '<h3 class="f-modal-t">ملاحظة ' + esc(st.name) + '</h3>' +
                '<p class="f-modal-p">' + esc(String(st.note || '').trim() || 'مافيش ملاحظة.') + '</p>' +
                '<div class="f-modal-actions">' +
                btn('تعديل', 'noteEdit', { id: st.id }, 'primary') +
                btn('إغلاق', 'noteHide', null, 'quiet') +
                '</div></div></div>';
        }
    }
    /* مسح كل البيانات: لازم تكتب «امسح» بنفسك */
    if (ui.confirmClear) {
        return '<div class="f-modal" role="dialog" aria-modal="true"><div class="f-modal-box">' +
            '<h3 class="f-modal-t">مسح بيانات القسم ده؟</h3>' +
            '<p class="f-modal-p">' + esc(currentClass() ? ('كل مجموعات قسم «' + deptLabel(currentClass()) + '» وطلابه ودرجاته وحضوره وملفاته هيتمسحوا خالص، ومفيش رجوع. الأقسام التانية زي ما هي.') : 'مفيش قسم مفتوح.') + ' اكتب «امسح» في الخانة تحت وبعدين دوس المسح.</p>' +
            '<input class="f-input" data-model="resetWord" value="' + esc(ui.resetWord || '') + '" placeholder="اكتب: امسح">' +
            (ui.resetWordErr ? '<p class="f-err">اكتب «امسح» بالظبط في الخانة الأول.</p>' : '') +
            '<div class="f-modal-actions">' +
            btn('امسح القسم ده', 'resetAll', null, 'danger') +
            btn('رجوع', 'cancelConfirm', null, 'quiet') +
            '</div></div></div>';
    }
    if (ui.confirmClass) {
        const c = S.classes.find((x) => x.id === ui.confirmClass);
        if (!c) return '';
        const n = rosterOf(c.id).length;
        title = 'مسح المجموعة؟';
        line = '«' + className(c) + '»' + (n ? ' — فيها ' + studentsWord(n) : '') + '. طلابها ودرجاتها وحضورها هيتمسحوا معاها، ومفيش رجوع.';
        act = 'removeClass'; id = c.id;
    } else if (ui.confirmStudent) {
        const st = S.students.find((x) => x.id === ui.confirmStudent);
        if (!st) return '';
        title = 'مسح الطالب؟';
        line = '«' + (st.name || '') + '» هيتمسح من المجموعة مع درجاته وحضوره، ومفيش رجوع.';
        act = 'removeStudent'; id = st.id;
    } else if (ui.confirmAssistant) {
        const a = (S.assistants || []).find((x) => x.uid === ui.confirmAssistant);
        if (!a) return '';
        title = 'مسح المساعد؟';
        line = '«' + (a.name || a.email || '') + '» مش هيقدر يدخل تاني، وحسابه هيتقفل.';
        act = 'removeAssistant'; id = a.uid;
    } else {
        return '';
    }
    return '<div class="f-modal" role="dialog" aria-modal="true">' +
        '<div class="f-modal-box">' +
        '<h3 class="f-modal-t">' + esc(title) + '</h3>' +
        '<p class="f-modal-p">' + esc(line) + '</p>' +
        '<div class="f-modal-actions">' +
        btn('أكيد، امسح', act, { id: id }, 'danger') +
        btn('رجوع', 'cancelConfirm', null, 'quiet') +
        '</div></div></div>';
}

function render() {
    document.getElementById('app').innerHTML = shell() + confirmOverlay();
    try { syncPill(); } catch (e) { /* ignore */ }
}

async function refreshPosts() {
    try { S.posts = await Api.listPosts(); } catch (e) { S.posts = S.posts || []; }
}

async function refreshTypes() {
    try {
        const list = await Api.loadTypes();
        S.types = (Array.isArray(list) && list.length) ? list : STU_TYPES.slice();
    } catch (e) { S.types = (S.types && S.types.length) ? S.types : STU_TYPES.slice(); }
}

async function refreshYears() {
    try {
        const list = await Api.loadYears();
        S.years = (Array.isArray(list) && list.length) ? list : YEARS.slice();
    } catch (e) { S.years = (S.years && S.years.length) ? S.years : YEARS.slice(); }
}

async function refreshAssistants() {
    if (!S.user || S.user.role !== 'teacher') return;
    try { S.assistants = await Api.listAssistants(); } catch (e) { S.assistants = S.assistants || []; }
}

async function refresh() {
    if (S.user && S.user.role === 'parent') {
        S.parent = await Api.loadForParent();
        return;
    }
    const data = await Api.loadAll();
    S.classes = data.classes || [];
    S.students = data.students || [];
    S.materials = data.materials || [];
    S.boards = data.boards || {};
    /* بنفتح على آخر قسم/مجموعة اتفتحوا على الجهاز ده، ولو مفيش (جهاز جديد) زي الأول */
    const realClasses = classList();
    if (!realClasses.some((c) => c.id === S.classId)) {
        const byDept = S.prefDept ? realClasses.find((c) => deptKeyOf(c) === S.prefDept) : null;
        S.classId = byDept ? byDept.id : (realClasses[0] ? realClasses[0].id : '');
    }
    if (S.classId) savePrefs();
    /* القوايم والرسايل بتتنزّل مع بعض في نفس الوقت بدل ما تستنى بعضها */
    const side = [];
    if (S.user && S.user.role === 'teacher') side.push(refreshAssistants(), refreshTypes(), refreshYears());
    if (S.user) side.push(refreshPosts());
    if (side.length) await Promise.all(side);
    if (S.user && S.user.role === 'student' && S.user.studentId) {
        const st = S.students.find((s) => s.id === S.user.studentId && s.classId === S.user.classId);
        if (st) S.classId = st.classId;
        else if (S.user.classId) S.classId = S.user.classId;
    }
    savePrefs();
    syncParentsAll();
}

/* كل مرة المدرس بيحفظ، بنحدّث تقرير كل ولي أمر مربوط */
let parentSyncTimer = null;
function syncParentsAll() {
    if (Api.mode !== 'firebase') return;
    if (!S.user || (S.user.role !== 'teacher' && S.user.role !== 'assistant')) return;
    if (parentSyncTimer) clearTimeout(parentSyncTimer);
    parentSyncTimer = setTimeout(writeParentSnapshots, 2500);
}

function writeParentSnapshots() {
    parentSyncTimer = null;
    if (Api.mode !== 'firebase' || !S.user) return;
    S.classes.forEach((c) => {
        const parents = c.parents || {};
        Object.keys(parents).forEach((sid) => {
            const st = S.students.find((x) => x.id === sid && x.classId === c.id);
            if (!st) return;
            try { Api.writeParentSnapshot(c.id, sid, buildParentSnapshot(st, c)).catch(() => noteSyncFail()); } catch (e) { noteSyncFail(); }
        });
    });
}

async function syncBoard(classId) {
    if (Api.mode !== 'firebase' || !classId) return;
    const rows = ranking(classId).map((r) => ({ id: r.student.id, name: r.student.name, score: r.score }));
    try { await Api.writeBoard(classId, rows); }
    catch (e) { noteSyncFail(); }
}

/* فشل رفع مش بنبلعه: بنعدّه ونبيّنه في المؤشر الصغير */
function noteSyncFail() {
    Q_STUCK += 1;
    Q_STUCK_AT = Date.now();
    try { syncPill(); } catch (e) { /* before render */ }
}

function setRoute() {
    if (S.ui) {
        /* أي نافذة أو دايلوج مفتوح بيتقفل أول ما تتنقل لشاشة تانية */
        S.ui.exportMsg = '';
        S.ui.homeMsg = false;
        S.ui.noteFor = ''; S.ui.noteOpen = ''; S.ui.noteText = '';
        S.ui.confirmClass = ''; S.ui.confirmStudent = ''; S.ui.confirmAssistant = '';
        S.ui.confirmClear = false; S.ui.resetWord = ''; S.ui.resetWordErr = false;
        S.ui.confirmFile = ''; S.ui.confirmBan = ''; S.ui.confirmRotate = ''; S.ui.confirmAssessment = ''; S.ui.confirmDay = '';
        S.ui.parentLink = ''; S.ui.parentLinkFor = '';
    }
    S.route = (location.hash || '#/').slice(1) || '/';
    S.err = '';
}

async function guard(fn) {
    try { S.err = ''; await fn(); } catch (e) { S.err = friendlyError(e); S.busy = false; }
    render();
}

document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    const id = el.getAttribute('data-id');
    const ui = S.ui;
    const cls = currentClass();

    if (act === 'openReportTab') {
        ev.preventDefault();
        const url = el.getAttribute('data-href') || el.getAttribute('href') || '';
        if (!url) return;
        let solo = false;
        try { solo = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) { solo = false; }
        if (solo) { location.href = url; return; }
        let win = null;
        try { win = window.open(url, '_blank'); } catch (e) { win = null; }
        if (!win || win.closed || typeof win.closed === 'undefined') location.href = url;
        return;
    }

    if (act === 'submit') {
        const own = el.getAttribute && el.getAttribute('data-submit');
        const form = el.closest('[data-submit]');
        const kind = own || (form ? form.getAttribute('data-submit') : '');
        if (kind) runSubmit(kind);
        return;
    }
    if (act === 'door') {
        S.door = el.getAttribute('data-kind'); S.err = '';
        S.ui = { code: '', email: '', password: '', stage: '', pickClass: '', pickStudent: '', roster: [] };
        render(); return;
    }
    if (act === 'logout') {
        guard(async () => { await Api.signOut(); S.user = null; S.door = ''; S.route = '/'; location.hash = '#/'; S.ui = {}; S.studentId = ''; });
        return;
    }
    if (act === 'pickStudent') { ui.pickStudent = id; render(); return; }
    if (act === 'newGroupIn') {
        const parts = String(id || '').split('|');
        ui.clsDept = id;
        ui.clsDeptLabel = parts[0] + ' · ' + parts[1];
        ui.clsYear = parts[0] || yearList()[0];
        ui.clsType = parts[1] || typeList()[0];
        ui.clsName = ''; ui.clsDays = []; ui.clsTime = ''; ui.editClassId = '';
        S.route = '/classes'; location.hash = '#/classes'; render(); return;
    }
    if (act === 'closeGroupForm') {
        ui.clsDept = ''; ui.clsDeptLabel = ''; ui.clsName = ''; ui.clsDays = []; ui.clsTime = '';
        render(); return;
    }
    if (act === 'noteEdit') {
        const st = S.students.find((x) => x.id === id);
        ui.noteFor = id;
        ui.noteText = st ? String(st.note || '') : '';
        render(); return;
    }
    if (act === 'noteCancel') { ui.noteFor = ''; ui.noteText = ''; render(); return; }
    if (act === 'noteShow') { ui.noteOpen = id; ui.noteFor = ''; render(); return; }
    if (act === 'noteHide') { ui.noteOpen = ''; render(); return; }
    if (act === 'waPreview') {
        const st = S.students.find((x) => x.id === id) || rosterOf(cls.id).find((x) => x.id === id);
        if (!st || !cls) return;
        S.ui.waPreview = {
            sid: st.id, cid: st.classId || cls.id, name: st.name,
            phone: normalizePhone(st.phone), text: waReportText(st, cls)
        };
        render();
        return;
    }
    if (act === 'waClose') { S.ui.waPreview = null; render(); return; }
    if (act === 'waCopy') {
        const w = S.ui.waPreview;
        if (!w) return;
        copyText(String(S.ui.waText != null ? S.ui.waText : w.text));
        S.ui.acctMsg = 'النص اتنسخ.';
        S.ui.acctErr = false;
        copyToast('اتنسخ النص ✓');
        return;
    }
    if (act === 'waSend') {
        const w = S.ui.waPreview;
        if (!w) return;
        const text = String(S.ui.waText != null ? S.ui.waText : w.text);
        const url = 'https://wa.me/' + (w.phone || '') + '?text=' + encodeURIComponent(text);
        try { window.open(url, '_blank'); } catch (e) { /* المتصفح منع النافذة */ }
        S.ui.waPreview = null;
        S.ui.waText = null;
        S.ui.acctMsg = '';
        S.ui.exportMsg = 'اتفتح واتساب بالرسالة — ابعت من هناك. اتسجل إنك فتحت تقرير ' + w.name + ' للإرسال.';
        guard(async () => {
            await Api.addReport(w.cid, w.sid, { at: new Date().toISOString(), to: w.phone || '', kind: 'opened' });
            await refresh();
        });
        render();
        return;
    }
    if (act === 'editGuardian') {
        const st = S.students.find((x) => x.id === id);
        S.ui.gPhoneEdit = id;
        S.ui.gPhoneVal = st ? String(st.phone || '') : '';
        render();
        return;
    }
    if (act === 'cancelGuardian') { S.ui.gPhoneEdit = ''; S.ui.gPhoneVal = ''; render(); return; }
    if (act === 'saveGuardian' || act === 'saveGuardianWa') {
        const st = S.students.find((x) => x.id === id || (S.ui.waPreview && x.id === S.ui.waPreview.sid));
        if (!st) return;
        const val = String(S.ui.gPhoneVal || '').trim();
        const owner = st.classId || (cls ? cls.id : '');
        guard(async () => {
            await Api.updateStudent(owner, st.id, { phone: val });
            S.ui.gPhoneEdit = '';
            if (S.ui.waPreview && S.ui.waPreview.sid === st.id) {
                S.ui.waPreview.phone = normalizePhone(val);
                S.ui.waPreview.text = waReportText(Object.assign({}, st, { phone: val }), cls);
            }
            S.ui.exportMsg = 'رقم ولي الأمر اتحفظ.';
            await refresh();
            render();
        });
        return;
    }
    if (act === 'markReportSent') {
        const st = S.students.find((x) => x.id === id);
        if (!st) return;
        const last = lastReportOf(st);
        guard(async () => {
            await Api.addReport(st.classId || (cls ? cls.id : ''), st.id, { at: (last && last.at) || new Date().toISOString(), to: (last && last.to) || normalizePhone(st.phone), kind: 'sent' });
            S.ui.exportMsg = 'اتعلّم إن تقرير ' + st.name + ' اتبعت.';
            await refresh();
            render();
        });
        return;
    }
    if (act === 'attFilter') { S.ui.attFilter = el.getAttribute('data-key') || ''; render(); return; }
    if (act === 'clearAttQ') { S.ui.attQ = ''; render(); return; }
    if (act === 'retryLoad') {
        S.err = '';
        render();
        guard(async () => { await refresh(); });
        return;
    }
    if (act === 'openMore') { S.ui.moreOpen = true; render(); return; }
    if (act === 'showDatePick') { S.ui.datePick = true; render(); return; }
    if (act === 'closeMore') { S.ui.moreOpen = false; render(); return; }
    if (act === 'repMode') { S.ui.repMode = el.getAttribute('data-mode') || 'student'; render(); return; }
    if (act === 'attStep') {
        if (!cls) return;
        const step = Number(el.getAttribute('data-step')) || 1;
        S.ui.date = stepLessonDate(cls, S.ui.date || todayIso(), step);
        render();
        return;
    }
    if (act === 'markCycle') {
        if (!cls || !canDo('attendance')) return;
        const cdate = el.getAttribute('data-date');
        const cst = S.students.find((x) => x.id === id);
        if (!cst) return;
        const now = (cst.attendance || {})[cdate] || 'p';
        const want = nextMark(now);
        const next = Object.assign({}, cst.attendance || {});
        if (want) next[cdate] = want; else delete next[cdate];
        cst.attendance = next;
        pushUndo('att', id, cdate, now === 'p' ? '' : now, want, cst.name);
        S.err = '';
        render();
        guard(async () => {
            try {
                await Api.setMark(cls.id, id, cdate, want);
            } catch (e) {
                const s2 = S.students.find((x) => x.id === id);
                if (s2) {
                    const back = Object.assign({}, s2.attendance || {});
                    if (now === 'p') delete back[cdate]; else back[cdate] = now;
                    s2.attendance = back;
                }
                throw e;
            }
            Promise.resolve(syncBoard(cls.id)).catch(() => {});
        });
        return;
    }
    if (act === 'copyPrev') {
        if (!cls || !canDo('attendance')) return;
        const cdate = ui.date || todayIso();
        const from = prevLessonOf(cls, cdate);
        if (!from) { ui.attMsg = 'مفيش حصة متسجلة قبل كده تنسخ منها.'; render(); return; }
        const prev = {};
        const todo = [];
        rosterOf(cls.id).forEach((st) => {
            prev[st.id] = (st.attendance || {})[cdate] || '';
            const want = from.marks[st.id];
            if (want && prev[st.id] !== want) todo.push({ id: st.id, mark: want });
        });
        if (!todo.length) { ui.attMsg = 'اليوم متسجل زي الحصة اللي فاتت خلاص.'; render(); return; }
        todo.forEach((t) => {
            const st = S.students.find((x) => x.id === t.id);
            if (!st) return;
            const next = Object.assign({}, st.attendance || {});
            next[cdate] = t.mark;
            st.attendance = next;
        });
        ui.attMsg = '';
        pushUndoGroup(cdate, prev, todo.length);
        S.err = '';
        render();
        guard(async () => {
            for (const t of todo) await Api.setMark(cls.id, t.id, cdate, t.mark);
            await syncBoard(cls.id);
        });
        return;
    }
    if (act === 'markAllPresent') {
        if (!cls || !canDo('attendance')) return;
        const gdate = el.getAttribute('data-date') || ui.date || todayIso();
        const prev = {};
        const todo = [];
        rosterOf(cls.id).forEach((st) => {
            prev[st.id] = (st.attendance || {})[gdate] || '';
            if (!prev[st.id]) todo.push(st.id);
        });
        if (!todo.length) { ui.attMsg = 'كله متسجل خلاص.'; render(); return; }
        todo.forEach((sid) => {
            const st = S.students.find((x) => x.id === sid);
            if (!st) return;
            const next = Object.assign({}, st.attendance || {});
            next[gdate] = 'p';
            st.attendance = next;
        });
        ui.attMsg = '';
        pushUndoGroup(gdate, prev, todo.length);
        S.err = '';
        render();
        guard(async () => {
            for (const sid of todo) await Api.setMark(cls.id, sid, gdate, 'p');
            await syncBoard(cls.id);
        });
        return;
    }
    if (act === 'openStudent') {
        if (!id) return;
        S.ui.openStudent = id;
        if (S.user && S.user.role === 'student') return;
        S.route = '/students';
        location.hash = '#/students';
        render();
        return;
    }
    if (act === 'closeStudent') {
        S.ui.openStudent = '';
        render();
        return;
    }
    if (act === 'retryUpload') {
        if (!S.ui.file) { S.ui.fileMsg = 'اختار الملف الأول.'; S.ui.fileErr = true; render(); return; }
        runSubmit('uploadCloud');
        return;
    }
    if (act === 'cancelUpload') {
        const stopped = cancelCloudinaryUpload();
        S.ui.fileMsg = stopped ? 'بيتوقف…' : 'مفيش رفع شغال دلوقتي.';
        S.ui.fileErr = false;
        render();
        return;
    }
    if (act === 'undoMark') {
        const u = ui.undo;
        ui.undo = null;
        if (undoTimer) { clearTimeout(undoTimer); undoTimer = null; }
        if (!u) { render(); return; }
        if (u.kind === 'group') {
            const ids = Object.keys(u.prev || {});
            ids.forEach((sid) => {
                const st = S.students.find((x) => x.id === sid);
                if (!st) return;
                const back = Object.assign({}, st.attendance || {});
                if (u.prev[sid]) back[u.date] = u.prev[sid]; else delete back[u.date];
                st.attendance = back;
            });
            render();
            guard(async () => {
                for (const sid of ids) await Api.setMark(cls.id, sid, u.date, u.prev[sid] || '');
                await syncBoard(cls.id);
            });
            return;
        }
        const ust = S.students.find((x) => x.id === u.sid);
        if (!ust) { render(); return; }
        if (u.kind === 'hw') {
            const backHw = Object.assign({}, ust.hw || {});
            if (u.prev) backHw[u.date] = u.prev; else delete backHw[u.date];
            ust.hw = backHw;
            render();
            guard(async () => {
                await Api.setHw(cls.id, u.sid, u.date, u.prev || '');
                Promise.resolve(syncBoard(cls.id)).catch(() => {});
            });
        } else {
            const backAtt = Object.assign({}, ust.attendance || {});
            if (u.prev) backAtt[u.date] = u.prev; else delete backAtt[u.date];
            ust.attendance = backAtt;
            render();
            guard(async () => {
                await Api.setMark(cls.id, u.sid, u.date, u.prev || '');
                Promise.resolve(syncBoard(cls.id)).catch(() => {});
            });
        }
        return;
    }
    if (act === 'hw') {
        if (!cls || !canDo('homework')) return;
        const hdate = el.getAttribute('data-date');
        const want = el.getAttribute('data-hw');
        const hst = S.students.find((x) => x.id === id);
        if (!hst) return;
        const now = hwOf(hst, hdate);
        if (now === want) return;
        const next = Object.assign({}, hst.hw || {});
        if (want) next[hdate] = want; else delete next[hdate];
        hst.hw = next;
        pushUndo('hw', id, hdate, now || '', want || '', hst.name);
        S.err = '';
        render();
        guard(async () => {
            try {
                await Api.setHw(cls.id, id, hdate, want);
            } catch (e) {
                const s2 = S.students.find((x) => x.id === id);
                if (s2) {
                    const back = Object.assign({}, s2.hw || {});
                    if (now) back[hdate] = now; else delete back[hdate];
                    s2.hw = back;
                }
                throw e;
            }
            Promise.resolve(syncBoard(cls.id)).catch(() => {});
        });
        return;
    }
    if (act === 'noteSave') {
        if (!cls) return;
        const text = String(ui.noteText || '').trim();
        const st = S.students.find((x) => x.id === id);
        const before = st ? String(st.note || '') : '';
        if (st) st.note = text;
        ui.noteFor = ''; ui.noteText = ''; ui.noteOpen = '';
        copyToast('الملاحظة اتحفظت ✓');
        S.err = '';
        render();
        guard(async () => {
            try {
                await Api.updateStudent((studentClass(st) || cls).id, id, { note: text });
            } catch (e) {
                if (st) st.note = before;
                throw e;
            }
        });
        return;
    }
    if (act === 'logStudent') { ui.logStudent = id; render(); return; }
    if (act === 'logBack') { ui.logStudent = ''; render(); return; }
    if (act === 'logDay') { ui.date = id; S.route = '/attendance'; location.hash = '#/attendance'; render(); return; }
    if (act === 'toggleDept') { openDept = openDept === id ? null : id; render(); return; }
    if (act === 'pickClass') {
        openDept = null; S.classId = id; S.prefDept = ''; S.ui.date = '';
        S.ui.openStudent = ''; S.ui.q = ''; S.ui.typeFilter = '';
        savePrefs(); render(); return;
    }
    if (act === 'openStudents') {
        S.classId = id; S.ui.openStudent = ''; S.ui.q = ''; S.ui.typeFilter = '';
        savePrefs(); S.route = '/students'; location.hash = '#/students'; render(); return;
    }
    if (act === 'toggleAddStudent') {
        ui.addStudentOpen = !ui.addStudentOpen; ui.editStudentId = '';
        if (ui.addStudentOpen) { ui.stuName = ''; ui.stuPhone = ''; ui.stuSPhone = ''; ui.stuType = ''; }
        render(); return;
    }
    if (act === 'openAttendance') {
        S.classId = id; S.ui.date = ''; S.ui.openStudent = ''; S.ui.q = ''; S.ui.typeFilter = '';
        savePrefs(); S.route = '/attendance'; location.hash = '#/attendance'; render(); return;
    }
    if (act === 'clearSearch') { ui.q = ''; render(); return; }
    if (act === 'openCode') {
        const st = S.students.find((x) => x.id === id);
        const own = studentClass(st) || cls;
        if (!own || !st) return;
        ui.codeStudent = id; ui.codeShown = st.entry || '';
        guard(async () => {
            const code = await Api.ensureEntryCode(own.id, id, st.name);
            ui.codeShown = code;
            await refresh();
        });
        return;
    }
    if (act === 'closeCode') { ui.codeStudent = ''; ui.codeShown = ''; ui.confirmRotate = ''; render(); return; }
    if (act === 'copyCode') {
        const text = ui.codeShown || '';
        if (!text) return;
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* blocked */ }
        document.body.removeChild(ta);
        copyToast('اتنسخ الكود ✓'); return;
    }
    if (act === 'askRotate') { ui.confirmRotate = id; render(); return; }
    if (act === 'rotateCode') {
        const st = S.students.find((x) => x.id === id);
        const own = studentClass(st) || cls;
        if (!own || !st) return;
        ui.confirmRotate = '';
        guard(async () => {
            const code = await Api.rotateEntryCode(own.id, id, st.name);
            ui.codeShown = code;
            await refresh();
        });
        return;
    }
    if (act === 'addExtra') {
        ui.clsExtra = Array.isArray(ui.clsExtra) ? ui.clsExtra.slice() : [];
        ui.clsExtra.push({ name: '', days: [], time: '' });
        render(); return;
    }
    if (act === 'dropExtra') {
        const i = Number(el.getAttribute('data-i'));
        ui.clsExtra = (Array.isArray(ui.clsExtra) ? ui.clsExtra : []).filter((g, k) => k !== i);
        render(); return;
    }
    if (act === 'toggleExtraDay') {
        const i = Number(el.getAttribute('data-i'));
        const d = Number(el.getAttribute('data-day'));
        const arr = (Array.isArray(ui.clsExtra) ? ui.clsExtra : []).slice();
        const g = Object.assign({ name: '', days: [], time: '' }, arr[i] || {});
        const cur = Array.isArray(g.days) ? g.days.slice() : [];
        const at = cur.indexOf(d);
        if (at >= 0) cur.splice(at, 1); else cur.push(d);
        g.days = cur.sort((a, b) => a - b);
        arr[i] = g; ui.clsExtra = arr; render(); return;
    }
    if (act === 'toggleDay') {
        const d = Number(el.getAttribute('data-day'));
        const cur = Array.isArray(ui.clsDays) ? ui.clsDays.slice() : [];
        const at = cur.indexOf(d);
        if (at >= 0) cur.splice(at, 1); else cur.push(d);
        ui.clsDays = cur.sort((a, b) => a - b);
        render(); return;
    }
    if (act === 'editClass') {
        const c = S.classes.find((x) => x.id === id);
        if (!c) return;
        ui.editClassId = id; ui.clsName = c.name || ''; ui.clsDays = classDays(c);
        ui.clsTime = c.time || ''; ui.clsSubject = c.subject || ''; ui.clsStage = c.stage || '';
        ui.clsExam = c.examPlace || ''; ui.clsWa = c.waGroup || ''; ui.clsPay = c.payUrl || ''; ui.clsTeacherPhone = c.teacherPhone || '';
        ui.clsYear = yearOf(c); ui.clsType = typeOf(c); ui.clsDept = ''; ui.clsDeptLabel = '';
        S.route = '/classes'; location.hash = '#/classes'; render(); return;
    }
    if (act === 'cancelEditClass') {
        ui.editClassId = ''; ui.clsName = ''; ui.clsDays = []; ui.clsTime = ''; ui.clsSubject = ''; ui.clsStage = '';
        ui.clsAlt = ''; ui.clsExam = ''; ui.clsWa = ''; ui.clsPay = ''; ui.clsTeacherPhone = '';
        ui.clsDept = ''; ui.clsDeptLabel = '';
        render(); return;
    }
    if (act === 'editStudent') {
        const st = S.students.find((x) => x.id === id);
        if (!st) return;
        ui.editStudentId = id; ui.stuName = st.name || ''; ui.stuPhone = st.phone || '';
        ui.stuSPhone = st.sphone || ''; ui.stuType = st.type || ''; ui.stuPaid = st.paid === true;
        ui.addStudentOpen = false; render(); return;
    }
    if (act === 'cancelEditStudent') {
        ui.editStudentId = ''; ui.stuName = ''; ui.stuPhone = ''; ui.stuSPhone = ''; ui.stuType = ''; render(); return;
    }
    if (act === 'useTpl') { ui.tplUse = id || ''; ui.tplVals = {}; ui.msgText = ''; render(); return; }
    if (act === 'closeTpl') { ui.tplUse = ''; ui.tplVals = {}; render(); return; }
    if (act === 'fillTpl') {
        const t = tplList(cls).find((x) => x.id === ui.tplUse);
        if (!t) return;
        ui.msgText = tplFill(t.text, ui.tplVals || {});
        render(); return;
    }
    if (act === 'delTpl') {
        guard(async () => {
            const list = tplList(cls).filter((x) => x.id !== id);
            if (cls) await Api.updateClass(cls.id, { templates: list });
            ui.tplUse = ''; ui.tplVals = {};
            await refresh();
        });
        return;
    }
    if (act === 'togglePaid') { ui.stuPaid = el.getAttribute('data-on') === '1'; render(); return; }
    if (act === 'delMsg') {
        const day = el.getAttribute('data-id') || '';
        guard(async () => {
            if (cls) await Api.deleteClassKey(cls.id, 'msgs', day);
            await refresh();
        });
        return;
    }
    if (act === 'openTypes') { S.err = ''; ui.typesOpen = !ui.typesOpen; ui.yearsOpen = false; render(); return; }
    if (act === 'openYears') { S.err = ''; ui.yearsOpen = !ui.yearsOpen; ui.typesOpen = false; render(); return; }
    if (act === 'delType') {
        const t = el.getAttribute('data-name') || el.getAttribute('data-type') || '';
        const list = typeList().slice();
        if (list.length <= 1) { S.err = 'لازم يفضل نوع واحد على الأقل.'; render(); return; }
        const inUse = S.classes.filter((c) => typeOf(c) === t).length;
        const stu = S.students.filter((x) => String(x.type || '') === t).length;
        if (inUse || stu) {
            S.err = 'مش هينفع تمسح «' + t + '»: مستخدم في ' + deptWord(inUse) + ' و ' + stuWord(stu) + '. غيّره لنوع تاني الأول وبعدين امسحه.';
            render(); return;
        }
        guard(async () => {
            const next = list.filter((x) => x !== t);
            await Api.saveTypes(next);
            S.types = next;
            if (String(ui.clsType || '') === t) ui.clsType = next[0];
            if (String(ui.stuType || '') === t) ui.stuType = '';
        });
        return;
    }
    if (act === 'delYear') {
        const y = el.getAttribute('data-name') || '';
        const list = yearList().slice();
        if (list.length <= 1) { S.err = 'لازم تفضل سنة واحدة على الأقل.'; render(); return; }
        const inUse = S.classes.filter((c) => yearOf(c) === y).length;
        if (inUse) {
            S.err = 'مش هينفع تمسح «' + y + '»: عليها ' + deptWord(inUse) + '. غيّر الأقسام دي لسنة تانية الأول وبعدين امسحها.';
            render(); return;
        }
        guard(async () => {
            const next = list.filter((x) => x !== y);
            await Api.saveYears(next);
            S.years = next;
            if (String(ui.clsYear || '') === y) ui.clsYear = next[0];
        });
        return;
    }
    if (act === 'welcomeOff') {
        if (el.getAttribute('data-who') === 'parent') S.welcomedParent = true; else S.welcomedStudent = true;
        savePrefs(); render(); return;
    }
    if (act === 'pickDay') { S.ui.date = dateForDay(Number(el.getAttribute('data-day'))); render(); return; }
    if (act === 'openReport') { ui.reportStudent = id; S.route = '/report'; location.hash = '#/report'; render(); return; }
    if (act === 'pickMe') { if (S.user) S.user.studentId = id; S.studentId = id; savePrefs(); render(); return; }
    if (act === 'pickSkillStudent') { ui.skillStudent = id; render(); return; }
    if (act === 'pickReportStudent') { ui.reportStudent = id; render(); return; }
    if (act === 'pickTitle') { ui.title = el.getAttribute('data-title'); render(); return; }
    if (act === 'pickType') { ui.typeFilter = el.getAttribute('data-key') || ''; render(); return; }
    if (act === 'pickDept') {
        const key = el.getAttribute('data-key');
        const cur = effDepts(ui, cls).slice();
        const i = cur.indexOf(key);
        if (i >= 0) cur.splice(i, 1); else cur.push(key);
        ui.fileDepts = cur;
        render();
        return;
    }
    if (act === 'pickKind') { ui.fileKind = el.getAttribute('data-kind'); render(); return; }

    if (act === 'mark') {
        if (!cls) return;
        const mdate = el.getAttribute('data-date');
        const want = el.getAttribute('data-mark');
        const mst = S.students.find((x) => x.id === id);
        const now = mst && (mst.attendance || {})[mdate];
        /* الدوس على الحالة اللي هو عليها مايشيلهاش: التسجيل بيتغير من «امسح تسجيل اليوم» بس */
        if (now === want) return;
        /* الشاشة بتتغيّر على طول من غير ما نستنى الشبكة، والكتابة بتحصل في الخلفية */
        if (mst) {
            const next = Object.assign({}, mst.attendance || {});
            if (want) next[mdate] = want; else delete next[mdate];
            mst.attendance = next;
        }
        pushUndo('att', id, mdate, now || '', want || '', mst ? mst.name : '');
        S.err = '';
        render();
        guard(async () => {
            try {
                await Api.setMark(cls.id, id, mdate, want);
            } catch (e) {
                const s2 = S.students.find((x) => x.id === id);
                if (s2) {
                    const back = Object.assign({}, s2.attendance || {});
                    if (now) back[mdate] = now; else delete back[mdate];
                    s2.attendance = back;
                }
                throw e;
            }
            Promise.resolve(syncBoard(cls.id)).catch(() => {});
        });
        return;
    }
    if (act === 'openAudience') {
        const kind = el.getAttribute('data-kind');
        const aid = id;
        let target = null;
        let title = '';
        if (kind === 'class') { target = S.classes.find((c) => c.id === aid); title = target ? target.name : ''; }
        else { target = S.materials.find((m) => m.id === aid); title = target ? target.title : ''; }
        if (!target) return;
        const aud = target.audience || { mode: 'all', ids: [] };
        ui.aud = { kind: kind, id: aid, title: title, mode: aud.mode || 'all', ids: (aud.ids || []).slice() };
        render(); return;
    }
    if (act === 'closeAudience') { ui.aud = null; render(); return; }
    if (act === 'audMode') { if (ui.aud) { ui.aud.mode = el.getAttribute('data-mode'); render(); } return; }
    if (act === 'audPick') {
        if (!ui.aud) return;
        const list = (ui.aud.ids || []).slice();
        const at = list.indexOf(id);
        if (at >= 0) list.splice(at, 1); else list.push(id);
        ui.aud.ids = list; render(); return;
    }
    if (act === 'saveAudience') {
        if (!ui.aud || !cls) return;
        const aud = { mode: ui.aud.mode || 'all', ids: ui.aud.mode === 'all' ? [] : (ui.aud.ids || []) };
        const kind = ui.aud.kind;
        const aid = ui.aud.id;
        ui.aud = null;
        guard(async () => {
            if (kind === 'class') await Api.updateClass(aid, { audience: aud });
            else await Api.setMaterialAudience(cls.id, aid, aud);
            await refresh();
        });
        return;
    }
    if (act === 'askClearDay') { S.ui.confirmDay = el.getAttribute('data-date'); render(); return; }
    if (act === 'clearDay') {
        if (!cls) return;
        const cdate = el.getAttribute('data-date');
        S.ui.confirmDay = '';
        const roster = rosterOf(cls.id);
        const saved = roster.map((st) => [st.id, (st.attendance || {})[cdate]]);
        roster.forEach((st) => {
            const n = Object.assign({}, st.attendance || {});
            delete n[cdate];
            st.attendance = n;
        });
        S.err = '';
        render();
        guard(async () => {
            try {
                await Api.clearDay(cls.id, cdate, roster);
            } catch (e) {
                saved.forEach((pair) => {
                    const s2 = S.students.find((x) => x.id === pair[0]);
                    if (s2) {
                        const n = Object.assign({}, s2.attendance || {});
                        if (pair[1]) n[cdate] = pair[1]; else delete n[cdate];
                        s2.attendance = n;
                    }
                });
                throw e;
            }
            Promise.resolve(syncBoard(cls.id)).catch(() => {});
        });
        return;
    }
    if (act === 'askRemoveAssessment') { S.ui.confirmAssessment = el.getAttribute('data-title'); render(); return; }
    if (act === 'removeAssessment') {
        if (!cls) return;
        const atitle = el.getAttribute('data-title');
        S.ui.confirmAssessment = '';
        guard(async () => {
            await Api.removeAssessment(cls.id, atitle, rosterOf(cls.id));
            S.ui.title = '';
            await refresh();
            await syncBoard(cls.id);
        });
        return;
    }
    if (act === 'allPresent') {
        if (!cls) return;
        const date = ui.date || todayIso();
        guard(async () => {
            for (const st of rosterOf(cls.id)) await Api.setMark(cls.id, st.id, date, 'p');
            await refresh();
            await syncBoard(cls.id);
        });
        return;
    }
    if (act === 'level') {
        if (!cls) return;
        guard(async () => {
            await Api.setSkill(cls.id, id, el.getAttribute('data-key'), Number(el.getAttribute('data-level')));
            await refresh();
            await syncBoard(cls.id);
        });
        return;
    }

    if (act === 'askRemoveClass') { ui.confirmClass = id; render(); return; }
    if (act === 'askRemoveStudent') { ui.confirmStudent = id; render(); return; }
    if (act === 'editAssistant') {
        const a = (S.assistants || []).find((x) => x.uid === id);
        if (!a) return;
        ui.asstEdit = id;
        ui.asstName = a.name || '';
        ui.asstPerms = Object.assign({}, a.perms || {});
        ui.asstCur = '';
        ui.asstNew = '';
        ui.asstMsg = '';
        ui.asstErr = false;
        render();
        return;
    }
    if (act === 'asstPerm') {
        /* data-key هنا، مش akey: akey معرّف جوه فرع aPerm بس، فكان بينضرب ReferenceError ومفيش حاجة بتحصل */
        const pkey = el.getAttribute('data-key');
        ui.asstPerms = Object.assign({}, ui.asstPerms || {});
        ui.asstPerms[pkey] = !ui.asstPerms[pkey];
        render();
        return;
    }
    if (act === 'closeAsst') {
        ui.asstEdit = '';
        ui.asstCur = '';
        ui.asstNew = '';
        ui.asstMsg = '';
        render();
        return;
    }
    if (act === 'asstReset') {
        const a = (S.assistants || []).find((x) => x.uid === id);
        if (!a || !a.email) return;
        guard(async () => {
            try {
                await Api.sendAssistantReset(a.email);
                ui.asstMsg = 'اتبعت له رابط على ' + a.email + '، يغيّر كلمة السر بنفسه.';
                ui.asstErr = false;
            } catch (e) {
                ui.asstMsg = friendlyError(e);
                ui.asstErr = true;
            }
            render();
        });
        return;
    }
    if (act === 'saveAssistant') {
        const a = (S.assistants || []).find((x) => x.uid === id);
        if (!a) return;
        const nw = String(ui.asstNew || '');
        const cur = String(ui.asstCur || '');
        if (nw && nw.length < 6) { ui.asstMsg = 'كلمة السر الجديدة ٦ حروف على الأقل.'; ui.asstErr = true; render(); return; }
        if (nw && !cur) { ui.asstMsg = 'اكتب كلمة السر الحالية عشان أقدر أغيّرها، أو ابعتله رابط.'; ui.asstErr = true; render(); return; }
        guard(async () => {
            try {
                await Api.updateAssistant(id, { name: String(ui.asstName || '').trim(), perms: Object.assign({}, ui.asstPerms || {}) });
                if (nw) await Api.setAssistantPassword(a.email, cur, nw);
                ui.asstMsg = nw ? 'اتحفظ، وكلمة السر اتغيّرت على طول.' : 'اتحفظ. الصلاحيات الجديدة بتشتغل من أول ما يفتح.';
                ui.asstErr = false;
                ui.asstCur = '';
                ui.asstNew = '';
                await refreshAssistants();
            } catch (e) {
                ui.asstMsg = (e && (e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential'))
                    ? 'كلمة السر الحالية غلط. اتأكد منها، أو ابعتله رابط يغيّرها.'
                    : friendlyError(e);
                ui.asstErr = true;
            }
            render();
        });
        return;
    }
    if (act === 'newDept') {
        ui.clsDept = '';
        ui.clsDeptLabel = '';
        ui.editClassId = '';
        ui.clsDeptTop = 1;
        render();
        setTimeout(() => { try { window.scrollTo(0, 0); } catch (e) { /* noop */ } }, 30);
        return;
    }
    if (act === 'closeDeptTop') { ui.clsDeptTop = 0; render(); return; }
    if (act === 'aPerm') {
        const akey = el.getAttribute('data-key');
        ui.aPerms = Object.assign({}, ui.aPerms || {});
        ui.aPerms[akey] = !ui.aPerms[akey];
        render(); return;
    }
    if (act === 'askRemoveAssistant') { ui.confirmAssistant = id; render(); return; }
    if (act === 'removeAssistant') {
        ui.confirmAssistant = '';
        guard(async () => {
            await Api.removeAssistant(id);
            await refreshAssistants();
            render();
        });
        return;
    }
    if (act === 'openBan') {
        const bst = S.students.find((x) => x.id === id);
        if (!bst) return;
        ui.banStudent = id; ui.codeStudent = '';
        const d = new Date(Date.now() + 24 * 3600 * 1000);
        ui.banUntil = isoOf(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':00';
        render(); return;
    }
    if (act === 'closeBan') { ui.banStudent = ''; render(); return; }
    if (act === 'applyBan') {
        const own = studentClass(S.students.find((x) => x.id === id)) || cls;
        if (!own) return;
        const raw = String(ui.banUntil || '');
        const when = new Date(raw);
        if (!raw || isNaN(when.getTime())) { S.err = 'اختار تاريخ ووقت.'; render(); return; }
        if (when.getTime() <= Date.now()) { S.err = 'اختار وقت في المستقبل.'; render(); return; }
        ui.banStudent = '';
        guard(async () => { await Api.setBanned(own.id, id, when.toISOString()); await refresh(); });
        return;
    }
    if (act === 'applyBanForever') {
        const own = studentClass(S.students.find((x) => x.id === id)) || cls;
        if (!own) return;
        ui.banStudent = '';
        guard(async () => { await Api.setBanned(own.id, id, true); await refresh(); });
        return;
    }
    if (act === 'homeCount') { ui.homeList = (ui.homeList === id ? '' : id); if (ui.homeList !== 'excused') ui.excPick = false; render(); return; }
    if (act === 'excPick') { ui.excPick = el.getAttribute('data-on') === '1'; render(); return; }
    if (act === 'excAdd') {
        if (!cls || !canDo('attendance')) return;
        /* القايمة تفضل مفتوحة، فيقدر يعلّم كذا طالب ورا بعض */
        applyMark(cls, id, el.getAttribute('data-date'), 'e');
        return;
    }
    if (act === 'excRemove') {
        if (!cls || !canDo('attendance')) return;
        applyMark(cls, id, el.getAttribute('data-date'), '');
        return;
    }
    if (act === 'homeLastLesson') {
        const clsL = currentClass();
        if (!clsL) return;
        ui.date = dateForClass(clsL);
        S.route = '/attendance'; location.hash = '#/attendance'; render();
        return;
    }
    if (act === 'homeMsgOn') { ui.homeMsg = true; render(); return; }
    if (act === 'homeMsgOff') { ui.homeMsg = false; render(); return; }
    if (act === 'homeGrade') {
        const st = S.students.find((x) => x.id === id);
        const clsNow = currentClass();
        const titles = clsNow ? classTitles(clsNow.id) : [];
        ui.title = titles[0] ? titles[0].title : '';
        ui.gradeFocus = id;
        S.route = '/grades'; location.hash = '#/grades'; render();
        if (st) setTimeout(() => {
            try {
                const el2 = document.querySelector ? document.querySelector('[data-act="score"][data-id="' + st.id + '"]') : null;
                if (el2 && el2.focus) el2.focus();
            } catch (e) { /* focusing is a nicety only */ }
        }, 60);
        return;
    }
    if (act === 'openReplies') {
        if (S.ui.replyTo === id) { S.ui.replyTo = ''; render(); return; }
        S.ui.replyTo = id; S.ui.replyText = '';
        S.replies = S.replies || {};
        S.replies[id] = null;
        render();
        guard(async () => {
            const list = await Api.listReplies(id);
            S.replies[id] = list || [];
            render();
        });
        return;
    }
    if (act === 'closeReplies') { S.ui.replyTo = ''; S.ui.replyText = ''; render(); return; }
    if (act === 'removeReply') {
        const rid = el.getAttribute('data-rid') || '';
        guard(async () => {
            await Api.removeReply(id, rid);
            const list = await Api.listReplies(id);
            S.replies = S.replies || {};
            S.replies[id] = list || [];
            render();
        });
        return;
    }
    if (act === 'removePost') {
        guard(async () => { await Api.removePost(id); await refreshPosts(); render(); });
        return;
    }
    if (act === 'askBan') { ui.confirmBan = id; render(); return; }
    if (act === 'toggleBan') {
        const own = studentClass(S.students.find((x) => x.id === id)) || cls;
        if (!own) return;
        guard(async () => {
            await Api.setBanned(own.id, id, null);
            await refresh();
        });
        return;
    }
    if (act === 'askRemoveFile') { ui.confirmFile = id; render(); return; }
    if (act === 'cancelConfirm') { ui.confirmClass = ''; ui.confirmStudent = ''; ui.confirmFile = ''; ui.confirmClear = false; ui.confirmBan = ''; ui.confirmRotate = ''; ui.confirmAssessment = ''; ui.confirmDay = ''; render(); return; }
    if (act === 'removeClass') {
        guard(async () => { await Api.removeClass(id); ui.confirmClass = ''; if (S.classId === id) S.classId = ''; await refresh(); });
        return;
    }
    if (act === 'dlStudents') {
        const c = S.classes.find((x) => x.id === id) || currentClass();
        downloadGroupSheet(c);
        return;
    }
    if (act === 'printSheet') {
        ui.printPick = id;
        if (S.route !== '/students') { S.route = '/students'; }
        render();
        return;
    }
    if (act === 'printSheet2w' || act === 'printSheet1m') {
        const c = S.classes.find((x) => x.id === id) || currentClass();
        printGroupSheet(c, act === 'printSheet1m' ? '1m' : '2w');
        return;
    }
    if (act === 'pdfSheet2w' || act === 'pdfSheet1m') {
        const c = S.classes.find((x) => x.id === id) || currentClass();
        downloadSheetPdf(c, act === 'pdfSheet1m' ? '1m' : '2w');
        return;
    }
    if (act === 'printLesson') {
        const c = S.classes.find((x) => x.id === id) || currentClass();
        printLessonSheet(c);
        return;
    }
    if (act === 'pdfLesson') {
        const c = S.classes.find((x) => x.id === id) || currentClass();
        downloadLessonPdf(c);
        return;
    }
    if (act === 'pdfSheet') {
        ui.printPick = id;
        if (S.route !== '/students') S.route = '/students';
        render();
        return;
    }
    if (act === 'printCancel') { ui.printPick = ''; ui.pdfMsg = ''; render(); return; }
    if (act === 'removeStudent') {
        const st = S.students.find((x) => x.id === id);
        const own = studentClass(st) || cls;
        if (!own) return;
        guard(async () => { await Api.removeStudent(own.id, id); ui.confirmStudent = ''; await refresh(); await syncBoard(own.id); });
        return;
    }
    if (act === 'removeFile') {
        const mf = S.materials.find((x) => x.id === id);
        const owner = mf && mf.classId ? mf.classId : (cls ? cls.id : '');
        if (!owner) return;
        guard(async () => { await Api.removeMaterial(owner, id); ui.confirmFile = ''; await refresh(); });
        return;
    }
    if (act === 'askReset') {
        ui.noteFor = ''; ui.noteOpen = '';
        ui.confirmClear = true; ui.resetWord = ''; ui.resetWordErr = false; render(); return;
    }
    if (act === 'resetAll') {
        if (String(ui.resetWord || '').trim() !== 'امسح') {
            ui.resetWordErr = true; render(); return;
        }
        const cur = currentClass();
        guard(async () => {
            if (cur) await Api.resetSection(deptKeyOf(cur));
            ui.confirmClear = false; ui.resetWord = ''; ui.resetWordErr = false;
            S.classId = ''; await refresh();
        });
        return;
    }

    if (act === 'makeParentLink') {
        const st = S.students.find((x) => x.id === id);
        if (!cls || !st) return;
        const url = parentLink(st, cls);
        S.ui.parentLink = url; S.ui.parentLinkFor = id;
        const ta = document.createElement('textarea');
        ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* blocked */ }
        document.body.removeChild(ta);
        copyToast('رابط ولي الأمر اتنسخ ✓');
        render();
        return;
    }
    if (act === 'copyReport') {
        const st = S.students.find((s) => s.id === id);
        if (!cls || !st) return;
        const text = reportText(st, cls);
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* blocked */ }
        document.body.removeChild(ta);
        copyToast('اتنسخ التقرير ✓'); return;
    }
    if (act === 'genParentPass') { ui.pPass = genPassword(); render(); return; }
    if (act === 'askRemoveParent') { ui.confirmRemoveParent = id; render(); return; }
    if (act === 'parentReset') {
        const st = S.students.find((x) => x.id === id);
        const rec = st && cls ? (cls.parents || {})[st.id] : null;
        if (!rec) return;
        guard(async () => {
            await Api.resetParentPassword(rec.email);
            ui.acctMsg = 'بعتناله لينك يغيّر كلمة السر على إيميله.';
            ui.acctErr = false;
        });
        return;
    }
    if (act === 'removeParentAcct') {
        const st = S.students.find((x) => x.id === id);
        if (!cls || !st) return;
        const parents = Object.assign({}, cls.parents || {});
        const rec = parents[st.id];
        delete parents[st.id];
        ui.confirmRemoveParent = '';
        guard(async () => {
            if (rec && rec.email) await Api.setClassKey(cls.id, 'parentArchive', emailKey(rec.email), { uid: rec.uid || '', email: rec.email });
            await Api.revokeParentAccount(cls.id, st.id, rec && rec.uid);
            await Api.deleteClassKey(cls.id, 'parents', st.id);
            ui.acctMsg = 'اتقفل حساب ولي الأمر، ومبقاش يقدر يدخل. تقدر ترجّعه بنفس الإيميل في أي وقت.';
            ui.acctErr = false;
            await refresh();
        });
        return;
    }
    if (act === 'nudgeOff') { S.nudgeOff = true; savePrefs(); render(); return; }
    if (act === 'nudgeGo') { location.hash = '#/classes'; S.route = '/classes'; render(); return; }
    if (act === 'nudgeCodes') {
        if (!cls) return;
        guard(async () => {
            const roster = rosterOf(cls.id);
            let made = 0;
            for (let i = 0; i < roster.length; i += 1) {
                if (roster[i].entry) continue;
                try { await Api.ensureEntryCode(cls.id, roster[i].id, roster[i].name); made += 1; } catch (e) { /* skip */ }
            }
            S.ui.nudgeMsg = made ? 'طلّعت ' + made + ' كود. اضغط «انسخ الأكواد» وابعتهم.' : 'كل الطلاب عندهم كود خلاص.';
            await refresh();
        });
        return;
    }
    if (act === 'nudgeCopy') {
        if (!cls) return;
        const lines = rosterOf(cls.id).filter((st) => st.entry).map((st) => st.name + ': ' + st.entry);
        const text = 'أكواد الدخول — ' + cls.name + '\n' + lines.join('\n');
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* blocked */ }
        document.body.removeChild(ta);
        S.ui.nudgeMsg = 'اتنسخوا. الصقهم في رسالة واحدة وابعتهم.';
        copyToast('اتنسخوا ✓');
        return;
    }
    if (act === 'print') { try { window.print(); } catch (e) { /* blocked */ } return; }
});

document.addEventListener('input', (ev) => {
    const el = ev.target.closest('[data-model]');
    if (!el) return;
    const model = el.getAttribute('data-model');
    if (model === 'clsExtraName' || model === 'clsExtraTime') {
        const i = Number(el.getAttribute('data-i'));
        const arr = (Array.isArray(S.ui.clsExtra) ? S.ui.clsExtra : []).slice();
        const g = Object.assign({ name: '', days: [], time: '' }, arr[i] || {});
        if (model === 'clsExtraName') g.name = el.value; else g.time = el.value;
        arr[i] = g; S.ui.clsExtra = arr; return;
    }
    if (model === 'tplVal') {
        S.ui.tplVals = S.ui.tplVals || {};
        S.ui.tplVals[el.getAttribute('data-slot') || ''] = el.value;
        return;
    }
    /* لو كتب أرقام عربية-هندية في خانة رقم، بتتحول للاتينية على طول */
    const NUM_FIELDS = ['stuPhone', 'stuSPhone', 'gPhoneVal', 'pEmail', 'phone', 'linkUrl'];
    if (NUM_FIELDS.indexOf(model) >= 0) {
        const west = String(el.value || '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
        if (west !== el.value) { el.value = west; }
        S.ui[model] = west;
        return;
    }
    S.ui[model] = el.value;
    /* لو هو كتب اسم الملف بنفسه، ما نغيّروش لوحده بعد كده */
    if (model === 'fileTitle') S.ui.fileTitleAuto = false;
});

document.addEventListener('change', (ev) => {
    const el = ev.target;
    const cls = currentClass();
    const modelEl = el.closest ? el.closest('[data-model]') : null;
    if (modelEl && el.tagName === 'SELECT') { S.ui[modelEl.getAttribute('data-model')] = el.value; return; }
    if (el.matches('[data-act="score"]')) {
        if (!cls) return;
        const title = el.getAttribute('data-title');
        const max = Number(el.getAttribute('data-max'));
        const sid = el.getAttribute('data-id');
        if (el.value === '') {
            guard(async () => {
                await Api.clearScore(cls.id, sid, title);
                await refresh();
                await syncBoard(cls.id);
            });
            return;
        }
        const raw = Math.max(0, Math.min(max, Number(el.value)));
        guard(async () => {
            await Api.setScore(cls.id, sid, { title, max, score: raw, date: todayIso() });
            await refresh();
            await syncBoard(cls.id);
        });
        return;
    }
    if (el.matches('[data-act="note"]')) {
        if (!cls) return;
        guard(async () => { await Api.updateStudent(cls.id, el.getAttribute('data-id'), { note: el.value }); await refresh(); });
        return;
    }
    if (el.matches('[data-model="date"]')) { S.ui.date = el.value; render(); return; }
    if (el.matches('[data-model="filePick"]')) {
        const picked = el.files && el.files[0] ? el.files[0] : null;
        S.ui.file = picked;
        /* اسم الملف اللي على جهازه هو اللي يظهر، مش رقم ولا نص مؤقت */
        if (picked && picked.name) {
            const cur = String(S.ui.fileTitle || '').trim();
            if (!cur || S.ui.fileTitleAuto) { S.ui.fileTitle = picked.name; S.ui.fileTitleAuto = true; }
        }
        render();
        return;
    }
});

function runSubmit(kind) {
    const ui = S.ui;
    const cls = currentClass();

    if (kind === 'login') {
        if (S.door === 'student') {
            if (!cleanEntryCode(ui.code)) { S.err = 'اكتب كودك الأول.'; render(); return; }
        } else if (Api.mode === 'firebase') {
            if (!String(ui.email || '').trim()) { S.err = 'اكتب الإيميل الأول.'; render(); return; }
            if (!String(ui.password || '')) { S.err = 'اكتب كلمة السر الأول.'; render(); return; }
        } else if (!String(ui.code || '').trim()) {
            S.err = 'اكتب الكود الأول.'; render(); return;
        }
        guard(async () => {
            S.busy = true; render();
            let profile;
            if (Api.mode === 'firebase' && S.door === 'student') {
                const entry = cleanEntryCode(ui.code);
                if (entry.length < 6) throw new Error('اكتب الكود اللي خدته من المدرس.');
                profile = await Api.signInStudentCode(entry);
            } else if (Api.mode === 'firebase') {
                profile = await Api.signIn(S.door, ui.email, ui.password);
            } else if (S.door === 'student') {
                const entry = cleanEntryCode(ui.code);
                if (entry.length < 6) throw new Error('اكتب الكود اللي خدته من المدرس.');
                try { profile = await Api.signInStudentCode(entry); }
                catch (e) { profile = await Api.signIn(S.door, ui.code); }
            } else {
                profile = await Api.signIn(S.door, ui.code);
            }
            if (profile.role === 'student' && profile.classId && profile.studentId) {
                const stopped = await Api.isBanned(profile.classId, profile.studentId);
                if (stopped) {
                    try { await Api.signOut(); } catch (e) { /* already out */ }
                    throw new Error('حسابك موقوف من المدرس. كلّمه لو تحب ترجع.');
                }
                await Api.assertFreshCode(profile);
            }
            S.user = { uid: profile.uid, role: profile.role, name: profile.name || '', studentId: profile.studentId || '', classId: profile.classId || '', perms: profile.perms || {} };
            if (profile.classId) S.classId = profile.classId;
            S.busy = false;
            if (profile.role === 'student') { S.route = '/me'; location.hash = '#/me'; }
            else { S.route = '/'; location.hash = '#/'; }
            await refresh();
        });
        return;
    }

    if (kind === 'addClass') {
        const inDept = !!ui.clsDept;
        const name = String(ui.clsName || '').trim();
        if (inDept && !name) { S.err = 'اكتب اسم المجموعة.'; render(); return; }
        guard(async () => {
            const sec = {
                subject: String(ui.clsSubject || '').trim() || TEACHER.subject,
                stage: String(ui.clsStage || '').trim() || 'ثانوي',
                year: yearList().indexOf(String(ui.clsYear || '')) >= 0 ? String(ui.clsYear) : yearList()[0],
                type: typeList().indexOf(String(ui.clsType || '')) >= 0 ? String(ui.clsType) : typeList()[0]
            };
            if (String(ui.clsExam || '').trim()) sec.examPlace = String(ui.clsExam).trim();
            if (String(ui.clsWa || '').trim()) sec.waGroup = fixUrl(ui.clsWa);
            if (String(ui.clsPay || '').trim()) sec.payUrl = fixUrl(ui.clsPay);
            if (String(ui.clsTeacherPhone || '').trim()) sec.teacherPhone = String(ui.clsTeacherPhone).trim();
            if (inDept) {
                const parts = String(ui.clsDept || '').split('|');
                if (parts[0]) sec.year = parts[0];
                if (parts[1]) sec.type = parts[1];
            }
            if (!inDept) {
                /* قسم لوحده: بيتسجل فاضي من غير مجموعات، والمجموعات بتتضاف بعدين من كارت القسم */
                const emptyCode = randomCode();
                const rec = Object.assign({ id: Api.mode === 'firebase' ? emptyCode : uid('c'), placeholder: true, name: '', code: emptyCode, roster: {} }, sec);
                await Api.addClass(rec);
            } else {
                const days = (Array.isArray(ui.clsDays) ? ui.clsDays : []).slice().sort((a, b) => a - b);
                const ph = S.classes.find((c) => isPh(c) && deptKeyOf(c) === (sec.year + '|' + sec.type));
                let firstId = '';
                if (ph) {
                    /* القسم كان فاضي: أول مجموعة بتاخد مكانه بدل ما يتعمل قسم تاني */
                    await Api.updateClass(ph.id, Object.assign({ placeholder: false, name: name, days: days, time: String(ui.clsTime || '') }, sec));
                    firstId = ph.id;
                } else {
                    const code = randomCode();
                    const rec = Object.assign({ id: Api.mode === 'firebase' ? code : uid('c'), name: name, code: code, roster: {} }, sec);
                    if (days.length) rec.days = days;
                    if (ui.clsTime) rec.time = String(ui.clsTime);
                    await Api.addClass(rec);
                    firstId = rec.id;
                }
                const moreGroups = (Array.isArray(ui.clsExtra) ? ui.clsExtra : []).filter((g) => String((g && g.name) || '').trim());
                for (const g of moreGroups) {
                    const gd = (Array.isArray(g.days) ? g.days : []).slice().sort((a, b) => a - b);
                    const code2 = randomCode();
                    const r2 = Object.assign({ id: Api.mode === 'firebase' ? code2 : uid('c'), name: String(g.name).trim(), code: code2, roster: {} }, sec);
                    if (gd.length) r2.days = gd;
                    if (String(g.time || '').trim()) r2.time = String(g.time);
                    await Api.addClass(r2);
                }
                S.classId = firstId;
            }
            ui.clsName = ''; ui.clsSubject = ''; ui.clsStage = ''; ui.clsDays = []; ui.clsTime = '';
            ui.clsAlt = ''; ui.clsExam = ''; ui.clsWa = ''; ui.clsPay = ''; ui.clsTeacherPhone = '';
            ui.clsExtra = [];
            ui.clsDept = ''; ui.clsDeptLabel = '';
            await refresh();
        });
        return;
    }

    if (kind === 'createParent') {
        const roster = cls ? rosterOf(cls.id) : [];
        const st = roster.find((x) => x.id === ui.reportStudent) || roster[0];
        const email = String(ui.pEmail || '').trim();
        const pass = String(ui.pPass || '');
        if (!cls || !st) { S.err = 'اختار طالب الأول.'; render(); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { S.err = 'اكتب إيميل صحيح لولي الأمر.'; render(); return; }
        const archOld = (cls.parentArchive || {})[emailKey(email)] || null;
        if (!(archOld && archOld.uid) && pass.length < 6) { S.err = 'كلمة السر ٦ حروف على الأقل.'; render(); return; }
        guard(async () => {
            const old = (cls.parentArchive || {})[emailKey(email)] || null;
            let uid = '';
            let restored = false;
            if (old && old.uid) {
                uid = old.uid;
                await Api.restoreParentAccount(uid, email, cls.id, st.id, 'ولي أمر ' + st.name);
                restored = true;
            } else {
                try {
                    uid = await Api.createParentAccount(email, pass, 'ولي أمر ' + st.name, cls.id, st.id);
                } catch (e) {
                    if (e && e.code === 'auth/email-already-in-use') throw new Error('الإيميل ده معمول بيه حساب قبل كده من مجموعة تانية. جرّب إيميل تاني.');
                    if (e && e.code === 'auth/invalid-email') throw new Error('الإيميل مش صحيح.');
                    if (e && e.code === 'auth/weak-password') throw new Error('كلمة السر ضعيفة، ٦ حروف على الأقل.');
                    throw e;
                }
            }
            const parents = Object.assign({}, cls.parents || {});
            parents[st.id] = { email: email, uid: uid, at: todayIso() };
            const arch = Object.assign({}, cls.parentArchive || {});
            delete arch[emailKey(email)];
            await Api.updateClass(cls.id, { parents: parents, parentArchive: arch });
            ui.pEmail = ''; ui.pPass = '';
            ui.acctMsg = restored
                ? 'الحساب ده كان معمول قبل كده، رجّعناه لولي الأمر وبعتناله لينك يغيّر كلمة السر على إيميله.'
                : 'الحساب اتعمل. ادّي ولي الأمر الإيميل وكلمة السر، يدخل من باب «ولي الأمر».';
            ui.acctErr = false;
            await refresh();
        });
        return;
    }
    if (kind === 'searchAtt') {
        render();
        return;
    }
    if (kind === 'sendParentMsg') {
        const roster = cls ? rosterOf(cls.id) : [];
        const st = roster.find((x) => x.id === ui.reportStudent) || roster[0];
        const text = String(ui.pMsg || '').trim();
        if (!cls || !st) { S.err = 'اختار طالب الأول.'; render(); return; }
        if (!text) { S.err = 'اكتب الرسالة الأول.'; render(); return; }
        guard(async () => {
            await Api.addParentMsg(cls.id, st.id, text);
            ui.pMsg = '';
            ui.acctMsg = 'الرسالة اتحفظت، وولي الأمر بيشوفها أول ما يفتح حسابه.';
            ui.acctErr = false;
            await refresh();
        });
        return;
    }
    if (kind === 'searchStudents') {
        S.route = '/students'; location.hash = '#/students'; render();
        return;
    }
    if (kind === 'addReply') {
        const postId = String(ui.replyTo || '');
        const text = String(ui.replyText || '').trim();
        if (!postId) return;
        if (!text) { S.err = 'اكتب الرد الأول.'; render(); return; }
        const who = { uid: S.user.uid, role: S.user.role, name: S.user.role === 'teacher' ? TEACHER.name : (S.user.name || '') };
        guard(async () => {
            await Api.addReply(postId, text, who);
            ui.replyText = '';
            const list = await Api.listReplies(postId);
            S.replies = S.replies || {};
            S.replies[postId] = list || [];
            render();
        });
        return;
    }
    if (kind === 'addPost') {
        const text = String(ui.postText || '').trim();
        if (!text) { S.err = 'اكتب حاجة الأول.'; render(); return; }
        const who = { uid: S.user.uid, role: S.user.role, name: S.user.role === 'teacher' ? TEACHER.name : (S.user.name || '') };
        guard(async () => {
            await Api.addPost(text, who);
            ui.postText = '';
            await refreshPosts();
            render();
        });
        return;
    }
    if (kind === 'addAssistant') {
        const aname = String(ui.aName || '').trim();
        const amail = String(ui.aEmail || '').trim();
        const apass = String(ui.aPass || '');
        if (!amail || amail.indexOf('@') < 0) { ui.aMsg = 'اكتب إيميل صح.'; ui.aErr = true; render(); return; }
        if (apass.length < 6) { ui.aMsg = 'كلمة السر ٦ حروف على الأقل.'; ui.aErr = true; render(); return; }
        const aperms = Object.assign({}, ui.aPerms || {});
        ui.aMsg = ''; ui.aErr = false;
        guard(async () => {
            try {
                await Api.createAssistant(amail, apass, aperms, aname);
                ui.aName = ''; ui.aEmail = ''; ui.aPass = ''; ui.aPerms = {};
                ui.aMsg = 'اتضاف ' + (aname || amail) + '. يدخل من باب «مساعد» بنفس الإيميل وكلمة السر.';
                ui.aErr = false;
                await refreshAssistants();
            } catch (e) {
                ui.aMsg = (e && e.code === 'auth/email-already-in-use') ? 'الإيميل ده مستعمل.' : friendlyError(e);
                ui.aErr = true;
            }
            render();
        });
        return;
    }
    if (kind === 'saveClass') {
        const id = ui.editClassId;
        if (!id) return;
        if (!S.classes.some((c) => c.id === id)) { ui.editClassId = ''; S.err = 'المجموعة دي مش موجودة.'; render(); return; }
        const name = String(ui.clsName || '').trim();
        if (!name) { S.err = 'اكتب اسم المجموعة.'; render(); return; }
        guard(async () => {
            const days = (Array.isArray(ui.clsDays) ? ui.clsDays : []).slice().sort((a, b) => a - b);
            await Api.updateClass(id, {
                name: name,
                year: yearList().indexOf(String(ui.clsYear || '')) >= 0 ? String(ui.clsYear) : yearList()[0],
                type: typeList().indexOf(String(ui.clsType || '')) >= 0 ? String(ui.clsType) : typeList()[0],
                days: days,
                time: String(ui.clsTime || ''),
                subject: String(ui.clsSubject || '').trim() || TEACHER.subject,
                stage: String(ui.clsStage || '').trim() || 'ثانوي',
                examPlace: String(ui.clsExam || '').trim(),
                waGroup: String(ui.clsWa || '').trim() ? fixUrl(ui.clsWa) : '',
                payUrl: String(ui.clsPay || '').trim() ? fixUrl(ui.clsPay) : '',
                teacherPhone: String(ui.clsTeacherPhone || '').trim()
            });
            ui.editClassId = ''; ui.clsName = ''; ui.clsDays = []; ui.clsTime = ''; ui.clsSubject = ''; ui.clsStage = '';
            ui.clsAlt = ''; ui.clsExam = ''; ui.clsWa = ''; ui.clsPay = ''; ui.clsTeacherPhone = '';
            ui.date = '';
            await refresh();
        });
        return;
    }
    if (kind === 'saveStudent') {
        const id = ui.editStudentId;
        const stRow = S.students.find((x) => x.id === id);
        const own = studentClass(stRow) || cls;
        if (!id || !own) return;
        const name = String(ui.stuName || '').trim();
        if (!name) { S.err = 'اكتب اسم الطالب.'; render(); return; }
        guard(async () => {
            await Api.updateStudent(own.id, id, { name: name, phone: String(ui.stuPhone || '').trim(), sphone: String(ui.stuSPhone || '').trim(), type: String(ui.stuType || ''), paid: ui.stuPaid === true });
            ui.editStudentId = ''; ui.stuName = ''; ui.stuPhone = ''; ui.stuSPhone = ''; ui.stuType = '';
            await refresh();
        });
        return;
    }
    if (kind === 'addStudent') {
        const name = String(ui.stuName || '').trim();
        if (!cls) return;
        if (!name) { S.err = 'اكتب اسم الطالب.'; render(); return; }
        guard(async () => {
            const rec = { name, phone: String(ui.stuPhone || '').trim(), sphone: String(ui.stuSPhone || '').trim(), type: String(ui.stuType || ''), note: '', skills: {}, attendance: {}, grades: {} };
            rec.id = Api.mode === 'firebase' ? uid('s') : uid('s');
            await Api.addStudent(cls.id, rec);
            ui.stuName = ''; ui.stuPhone = ''; ui.stuSPhone = ''; ui.stuType = ''; ui.addStudentOpen = false;
            await refresh();
        });
        return;
    }

    if (kind === 'addType') {
        const t = String(ui.newType || '').trim();
        if (!t) { S.err = 'اكتب اسم النوع.'; render(); return; }
        const list = typeList().slice();
        if (list.indexOf(t) >= 0) { S.err = 'النوع ده موجود في القايمة.'; render(); return; }
        guard(async () => {
            list.push(t);
            await Api.saveTypes(list);
            S.types = list;
            ui.newType = '';
            ui.clsType = t;
            await refreshTypes();
        });
        return;
    }
    if (kind === 'addYear') {
        const y = String(ui.newYear || '').trim();
        if (!y) { S.err = 'اكتب اسم السنة.'; render(); return; }
        const list = yearList().slice();
        if (list.indexOf(y) >= 0) { S.err = 'السنة دي موجودة في القايمة.'; render(); return; }
        guard(async () => {
            list.push(y);
            await Api.saveYears(list);
            S.years = list;
            ui.newYear = '';
            ui.clsYear = y;
            await refreshYears();
        });
        return;
    }
    if (kind === 'saveTpl') {
        const text = String(ui.msgText || '').trim();
        if (!cls) return;
        if (!text) { S.err = 'اكتب الرسالة الأول، وبعدين احفظها جاهزة.'; render(); return; }
        guard(async () => {
            const list = tplList(cls).slice();
            list.push({ id: 't' + Date.now(), text: text });
            await Api.updateClass(cls.id, { templates: list });
            ui.tplUse = ''; ui.tplVals = {};
            await refresh();
        });
        return;
    }
    if (kind === 'saveMsg') {
        const text = String(ui.msgText || '').trim();
        const day = String(ui.msgDate || todayIso()).slice(0, 10);
        if (!cls) return;
        if (!text) { S.err = 'اكتب الرسالة الأول.'; render(); return; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) { S.err = 'اختار اليوم الأول.'; render(); return; }
        guard(async () => {
            const msgs = Object.assign({}, cls.msgs || {});
            msgs[day] = text;
            await Api.updateClass(cls.id, { msgs: msgs });
            ui.msgText = ''; ui.msgDate = day;
            await refresh();
        });
        return;
    }
    if (kind === 'addAssessment') {
        const dupTitle = String(ui.title || '').trim();
        if (dupTitle && cls && classTitles(cls.id).some((t) => String(t.title || '').trim() === dupTitle)) {
            S.err = 'فيه تقييم بالاسم ده. غيّر الاسم أو امسح القديم الأول.';
            render();
            return;
        }
        const title = String(ui.newTitle || '').trim();
        const max = Number(ui.newMax);
        if (!cls || !title || !max || max <= 0) { S.err = 'اكتب اسم التقييم والدرجة النهائية.'; render(); return; }
        guard(async () => {
            await Api.addAssessment(cls.id, title, max, rosterOf(cls.id));
            ui.title = title; ui.newTitle = '';
            await refresh();
            await syncBoard(cls.id);
        });
        return;
    }

    if (kind === 'uploadFile') {
        const file = ui.file;
        const title = String(ui.fileTitle || '').trim() || (file ? file.name.replace(/\.pdf$/i, '') : '');
        if (!cls) return;
        if (!file) { ui.fileMsg = 'اختار ملف الأول.'; ui.fileErr = true; render(); return; }
        if (file.type && file.type !== 'application/pdf') { ui.fileMsg = 'الملف لازم يكون PDF.'; ui.fileErr = true; render(); return; }
        guard(async () => {
            S.busy = true; render();
            const up = await Api.uploadFile(file, cls.id);
            await Api.addMaterial(cls.id, { id: uid('m'), title, url: up.url, storagePath: up.path, kind: ui.fileKind || KINDS[0], depts: effDepts(ui, cls) });
            S.busy = false;
            ui.fileTitle = ''; ui.file = null; ui.fileMsg = 'الملف اترفع.'; ui.fileErr = false;
            await refresh();
        });
        return;
    }

    if (kind === 'uploadCloud') {
        const file = ui.file;
        const title = String(ui.fileTitle || '').trim() || (file ? file.name.replace(/\.[a-z0-9]+$/i, '') : '');
        if (!cls) return;
        if (!cloudinaryOn()) { ui.fileMsg = 'الرفع مش مضبوط. استخدم «أضف اللينك».'; ui.fileErr = true; render(); return; }
        const bad = cloudFileProblem(file);
        if (bad) { ui.fileMsg = bad; ui.fileErr = true; render(); return; }
        guard(async () => {
            S.busy = true; ui.upPct = 0; ui.fileMsg = ''; ui.fileErr = false; render();
            try {
                const up = await cloudinaryUpload(file, (pct) => { ui.upPct = pct; setUploadPct(pct); });
                await Api.addMaterial(cls.id, { id: uid('m'), title: title, url: up.url, publicId: up.publicId, kind: ui.fileKind || KINDS[0], depts: effDepts(ui, cls) });
                ui.fileTitle = ''; ui.file = null; ui.fileDepts = null; ui.fileMsg = 'الملف اترفع.'; ui.fileErr = false;
            } catch (e) {
                const code = e && e.code;
                if (code === 'cancelled') {
                    ui.fileMsg = 'اتلغى الرفع، والملف ما اتحفظش. تقدر ترفعه تاني وقت ما تحب.';
                    ui.fileErr = false;
                } else if (code === 'timeout') {
                    ui.fileMsg = 'الرفع خد وقت طويل ووقف. جرّب تاني، ولو الملف كبير ارفعه على Drive والصق اللينك.';
                    ui.fileErr = true;
                } else if (code === 'network-request-failed') {
                    ui.fileMsg = 'النت قطع والرفع ما كمّلش. جرّب تاني لما النت يرجع.';
                    ui.fileErr = true;
                } else {
                    ui.fileMsg = 'الرفع ما نجحش. جرّب تاني، ولو الملف كبير ارفعه على Drive والصق اللينك.';
                    ui.fileErr = true;
                }
            } finally { S.busy = false; ui.upPct = 0; }
            await refresh();
        });
        return;
    }

    if (kind === 'addLink') {
        const title = String(ui.linkTitle || '').trim();
        const url = String(ui.linkUrl || '').trim();
        if (!cls) return;
        if (!title || !url) { S.err = 'اكتب الاسم واللينك.'; render(); return; }
        if (!/^https?:\/\//i.test(url)) { S.err = 'اللينك مش صح. افتح الملف في المتصفح وانسخ اللينك كامل من فوق، والصقه هنا.'; render(); return; }
        guard(async () => {
            await Api.addMaterial(cls.id, { id: uid('m'), title, url, storagePath: '', kind: ui.fileKind || KINDS[0], depts: effDepts(ui, cls) });
            ui.linkTitle = ''; ui.linkUrl = ''; ui.fileDepts = null;
            await refresh();
        });
        return;
    }
}

document.addEventListener('submit', (ev) => {
    const form = ev.target.closest('[data-submit]');
    if (!form) return;
    ev.preventDefault();
    runSubmit(form.getAttribute('data-submit'));
});

document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter') return;
    /* Enter جوه خانة نص طويل بينزّل سطر جديد، مش بيبعت الفورم */
    if (ev.target && ev.target.tagName === 'TEXTAREA') return;
    const form = ev.target.closest ? ev.target.closest('[data-submit]') : null;
    if (!form) return;
    ev.preventDefault();
    runSubmit(form.getAttribute('data-submit'));
});

window.addEventListener('hashchange', () => { setRoute(); render(); });

/* =============================== 22. BOOT ============================= */
function injectStyles() {
    if (document.getElementById('f-extra-css')) return;
    const el = document.createElement('style');
    el.id = 'f-extra-css';
    el.textContent = [
        ':root{--f-bg:#F6F7F8;--f-card:#FFFFFF;--f-line:#E3E6EA;--f-ink:#1B1F23;--f-ink2:#4E5763;--f-ink3:#667085;--f-blue:#0F766E;--f-blue-dark:#0B5D56;--f-blue-soft:#E6F2F1;--f-green:#1E7A46;--f-green-soft:#E7F4EC;--f-red:#B3261E;--f-red-soft:#FBE9E7;--f-amber:#9A5B00;--f-amber-soft:#FDF1DC}',
        '.f-brand{display:inline-flex;align-items:center;gap:9px;line-height:1;min-width:0}',
        '.f-brand-name{font-size:19px;font-weight:800;letter-spacing:-.02em;color:var(--f-ink)}',
        '.f-brand-sep{flex:0 0 auto;width:1px;height:17px;background:linear-gradient(180deg,rgba(26,25,23,0),rgba(26,25,23,.34),rgba(26,25,23,0))}',
        '.f-brand-owner{font-size:12.5px;font-weight:600;color:var(--f-ink2);letter-spacing:.01em;white-space:nowrap}',
        '.f-gate-rule{display:block;width:52px;height:2px;margin:13px auto 13px;border-radius:2px;background:linear-gradient(90deg,rgba(15,107,99,0),var(--f-blue),rgba(15,107,99,0))}',
        '.f-skill-fill{background:var(--f-blue)!important}',
        '.f-bar-fill{background:var(--f-blue)!important}',
        '.f-gate-owner{margin:0;font-size:17.5px;font-weight:700;color:var(--f-ink);letter-spacing:.01em}',
        '.f-gate-sub{margin:5px 0 0;font-size:12.5px;font-weight:500;color:var(--f-ink3);letter-spacing:.04em}',
        '@media(max-width:420px){.f-brand-name{font-size:17px}.f-brand-owner{font-size:11.5px}.f-brand{gap:7px}.f-gate-title{font-size:31px}}',
        '.f-chips-bar{margin:0 0 10px;flex-wrap:wrap;gap:6px}',
                '.f-tree{margin:0 0 8px}',
        '.f-tree-bar{display:flex;gap:8px;flex-wrap:wrap;padding:1px 0 2px}',
        '.f-tree-bar::-webkit-scrollbar{display:none}',
        '.f-tree-dept{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;background:var(--f-card);border:1px solid var(--f-line);border-radius:999px;padding:6px 12px;font:inherit;cursor:pointer;color:var(--f-ink)}',
        '.f-tree-dept.is-on{border-color:var(--f-blue);background:var(--f-blue-soft)}',
        '.f-tree-k{font-size:11px;font-weight:700;color:var(--f-ink3)}',
        '.f-tree-dept-name{font-size:13.5px;font-weight:800;color:var(--f-ink)}',
        '.f-tree-dept-n{font-size:11px;font-weight:700;color:var(--f-ink3);background:var(--f-bg);border-radius:20px;padding:1px 7px}',
        '.f-tree-caret{font-size:10px;color:var(--f-ink3);line-height:1}',
                '.f-tree-panel{margin-top:6px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
        '.f-tree-grp{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;max-width:100%;background:var(--f-card);border:1px solid var(--f-line);border-radius:999px;padding:6px 12px;font:inherit;cursor:pointer;text-align:start;color:var(--f-ink)}',
        '.f-tree-grp.is-on{border-color:var(--f-blue);background:var(--f-blue-soft)}',
        '.f-tree-name{font-size:13.5px;font-weight:700;color:var(--f-ink);white-space:nowrap}',
        '.f-tree-days{font-size:11.5px;font-weight:600;color:var(--f-ink3);white-space:nowrap}',
        '.f-tree-n{flex:0 0 auto;font-size:11px;font-weight:700;color:var(--f-ink3);background:var(--f-bg);border-radius:20px;padding:1px 7px}',
        '.f-tree-add{display:inline-flex;align-items:center;justify-content:center;border:1px dashed var(--f-line);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;color:var(--f-blue);text-decoration:none}',
        '.f-form-row.has-open > .f-field{flex:1 0 100%;min-width:100%}',
        '.f-pick-row{display:flex;align-items:stretch;gap:8px;flex-wrap:wrap}',
        '.f-pick-row .f-input{flex:1 1 0;min-width:0}',
        '.f-pick-row .f-btn{flex:0 0 auto;white-space:nowrap}',
        '.f-pick-manage{margin-top:8px;background:var(--f-bg);border:1px solid var(--f-line);border-radius:12px;padding:8px 10px}',
        '.f-pick-manage .f-chips{margin:0 0 8px}',
        '.f-pick-manage .f-hint{margin-top:6px;display:block}',
        '.f-chip-n{display:inline-block;margin-inline-start:6px;min-width:17px;padding:0 5px;border-radius:9px;background:rgba(37,99,235,.14);font-size:11px;line-height:17px;text-align:center}',
        '.f-chip-add{text-decoration:none;border-style:dashed;color:#0f6b63;flex:0 0 auto}',
        '@media(max-width:760px){.f-tabs{flex-wrap:wrap;overflow:visible}.f-tab{padding:0 9px;font-size:12.5px}}',
        '.f-log-row{display:flex;flex:1 1 100%;flex-direction:column;align-items:flex-start;gap:3px;width:100%;padding:0;border:0;background:none;font:inherit;color:inherit;text-align:start;cursor:pointer}',
        '.f-log-row .f-att-name{flex:0 0 auto;font-weight:700;font-size:15px}',
        '.f-log-row .f-row-sub{color:var(--f-ink2);font-size:12.5px;font-weight:500}',
        '.f-log-row:hover .f-att-name{color:var(--f-blue)}',
        '.f-log-cta{flex-direction:column;align-items:stretch;gap:6px;margin:10px 0 0}',
        '.f-row-state{display:block;font-size:11.5px;font-weight:700;margin-top:2px}',
        '.f-row-state.is-p{color:var(--f-green)}',
        '.f-row-state.is-a{color:var(--f-red)}',
        '.f-row-state.is-l{color:var(--f-amber)}',
        '.f-row-note{display:block;margin:3px 0 0;padding:0;border:0;background:none;font:inherit;font-size:11.5px;color:var(--f-ink3);text-align:start;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}',
        '.f-row-note.is-set{color:var(--f-blue);margin-top:4px}',
        '.f-row-note-tag{font-weight:800;opacity:.75}',
        '.f-row-state+.f-row-note{margin-top:4px}',
        '.f-row-note.is-edit{white-space:normal;cursor:default}',
        '.f-home-name.is-editing{max-width:100%;flex:1 1 100%}',
        '.f-note-input{min-height:34px;font-size:12.5px;padding:6px 8px}',
        '.f-note-actions{display:flex;gap:6px;margin-top:4px}',
        '.f-note-actions .f-btn{min-height:30px;padding:4px 10px;font-size:12px}',
        '.f-att-day{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;flex-wrap:nowrap}',
        /* على الكمبيوتر: عرض مقفول في النص بدل ما الصفحة تتمدد */
        '@media screen and (min-width:900px){.f-app{max-width:820px;margin-inline:auto}}',
        '.f-log-day{display:flex;flex-direction:column;gap:2px;min-width:0}',
        '.f-log-day .f-att-name{flex:0 0 auto;font-weight:700;font-size:15px;line-height:1.4}',
        '.f-log-day .f-row-sub{color:var(--f-ink2);font-size:12.5px;font-weight:500}',
        '.f-att-day .f-btn{flex:0 0 auto;white-space:nowrap}',
        '.f-log-cta .f-btn{width:100%;justify-content:center}',
        '.f-add-btn{display:block;width:100%;margin:0 0 12px;padding:14px;border:0;border-radius:12px;background:#0f6b63;color:#fff;font:inherit;font-size:17px;font-weight:700;cursor:pointer}',
        '.f-add-btn:hover{background:#0a4f49}',
        '.f-stu-actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}',
        '.f-codebox{direction:ltr;text-align:center;font-family:ui-monospace,Consolas,monospace;font-size:30px;font-weight:700;letter-spacing:6px;padding:18px 10px;border:2px dashed #0f6b63;border-radius:14px;background:#eaf4f2;color:#0a4f49;margin:0 0 12px;user-select:all}', 
        '.f-codecard{border-color:#0f6b63}',
        '.f-banned{color:#a8281f}',
        '.f-post{background:#fff;border:1px solid #E3E6EA;border-radius:12px;padding:12px;margin:0 0 10px}',
        '.f-post-head{display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap}',
        '.f-post-name{font-weight:700}',
        '.f-post-time{color:#7A828E;font-size:12px;margin-inline-start:auto}',
        '.f-post-text{margin:0;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}',
        '.f-post-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}',
        '.f-last{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
        '.f-errbar{background:#FBE9E7;border:1px solid #e7bdb6;color:#7f1d15;border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:14px;font-weight:600}',
        '.f-home-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 12px}',
        '.f-home-head strong{display:block;font-size:17px;font-weight:800}',
        '.f-home-head span{display:block;font-size:12.5px;color:var(--f-ink3)}',
        '.f-home-head{position:relative;padding-inline-start:13px}',
        '.f-home-head::before{content:"";position:absolute;inset-block:1px;inset-inline-start:0;width:4px;border-radius:4px;background:var(--acc,var(--f-blue))}',
        '.f-home-head .f-home-count-chip{display:inline-flex;align-items:center;font-size:12px;font-weight:700;color:var(--acc-ink,var(--f-blue-dark));background:var(--acc-soft,var(--f-blue-soft));border-radius:999px;padding:3px 10px;white-space:nowrap;border:1px solid var(--acc-soft,var(--f-blue-soft))}',
        '.f-home-list{display:block}',
        '.f-home-row{display:flex;align-items:center;justify-content:flex-start;gap:8px 10px;flex-wrap:wrap;padding:12px 10px;margin:0 -10px;border-bottom:1px solid var(--f-line)}',
        '.f-home-row:last-child{border-bottom:0}',
        '.f-home-row:nth-child(even){background:transparent;border-radius:10px}',
        '.f-home-name{min-width:120px;flex:0 1 auto;max-width:52%}',
        '.f-home-last{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:var(--f-amber-soft);border:1px solid #f2dcaa;color:var(--f-amber);border-radius:12px;padding:8px 12px;margin:0 0 10px;font-size:12.5px;font-weight:600}',
        '.f-home-last .f-btn{min-height:32px;padding:6px 10px;font-size:12.5px}',
        '.f-home-name .f-row-name{display:block;overflow-wrap:anywhere}',
        '.f-home-acts{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:0 0 auto}',
        '.f-home-acts .f-btn{min-height:38px;padding:8px 12px;font-size:13.5px}',
        '.f-home-counts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0 0}',
        '.f-home-count{background:var(--f-card);border:1px solid var(--f-line);border-radius:14px;padding:12px;text-align:center}',
        '.f-home-count strong{display:block;font-size:22px;font-weight:800}',
        '.f-home-count span{display:block;font-size:12px;color:var(--f-ink3);margin-top:2px}',
        '.f-home-count.is-tap{font-family:inherit;width:100%;cursor:pointer;transition:border-color .15s,box-shadow .15s}',
        '.f-home-count.is-tap:hover{border-color:var(--f-blue)}',
        '.f-home-count.is-open{border-color:var(--f-blue);box-shadow:0 0 0 3px var(--f-blue-soft)}',
        '.f-home-count-more{display:block;font-style:normal;font-size:11px;font-weight:700;color:var(--f-blue);margin-top:5px}',
        '.f-home-open{background:var(--f-card);border:1px solid var(--f-blue);border-radius:14px;padding:12px 14px;margin:10px 0 0}',
        '.f-home-open-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 6px}',
        '.f-home-open-head strong{font-size:14.5px;font-weight:800}',
        '.f-home-names{list-style:none;margin:0;padding:0}',
        '.f-home-names li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--f-line);font-size:14.5px;font-weight:600}',
        '.f-home-names li:last-child{border-bottom:0}',
        '@media(max-width:760px){.f-home-row{flex-direction:column;align-items:stretch;gap:8px}.f-home-name{flex:1 1 auto;max-width:100%}.f-home-acts{flex-wrap:wrap;gap:5px}.f-home-acts .f-btn{padding:7px 10px;font-size:12.5px;min-height:34px;flex:0 0 auto}.f-home-acts .f-seg{margin-inline-start:0;flex:0 0 auto}.f-home-acts .f-seg-btn{padding:0 8px;font-size:12px;min-height:34px}}',
        '@media(max-width:430px){.f-home-count{padding:10px}.f-home-count strong{font-size:20px}.f-home-count span{font-size:11px}.f-home-count-more{font-size:10px}}',
        '.f-progress{height:10px;border-radius:999px;background:#ece4d6;overflow:hidden;margin:6px 0 4px}',
        '.f-progress span{display:block;height:100%;background:var(--f-blue);border-radius:999px;transition:width .2s ease}',
        '.f-last strong{font-size:22px;letter-spacing:.01em}',
        '.f-replies{margin-top:10px;padding-top:10px;border-top:1px dashed #E3E6EA}',
        '.f-reply{background:#faf6ee;border:1px solid #e6ddcd;border-radius:10px;padding:8px 10px;margin:0 0 8px}',
        '.f-reply-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px}',
        '.f-reply-name{font-weight:600;font-size:13.5px}',
        '.f-reply-when{color:#7A828E;font-size:11.5px;margin-inline-start:auto}',
        '.f-reply-text{margin:0;line-height:1.7;overflow-wrap:anywhere;word-break:break-word}',
        '.f-parent{max-width:720px;margin:0 auto;padding:18px 14px 30px}',
        '.f-parent-head{background:#fff;border:1px solid #E3E6EA;border-radius:16px;padding:20px;margin:0 0 14px}',
        '.f-parent-kicker{color:#0f6b63;font-size:13px;font-weight:700}',
        '.f-parent-name{margin:6px 0 4px;font-size:26px}',
        '.f-parent-sub{margin:0;color:#5B6470;font-size:14px}',
        '.f-parent-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:0 0 14px}',
        '.f-parent-grid>div{background:#fff;border:1px solid #E3E6EA;border-radius:14px;padding:12px;text-align:center}',
        '.f-parent-grid span{display:block;color:#6b7280;font-size:12px;margin-bottom:4px}',
        '.f-parent-grid strong{font-size:20px}',
        '.f-parent-note{background:#fdf6e3;border:1px solid #f0e0b8;border-radius:14px;padding:14px;margin:14px 0}',
        '.f-parent-note span{color:#8a6d3b;font-size:13px;font-weight:700}',
        '.f-parent-note p{margin:6px 0 0;line-height:1.7}',
        '.f-parent-skills{background:#fff;border:1px solid #E3E6EA;border-radius:14px;padding:14px;margin:0 0 14px}',
        '.f-parent-subhead{display:block;font-weight:700;margin-bottom:8px}',
        '.f-parent-foot{color:#7A828E;font-size:12px;text-align:center;margin-top:18px}',
        '.f-parent-rank{color:#5B6470;font-size:13px;text-align:center;margin:-2px 0 14px}',
        '.f-linkbox{margin-top:10px}',
        '.f-doors{grid-template-columns:repeat(2,1fr)}',
        '.f-search{display:flex;gap:8px;align-items:center;flex-wrap:nowrap;margin:0 0 12px}',
        '.f-search .f-input{flex:1 1 auto;height:46px;min-height:46px;padding:10px 12px}',
        '.f-search .f-btn{flex:0 0 auto;height:46px}',
        '.f-hello-teacher{margin-bottom:12px}',
        '@media(max-width:520px){.f-parent-grid{grid-template-columns:repeat(2,1fr)}.f-parent-grid>div:last-child:nth-child(odd){grid-column:1/-1}}',
        '@media(max-width:640px){.f-doors{grid-template-columns:1fr}}',
        '.f-print-head,.f-print-only,.f-print-foot{display:none}',
        '.f-nudge{border-color:#0f6b63}',
        '.f-nudge-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 10px}',
        '.f-nudge-n{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#E6F2F1;color:#0a4f49;font-weight:700;font-size:13px;flex:0 0 auto}',
        '.f-nudge-n.is-done{background:#E7F4EC;color:#16683f}',
        '.f-nudge-row{align-items:center;gap:10px;flex-wrap:wrap}',
        '.f-dash-actions{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}',
        '@media(max-width:640px){',
        'html,body{max-width:100%;overflow-x:hidden}',
        '.f-main{padding:12px 10px 22px}',
        '.f-top{padding:10px 12px;flex-wrap:wrap;gap:6px;padding-top:calc(10px + env(safe-area-inset-top))}',
        '.f-main{padding-bottom:calc(10px + env(safe-area-inset-bottom))}',
        '.f-foot{padding-bottom:calc(8px + env(safe-area-inset-bottom))}',
        '.f-gate{padding-top:calc(18px + env(safe-area-inset-top))}',
        '.f-top-name{font-size:15px}',
        '.f-top-label{font-size:12px}',
        '.f-tabs{display:flex;flex-wrap:wrap;overflow:visible;gap:3px 4px;padding:4px 2px 8px}',
        '.f-tab{min-height:31px;padding:0 7px;font-size:11.5px;border-radius:9px}',
        '.f-tabs::-webkit-scrollbar{display:none}',
        '.f-tab{white-space:nowrap;min-height:40px;display:inline-flex;align-items:center;padding:0 12px}',
        '.f-chips,.f-chips-bar{flex-wrap:wrap;overflow:visible;padding-bottom:2px}',
        '.f-chips::-webkit-scrollbar,.f-chips-bar::-webkit-scrollbar{display:none}',
        '.f-chip{white-space:nowrap;min-height:40px}',
        '.f-chip-x{border:0;background:none;color:inherit;font:inherit;font-size:16px;line-height:1;padding:0 2px;margin-inline-start:5px;cursor:pointer}',
        '.f-btn{min-height:44px;padding:12px 14px}',
        '.f-input,.f-textarea{font-size:16px}',
        '.f-textarea{min-height:96px}',
        '.f-stats{grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:8px}',
        '.f-btn.f-btn-danger-quiet{color:#B42318;border-color:#E7C4BF;background:#fff}',
        '.f-skill-track.is-empty{opacity:.35}',
        '.f-skill-pct.is-none{font-size:11.5px;color:var(--f-ink3)}',
        '.f-row-del{display:inline-flex;margin-inline-start:auto;padding-inline-start:8px;border-inline-start:1px solid var(--f-line)}',
        '.f-home-sep{display:inline-flex;margin-inline-start:4px;padding-inline-start:6px;border-inline-start:1px solid var(--f-line)}',
        '.f-app .f-home-elsewhere{display:block;margin:18px 0 0;padding:12px 0 0;border-top:1px solid var(--f-line);font-size:13px;color:var(--f-ink3);line-height:1.9}',
        '.f-home-elsewhere .f-linkbtn{font-size:13px;font-weight:700}',
        '@media(max-width:560px){.f-home-row{padding:6px 8px}.f-home-acts{gap:4px}.f-home-acts .f-seg-btn{padding:4px 7px;font-size:11.5px}.f-home-name{min-width:0}}',
        '.f-stat{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-width:0}',
        '.f-stat-label,.f-stat-note{white-space:normal}',
        '.f-share{flex-wrap:wrap}',
        '.f-share .f-btn,.f-share .f-link{flex:1 1 auto;justify-content:center}',
        '.f-stu-actions .f-btn{min-height:38px;padding:8px 10px;font-size:13px}',
        '.f-sheet-grid{grid-template-columns:repeat(2,1fr)}',
        '.f-row{flex-wrap:wrap}',
        '.f-row-main{min-width:0;flex:1 1 60%}',
        '.f-stu-actions{width:100%;justify-content:flex-start}',
        '.f-stu-actions .f-btn{flex:0 1 auto}',
        '.f-codebox{font-size:26px;letter-spacing:4px;padding:14px 8px}',
        '.f-search .f-input,.f-search .f-btn{height:48px}',
        '.f-table{display:block;border:0;background:none}',
        '.f-table thead{display:none}',
        '.f-table tbody{display:block}',
        '.f-table tr{display:block;border:1px solid #E3E6EA;border-radius:12px;padding:6px 10px;margin:0 0 8px;background:#fff}',
        '.f-table td{display:flex;justify-content:space-between;align-items:center;gap:8px;border:0;padding:5px 0;font-size:15px;text-align:start}',
        '.f-table td:before{color:#7A828E;font-size:12px;font-weight:400}',
        '.f-table td:nth-child(1):before{content:"التقييم"}',
        '.f-table td:nth-child(2):before{content:"الدرجة"}',
        '.f-table td:nth-child(3):before{content:"النسبة"}',
        '.f-table td[colspan]:before{content:""}',
        '.f-sheet-head{flex-wrap:wrap;gap:8px}',
        '.f-hello{flex-wrap:wrap}',
        '.f-parent{padding:12px 8px 24px}',
        '.f-parent-name{font-size:22px}',
        '}',
        '@media print{',
        'html,body{background:#fff!important}',
        '.f-top,.f-tabs,.f-tree,.f-chips-bar,.f-sectionbar,.f-share,.f-form,.f-search,.f-add-btn,.f-logout,.f-foot,.f-nudge,.f-btn,.f-link,.f-stu-actions,.f-dash-actions{display:none!important}',
        '.f-app{background:#fff!important;padding:0!important}',
        '.f-main{max-width:none!important;margin:0!important;padding:0!important}',
        '.f-print-head{display:block!important;margin:0 0 6mm;border-bottom:2px solid #1B1F23;padding-bottom:3mm}',
        '.f-print-head h1{margin:0;font-size:20pt}',
        '.f-print-head p{margin:2mm 0 0;color:#5B6470;font-size:11pt}',
        '.f-print-only{display:block!important;margin:0 0 6mm}',
        '.f-hello,.f-stats,.f-field,.f-hint,.f-chips,.f-linkbox,.f-textarea,.f-print-hide,.f-nudge{display:none!important}',
        '.f-print-foot{display:block!important;position:fixed;bottom:0;left:0;right:0;border-top:1px solid #a79c88;padding-top:1.5mm;font-size:9pt;color:#5B6470;text-align:center}',
        '.f-sheet-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6mm!important}',
        '.f-print-note{margin:4mm 0 0!important;padding:3mm!important;border:1px solid #ddd3c2!important;border-radius:3mm!important;font-size:11pt}',
        '.f-card{box-shadow:none!important;border:1px solid #ddd3c2!important;break-inside:avoid;page-break-inside:avoid;margin:0 0 5mm!important}',
        '.f-table{font-size:11pt}',
        '.f-table th,.f-table td{padding:6px 8px}',
        '.f-parent{max-width:none!important;padding:0!important}',
        '.f-parent-head,.f-parent-skills{border:1px solid #ddd3c2!important}',
        '@page{size:A4;margin:14mm}',
        '}',
        /* ===== لمسة الشكل: ألوان دافية، تبويبات أوفر، أزرار أنضف ===== */
        '.f-tabs{gap:4px 5px;padding:0 0 8px}',
        '.f-tab{min-height:36px;padding:0 10px;font-size:12.5px;border-radius:9px}',
        '.f-tab[aria-current="page"]{background:#FFFFFF;box-shadow:0 1px 2px rgba(26,25,23,.10)}',
        '@media(max-width:760px){.f-tab{min-height:33px;padding:0 7px;font-size:11.8px}}',
        '.f-add-btn{display:inline-flex;align-items:center;justify-content:center;width:auto;margin:0 0 12px;padding:0 18px;min-height:42px;border:0;border-radius:11px;background:var(--f-blue);color:#fff;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer}',
        '.f-add-btn:hover{background:var(--f-blue-dark)}',
        '.f-stu-actions .f-btn-sm{min-height:32px;padding:4px 10px;font-size:12px}',
        '.f-card{box-shadow:0 1px 3px rgba(26,25,23,.06),0 8px 22px -16px rgba(26,25,23,.20)}',
        '.f-row{border-bottom-color:#efe8da}',
        '.f-btn-quiet{background:#F1F3F5;border-color:var(--f-line);color:var(--f-ink)}',
        '.f-btn-open,.f-app a.f-btn-open{background:#E6F2F1;border-color:#9CC9C4;color:#0B5D56;font-weight:700}',
        '.f-btn-open:hover:not(:disabled),.f-app a.f-btn-open:hover{background:#D6EAE7;border-color:#7FB8B2}',
        '.f-studentcard .f-codecard{margin:0 0 12px;background:#FBFAF7;border:1px solid var(--f-line);box-shadow:none}',
        '.f-studentcard .f-form-top{margin:0 0 12px;background:#FBFAF7;border:1px solid var(--f-line)}',
        '.f-seg-btn{border-color:#e6ddcc;background:#FFFFFF}',
        '.f-input,.f-field input,.f-field select{background:#FFFFFF}',
        '.f-app p.f-empty{font-size:13.5px;color:var(--f-ink3);background:#F6F7F8;border:1px dashed var(--f-line);border-radius:12px;padding:14px 16px;text-align:center;line-height:1.65;overflow-wrap:anywhere;max-height:none}',
        '.f-stu-actions{justify-content:flex-end}',
        '.f-note-toggle{border:0;background:none;padding:0;margin:3px 0 0;font:inherit;font-size:11.5px;font-weight:600;color:var(--f-blue);cursor:pointer;text-decoration:underline;text-underline-offset:3px}',
        '.f-note-toggle.is-empty{color:var(--f-ink3);text-decoration:none;font-weight:500}',
        '.f-note-open{display:block;margin:5px 0 0;background:var(--f-amber-soft);border:1px solid #f2dcaa;border-radius:10px;padding:7px 9px}',
        '.f-note-text{display:block;font-size:12px;color:var(--f-ink);line-height:1.5;white-space:normal}',
        '.f-note-actions{display:flex;gap:6px;margin-top:5px}',
        '.f-note-actions .f-btn{min-height:28px;padding:2px 10px;font-size:11.5px}',
        '.f-hw{display:inline-flex;gap:5px;align-items:center}',
        '.f-typebar{margin:0 0 10px}',
        '.f-errbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
        '.f-errbar-btn{flex:0 0 auto;font:inherit;font-size:12.5px;font-weight:700;color:var(--f-red);background:#fff;border:1px solid #f6c9c9;border-radius:9px;padding:6px 12px;cursor:pointer}',
        '.f-row-danger{display:block;margin:4px 0 0;text-align:left}',
        '.f-row-name{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.f-att-name{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.f-chip-two bdi{display:block;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.f-guardian{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px;padding:8px 12px;border-radius:11px;background:#fff;border:1px solid var(--f-line)}',
        '.f-guardian-lbl{font-size:12.5px;color:var(--f-ink2)}',
        '.f-guardian-in{flex:1 1 140px;min-height:40px}',
        '.f-chip-two{display:inline-flex;flex-direction:column;align-items:center;gap:1px;line-height:1.25}',
        '.f-chip-two small{font-size:10.5px;color:var(--f-ink3);direction:ltr}',
        '.f-file-confirm{display:block;margin:4px 0;font-size:12px;color:var(--f-red)}',
        '.f-att-filter{margin:0 0 8px;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:2px 2px 6px}',
        '.f-att-filter{gap:4px}',
        '.f-att-filter .f-chip{flex:0 0 auto;min-height:36px;font-size:11.5px;padding:0 9px}',
        '.f-prev-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 8px}',
        '.f-prev-row .f-hint{margin:0;flex:1 1 180px}',
        '.f-report-line{margin:0 0 10px;padding:8px 12px;border-radius:11px;background:#fff;border:1px solid var(--f-line);font-size:12.5px;color:var(--f-ink2)}',
        '.f-wa-text{min-height:200px;font-size:13px;line-height:1.7}',
        '.f-backup{margin:12px 0 0}',
        '.f-backup-btn{width:100%;text-align:center;font-weight:700;color:var(--f-blue);border-color:var(--f-blue)}',
        '.f-tab-more{background:none;border:0;font:inherit;cursor:pointer}',
        '.f-tab-more.is-on{color:var(--f-blue);font-weight:700}',
        '.f-sheet-back{position:fixed;inset:0;background:rgba(27,31,35,.35);border:0;padding:0;z-index:60;cursor:pointer}',
        '.f-sheet-panel{position:fixed;inset-inline:0;bottom:0;z-index:61;background:#fff;border-radius:16px 16px 0 0;padding:14px 14px 20px;box-shadow:0 -8px 30px rgba(27,31,35,.18);max-height:70vh;overflow:auto}',
        '.f-sheet-top{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}',
        '.f-more-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
        '.f-more-item{display:block;padding:12px 14px;border-radius:12px;border:1px solid var(--f-line);background:#fff;color:var(--f-ink);text-decoration:none;font-size:14px}',
        '.f-more-item.is-on{border-color:var(--f-blue);color:var(--f-blue);font-weight:700}',
        '.f-toggle{display:flex;gap:6px;margin:0 0 12px;background:#EEF1F4;border-radius:12px;padding:4px}',
        '.f-toggle-btn{flex:1 1 0;font:inherit;font-size:13px;font-weight:600;padding:9px 10px;border:0;border-radius:9px;background:transparent;color:var(--f-ink2);cursor:pointer}',
        '.f-toggle-btn.is-on{background:#fff;color:var(--f-blue);font-weight:800;box-shadow:0 1px 3px rgba(27,31,35,.12)}',
        '.f-linkbtn{background:none;border:0;padding:0;font:inherit;color:var(--f-ink);text-align:right;cursor:pointer;text-decoration:underline;text-decoration-color:#DDE2E8}',
        '.f-studentcard{max-width:720px;margin:0 auto}',
        '.f-studentcard .f-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:0 0 6px}',
        '.f-studentcard .f-stats{grid-template-columns:repeat(2,minmax(0,1fr))}',
        '.f-studentcard .f-stu-actions{justify-content:flex-start;flex-wrap:wrap}',
        '.f-note-line{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
        '.f-note-line .f-p{margin:0;flex:1 1 220px}',
        '@media(min-width:760px){.f-studentcard .f-stats{grid-template-columns:repeat(4,minmax(0,1fr))}.f-note-line{flex-wrap:nowrap}.f-note-line .f-btn{flex:0 0 auto}}',
        '.f-card-title{display:block;font-size:17px;color:var(--f-ink)}',
        '.f-card-sub{display:block;font-size:12px;color:var(--f-ink3);margin-top:3px}',
        '.f-sum{margin:0 0 12px;font-size:13px;color:var(--f-ink2);background:var(--f-blue-soft);border:1px solid #cfe3e0;border-radius:11px;padding:9px 12px}',
        '.f-row-open{display:flex;flex-direction:column;align-items:flex-start;gap:2px;background:none;border:0;padding:0;font:inherit;text-align:right;cursor:pointer;min-width:0}',
        '.f-lesson{display:flex;align-items:center;gap:8px;margin:0 0 12px;padding:8px 10px;border:1px solid var(--f-line);border-radius:12px;background:#fff}',
        '.f-lesson-arrow{flex:0 0 auto;width:38px;height:38px;border-radius:10px;border:1px solid var(--f-line);background:#fff;font:inherit;font-size:18px;line-height:1;color:var(--f-ink2);cursor:pointer}',
        '.f-lesson-arrow:active{background:var(--f-blue-soft)}',
        '.f-lesson-mid{flex:1 1 auto;text-align:center;min-width:0}',
        '.f-lesson-mid strong{display:block;font-size:15px;color:var(--f-ink)}',
        '.f-lesson-mid span{display:block;font-size:12px;color:var(--f-ink3);margin-top:2px}',
        '.f-mark{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:13px;font-weight:700;min-height:46px;padding:0 16px;border-radius:12px;border:1px solid var(--f-line);background:#fff;color:var(--f-ink2);cursor:pointer;white-space:nowrap}',
        '.f-mark:active{transform:scale(.98)}',
        '.f-mark-chev{font-size:12px;opacity:.55}',
        '.f-att-hint{margin:0 0 8px}',
        '.f-seg-btn{min-height:44px}',
        '.f-chip{min-height:40px}',
        '.f-tab{min-height:44px;display:inline-flex;align-items:center}',
        '.f-lesson-arrow{width:auto;min-width:64px;height:44px;padding:0 10px;font-size:12.5px;font-weight:600}',
        '.f-mark.is-p{background:var(--f-green-soft);border-color:#bfe3cb;color:var(--f-green)}',
        '.f-mark.is-a{background:var(--f-red-soft);border-color:#f6c9c9;color:var(--f-red)}',
        '.f-mark.is-l{background:var(--f-amber-soft);border-color:#f2dcaa;color:var(--f-amber)}',
        '.f-mark.is-e{background:#EEF1F4;border-color:#DDE2E8;color:var(--f-ink2)}',
        '.f-att.is-new .f-mark{opacity:.6;border-style:dashed}',
        '.f-att-name{flex:1 1 auto;background:none;border:0;padding:0;font:inherit;font-size:14px;color:var(--f-ink);text-align:right;cursor:pointer}',
        '.f-att-cta{display:block;width:100%;margin:0 0 8px}',
        '.f-tally-e{color:var(--f-ink2)}',
        '.f-sheet-btns{margin:0 0 10px;justify-content:flex-start;flex-wrap:wrap}',
        '.f-sheet-badge{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}',
        '.f-sheet-badge-l{display:block;font-size:10.5px;font-weight:700;color:var(--f-ink3);line-height:1.3;white-space:nowrap}',
        '.f-sheet-badge strong{font-size:22px;line-height:1.15;font-weight:800}',
        /* تأكيد النسخ: شريحة صغيرة تظهر ثانيتين ومتزحلقش حاجة */
        '.f-toast{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(27,31,35,.94);color:#fff;border-radius:10px;padding:7px 14px;font:inherit;font-size:12.5px;font-weight:700;z-index:80;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.22)}',
        '.f-more{margin-top:10px}',
        '.f-day-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:10px 0 0}',
        '.f-day-date{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--f-ink3)}',
        '.f-day-date .f-input{width:auto;min-height:36px;padding:4px 8px;font-size:12.5px}',
        '.f-more summary{cursor:pointer;font-size:12.5px;color:var(--f-ink3);padding:8px 0}',
        '.f-dest{display:block;margin:0 0 10px;padding:9px 12px;border-radius:11px;background:var(--f-blue-soft);border:1px solid #cfe3e0;font-size:12.5px;color:var(--f-ink2)}',
        '.f-dest strong{color:var(--f-ink);font-weight:800}',
        '.f-up-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
        '.f-parent p,.f-parent .f-row-name,.f-parent .f-row-sub{overflow-wrap:anywhere}',
        '.f-parent .f-empty{margin:8px 0 0}',
        '.f-picked{display:block;margin:0 0 10px;padding:9px 12px;border-radius:11px;background:#fff;border:1px solid var(--f-line);font-size:12.5px;color:var(--f-ink2);overflow-wrap:anywhere}',
        '.f-picked strong{color:var(--f-ink);font-weight:700}',
        '.f-picked-bar{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 0 6px;background:var(--f-blue-soft);border-color:#cfe3e0}',
        '.f-up-pct{flex:0 0 auto;font-weight:800;color:var(--f-blue);font-variant-numeric:tabular-nums}',
        '.f-okbar{margin:0 0 10px;padding:9px 12px;border-radius:11px;background:var(--f-green-soft);border:1px solid #bfe3cb;color:var(--f-green);font-size:13px}',
        '.f-undo{position:sticky;top:6px;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px;padding:9px 12px;border-radius:12px;background:#1B1F23;color:#fff;font-size:13px;box-shadow:0 6px 18px rgba(27,31,35,.18)}',
        '.f-undo span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.f-undo-btn{flex:0 0 auto;font:inherit;font-size:13px;font-weight:700;color:#fff;background:transparent;border:1px solid rgba(255,255,255,.55);border-radius:9px;padding:5px 14px;cursor:pointer}',
        '.f-undo-btn:active{background:rgba(255,255,255,.16)}',
        '.f-hw-today{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;margin:0 0 8px;padding:9px 12px;border-radius:11px;background:#f4f5f7;border:1px solid var(--f-line)}',
        '.f-hw-today strong{font-size:14px;color:var(--f-ink)}',
        '.f-hw-today span{font-size:11.5px;color:var(--f-ink3)}',
        '.f-hw-today.is-y{background:var(--f-green-soft);border-color:#bfe3cb}',
        '.f-hw-today.is-y strong{color:var(--f-green)}',
        '.f-hw-today.is-n{background:var(--f-red-soft);border-color:#f6c9c9}',
        '.f-hw-today.is-n strong{color:var(--f-red)}',
        '.f-parent-rank.is-warn{color:var(--f-amber);font-weight:600}',
        '.f-seg-btn.is-y.is-on{background:var(--f-green-soft);border-color:#bfe3cb;color:var(--f-green);font-weight:700}',
        '.f-seg-btn.is-n.is-on{background:var(--f-red-soft);border-color:#f6c9c9;color:var(--f-red);font-weight:700}',
        '.f-seg-btn.is-note{color:var(--f-ink3)}',
        '.f-seg-btn.is-note.has-note{color:var(--f-blue);font-weight:600}',
        '.f-notecard{border-color:#e8d9b6;background:#fffdf4}',
        '.f-dept-fixed{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;background:var(--f-blue-soft);border:1px solid #cfe3e0;border-radius:12px;padding:9px 12px;margin:0 0 12px;font-size:12.5px;color:var(--f-ink2)}',
        '.f-dept-fixed b{color:var(--f-ink);font-weight:800}',
        '.f-dept-fixed-note{font-size:11.5px;color:var(--f-ink3)}',
        '.f-hw-btn{font:inherit;font-size:12px;font-weight:600;min-height:32px;padding:0 10px;border-radius:9px;border:1px solid var(--f-line);background:#FFFFFF;color:var(--f-ink2);cursor:pointer;white-space:nowrap}',
        '.f-hw-btn.is-y.is-on{background:var(--f-green-soft);border-color:#bfe3cb;color:var(--f-green);font-weight:700}',
        '.f-hw-btn.is-n.is-on{background:var(--f-red-soft);border-color:#f6c9c9;color:var(--f-red);font-weight:700}',
        /* صفوف الرئيسية: زجزاج نضيف على الموبايل، وفواصل واضحة على الكمبيوتر */
        '.f-home-acts{flex:0 0 auto;margin-inline-start:auto}',
        '.f-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
        '.f-actions .f-btn{flex:0 0 auto}',
        '.f-form-row > .f-btn,.f-form-row > .f-actions,.f-form-row > .f-field > .f-btn{flex:0 0 auto}',
        '@media(min-width:900px){.f-home-row:nth-child(even){background:none;border-radius:0}.f-home-row{padding:12px 2px;margin:0}.f-home-name{flex:1 1 240px;max-width:100%}.f-log-cta{flex-direction:row}.f-log-cta .f-btn{width:auto}.f-home-head{justify-content:flex-start}}',
        '@media screen and (min-width:1100px){.f-app{max-width:1080px}.f-main{max-width:1080px}.f-studentcard{max-width:1000px}.f-parent{max-width:1000px}.f-card{padding:20px 24px}}',
        /* الحالات الأربعة: الصف بيلف على سطر تاني بدل ما يخرج برة الشاشة */
        '.f-seg{flex-wrap:wrap;min-width:0}',
        '.f-att .f-seg{flex:0 1 auto;max-width:100%}',
        '.f-seg-btn.is-on.is-e{background:#E8EEF5;border-color:#c3d3e3;color:#2C4A66;font-weight:700}',
        '.f-pill.is-e{background:#E8EEF5;color:#2C4A66}',
        '.f-row-state.is-e{color:#5B6B7C}',
        '@media(max-width:760px){.f-att-filter{flex-wrap:wrap;overflow:visible}.f-home-acts{width:100%}.f-home-acts .f-seg{flex:1 1 100%;width:100%;max-width:100%;margin-inline-start:0}.f-home-acts .f-seg-btn{min-height:44px;padding:0 10px;font-size:12.5px;flex:0 0 auto}.f-att .f-seg{flex:1 1 100%;width:100%;max-width:100%;margin-inline-start:0}.f-att .f-seg-btn{min-height:44px;padding:0 10px;font-size:12.5px;flex:0 0 auto}}',
        /* عدادات اليوم: أربعة دايماً، حتى لو صفر، وكل واحد بيفتح قايمته */
        '.f-home-counts{grid-template-columns:repeat(5,1fr);gap:8px}',
        '.f-home-count{padding:10px 6px}',
        '.f-home-count strong{font-size:20px}',
        '.f-home-count span{font-size:11.5px}',
        '.f-home-count-more{font-size:10px}',
        '@media(max-width:560px){.f-home-counts{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.f-home-count{padding:9px 4px}.f-home-count strong{font-size:18px}.f-home-count span{font-size:11px}.f-home-count-more{font-size:9.5px}}',
        '.f-tally-btn{font:inherit;font-size:12px;font-weight:700;border:0;background:none;padding:3px 8px;border-radius:9px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;min-height:32px}',
        /* العدادات: الأربعة في سطر واحد نضيف على الموبايل، والمجموع فوقهم لوحده */
        '@media(max-width:560px){.f-tally{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;align-items:center}'
        + '.f-tally-m{grid-column:1/-1;margin:0 0 2px}'
        + '.f-tally .f-tally-btn{justify-content:center;padding:4px 2px;font-size:11px;gap:2px;min-height:30px;white-space:nowrap}'
        + '.f-tally .f-tally-btn bdi{font-size:11.5px}}',
        '@media(max-width:340px){.f-tally .f-tally-btn{font-size:10px;padding:4px 1px}}',
        '.f-tally-btn.is-on{background:#EEF1F4;box-shadow:inset 0 0 0 1px #dfe4ec}',
        /* الطالب اللي اتسجل النهاردة هو اللي بياخد اللون؛ اللي لسه متسجلش بيفضل أبيض */
        '.f-home-row.is-marked,.f-home-row.is-marked:nth-child(even){background:#F8F5FE;border-inline-start:4px solid #7A4FBF;border-radius:10px;padding-inline-start:8px}',
        '.f-home-row.is-marked .f-row-name{font-weight:800}',
        '.f-home-row.is-marked .f-row-name::before{content:\'\';display:inline-block;width:8px;height:8px;border-radius:50%;background:#7A4FBF;margin-inline-end:6px;vertical-align:middle}',
        '@media(min-width:900px){.f-home-row.is-marked,.f-home-row.is-marked:nth-child(even){background:#F8F5FE;border-radius:10px;padding-inline-start:10px}}',
        /* مؤشر النت: صغير وتحت، مش بيغطي حاجة ومش نافذة */
        '.f-net{display:none;position:fixed;top:calc(3px + env(safe-area-inset-top));left:calc(3px + env(safe-area-inset-left));right:auto;bottom:auto;align-items:center;gap:5px;background:rgba(27,31,35,.9);color:#fff;border-radius:7px;padding:1px 6px;font:inherit;font-size:10.5px;font-weight:700;line-height:1.45;box-shadow:0 1px 3px rgba(0,0,0,.16);z-index:60;pointer-events:none}',
        '.f-net.is-on{display:inline-flex}',
        '.f-net.is-ok{background:rgba(30,122,70,.92)}',
        '.f-net.is-sync{background:rgba(15,118,110,.92)}',
        '.f-net.is-new{background:rgba(11,93,86,.94)}',
        '.f-net span{white-space:nowrap}',
        '.f-net-btn{font:inherit;font-size:10.5px;font-weight:800;background:#fff;color:#1B1F23;border:0;border-radius:5px;padding:0 5px;min-height:15px;line-height:15px;cursor:pointer;pointer-events:auto}',
        '.f-exc-add{margin:10px 0 0;padding:10px 0 0;border-top:1px dashed #E3E6EA}',
        '.f-exc-add .f-chips{margin:0 0 8px}'
    ].join('');
    document.head.appendChild(el);
}

async function boot() {
    injectStyles();
    try { document.title = SITE.name + ' · ' + SITE.owner; } catch (e) { /* ignore */ }
    loadPrefs();
    setRoute();
    try {
        await Api.init();
    } catch (e) {
        S.err = friendlyError(e);
        S.booting = false;
        render();
        return;
    }
    S.booting = false;
    render();
    syncPill();
    if (!offlineNow()) qDrain();

    if (Api.mode === 'firebase') {
        Api.auth.onAuthStateChanged(async (u) => {
            if (!u || S.user) return;
            try {
                const profile = await Api.resolveProfile(u.uid);
                if (!profile) return;
                S.user = { uid: u.uid, role: profile.role, name: profile.name || '', studentId: profile.studentId || '', classId: profile.classId || '', perms: profile.perms || {} };
                if (profile.classId) S.classId = profile.classId;
                try { await Api.assertFreshCode(S.user); }
                catch (e) { S.user = null; S.err = friendlyError(e); render(); return; }
                await refresh();
                render();
            } catch (e) { /* stay on the gate */ }
        });
    }
}

boot();
