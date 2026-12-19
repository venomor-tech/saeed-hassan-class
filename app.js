/* فصلي — أ. سعيد حسن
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

/* Put your own Firebase Auth uid here (Authentication → Users → User UID).
   Any signed-in uid in this list is the teacher, without needing a document
   in Firestore. The users/{uid} role still works as a fallback. */
const TEACHER_UIDS = ["K3reTXbTawWKORSemZ2aQ1rGld2", "y1mkg6vNlfPL52q3zXei1C5pPDn1"];

/* ============================ 2. CONSTANTS ============================ */
const TEACHER = { name: 'أ. سعيد حسن', subject: 'لغة عربية', stage: 'المرحلة الثانوية' };
const SKILLS = [
    { key: 'nahw', label: 'النحو والإعراب', short: 'نحو' },
    { key: 'balagha', label: 'البلاغة', short: 'بلاغة' },
    { key: 'adab', label: 'الأدب والنصوص', short: 'أدب' },
    { key: 'tabeer', label: 'التعبير والإنشاء', short: 'تعبير' },
    { key: 'qiraa', label: 'القراءة والفهم', short: 'قراءة' }
];
const LEVELS = ['ضعيف', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز'];
const KINDS = ['مذكرة', 'امتحان', 'نص', 'واجب', 'فيديو'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MARK_LABEL = { p: 'حاضر', a: 'غائب', l: 'متأخر' };
const STUDENT_LOGIN_DOMAIN = 'fasly.app';
const DEMO_TEACHER_CODE = '2026';
const DEMO_STUDENT_CODE = '1234';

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
    let present = 0, absent = 0, late = 0, marked = 0;
    Object.keys(marks).forEach((d) => {
        const m = marks[d];
        if (!m) return;
        marked += 1;
        if (m === 'p') present += 1; else if (m === 'a') absent += 1; else late += 1;
    });
    const rate = marked === 0 ? 0 : Math.round(((present + late * 0.5) / marked) * 100);
    return { present, absent, late, marked, rate };
}

function dayRate(classId, date) {
    const roster = S.students.filter((s) => s.classId === classId);
    let marked = 0, present = 0;
    roster.forEach((s) => {
        const m = (s.attendance || {})[date];
        if (!m) return;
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
        if (String(code).trim() !== DEMO_STUDENT_CODE) throw new Error('الكود غلط. جرّب تاني.');
        return { uid: 'demo-student', role: 'student', classId: '' };
    },
    async signOut() { },
    async classByCode() { return null; },
    async roster(classId) {
        return this.store.students.filter((s) => s.classId === classId).map((s) => ({ id: s.id, name: s.name }));
    },
    async registerStudent() { throw new Error('تسجيل الطلبة بيشتغل بعد إعدادات Firebase.'); },
    async signInStudent() { throw new Error('تسجيل الطلبة بيشتغل بعد إعدادات Firebase.'); },

    async loadAll() {
        const s = this.store;
        return { classes: s.classes, students: s.students, materials: s.materials, boards: {} };
    },

    async addClass(rec) { this.store.classes.push(rec); this.persist(); },
    async updateClass(id, patch) {
        this.store.classes = this.store.classes.map((c) => (c.id === id ? Object.assign({}, c, patch) : c));
        this.persist();
    },
    async removeClass(id) {
        this.store.classes = this.store.classes.filter((c) => c.id !== id);
        this.store.students = this.store.students.filter((s) => s.classId !== id);
        this.store.materials = this.store.materials.filter((m) => m.classId !== id);
        this.persist();
    },
    async addStudent(classId, rec) { this.store.students.push(Object.assign({ classId }, rec)); this.persist(); },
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
        st.attendance = Object.assign({}, st.attendance, { [date]: mark });
        this.persist();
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
    async resetAll() { this.store = { classes: [], students: [], materials: [] }; this.persist(); }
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

    async init() {
        const v = '10.12.2';
        await loadScript('https://www.gstatic.com/firebasejs/' + v + '/firebase-app-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/' + v + '/firebase-auth-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/' + v + '/firebase-firestore-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/' + v + '/firebase-storage-compat.js');
        firebase.initializeApp(FIREBASE_CONFIG);
        this.auth = firebase.auth();
        this.db = firebase.firestore();
        this.storage = firebase.storage();
    },

    col(classId, sub) { return this.db.collection('classes').doc(classId).collection(sub); },

    async resolveProfile(uid) {
        if (TEACHER_UIDS.indexOf(uid) >= 0) return { uid: uid, role: 'teacher', classId: '' };
        const doc = await this.db.collection('users').doc(uid).get();
        if (!doc.exists) return null;
        const p = doc.data();
        return { uid: uid, role: p.role, classId: p.classId || '', studentId: p.studentId || '' };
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
            throw new Error('ده حساب طالب. ادخل من باب الطالب.');
        }
        if (door === 'student' && profile.role !== 'student') {
            await this.auth.signOut();
            throw new Error('ده حساب مدرس. ادخل من باب المدرس.');
        }
        return profile;
    },

    async signOut() { await this.auth.signOut(); },

    /* the class document is the one thing a student reads before registering */
    async classByCode(code) {
        const c = classCode(code);
        if (!c) return null;
        const doc = await this.db.collection('classes').doc(c).get();
        if (!doc.exists) return null;
        return Object.assign({ id: doc.id }, doc.data());
    },

    async roster(classId) {
        const doc = await this.db.collection('classes').doc(classId).get();
        if (!doc.exists) return [];
        const map = doc.data().roster || {};
        return Object.keys(map).map((k) => ({ id: k, name: map[k] })).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    },

    async signInStudent(classId, studentId, password) {
        const cred = await this.auth.signInWithEmailAndPassword(studentEmail(classId, studentId), password);
        return { uid: cred.user.uid, role: 'student', classId, studentId };
    },

    async registerStudent(classId, studentId, password) {
        const cred = await this.auth.createUserWithEmailAndPassword(studentEmail(classId, studentId), password);
        /* exactly these three fields, while still signed in as the new user */
        await this.db.collection('users').doc(cred.user.uid).set({ role: 'student', classId: classId, studentId: studentId });
        return { uid: cred.user.uid, role: 'student', classId, studentId };
    },

    /* a student account may only read its own rows, so it never queries a
       collection: it fetches its own documents by id */
    async loadForStudent() {
        const cid = S.user.classId;
        const sid = S.user.studentId;
        const cd = await this.db.collection('classes').doc(cid).get();
        const cls = Object.assign({ id: cd.id }, cd.data() || {});
        const [gr, at, sk, no, co, mt, bd] = await Promise.all([
            this.col(cid, 'grades').doc(sid).get(),
            this.col(cid, 'attendance').doc(sid).get(),
            this.col(cid, 'skills').doc(sid).get(),
            this.col(cid, 'notes').doc(sid).get(),
            this.col(cid, 'contact').doc(sid).get(),
            this.col(cid, 'materials').get(),
            this.col(cid, 'board').doc('current').get()
        ]);
        const name = (cls.roster || {})[sid] || 'طالب';
        const student = {
            id: sid, classId: cid, name: name,
            phone: co.exists ? (co.data().phone || '') : '',
            note: no.exists ? (no.data().text || '') : '',
            skills: sk.exists ? (sk.data().levels || {}) : {},
            attendance: at.exists ? (at.data().marks || {}) : {},
            grades: gr.exists ? (gr.data().items || {}) : {}
        };
        const materials = [];
        mt.forEach((d) => materials.push(Object.assign({ id: d.id, classId: cid }, d.data())));
        const boards = {};
        if (bd.exists) boards[cid] = bd.data().rows || [];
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
            const [gr, at, sk, no, co, mt, bd] = await Promise.all([
                this.col(cls.id, 'grades').get(),
                this.col(cls.id, 'attendance').get(),
                this.col(cls.id, 'skills').get(),
                this.col(cls.id, 'notes').get(),
                this.col(cls.id, 'contact').get(),
                this.col(cls.id, 'materials').get(),
                this.col(cls.id, 'board').doc('current').get()
            ]);
            const byId = {};
            const touch = (id) => { byId[id] = byId[id] || { id: id, classId: cls.id, name: '', phone: '', note: '', skills: {}, attendance: {}, grades: {} }; return byId[id]; };
            const roster = cls.roster || {};
            Object.keys(roster).forEach((sid) => { touch(sid).name = roster[sid]; });
            gr.forEach((d) => { touch(d.id).grades = d.data().items || {}; });
            at.forEach((d) => { touch(d.id).attendance = d.data().marks || {}; });
            sk.forEach((d) => { touch(d.id).skills = d.data().levels || {}; });
            no.forEach((d) => { touch(d.id).note = d.data().text || ''; });
            co.forEach((d) => { touch(d.id).phone = d.data().phone || ''; });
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
    async removeClass(id) {
        const subs = ['grades', 'attendance', 'skills', 'notes', 'contact', 'materials', 'board'];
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
        const doc = await ref.get();
        const roster = (doc.exists ? doc.data().roster : {}) || {};
        roster[rec.id] = rec.name;
        await ref.set({ roster: { [rec.id]: rec.name } }, { merge: true });
        if (rec.phone) await this.col(classId, 'contact').doc(rec.id).set({ phone: rec.phone });
        if (rec.note) await this.col(classId, 'notes').doc(rec.id).set({ text: rec.note });
    },
    async updateStudent(classId, id, patch) {
        if (patch.name) await this.db.collection('classes').doc(classId).set({ roster: { [id]: patch.name } }, { merge: true });
        if (typeof patch.phone === 'string') await this.col(classId, 'contact').doc(id).set({ phone: patch.phone }, { merge: true });
        if (typeof patch.note === 'string') await this.col(classId, 'notes').doc(id).set({ text: patch.note }, { merge: true });
    },
    async removeStudent(classId, id) {
        const doc = await this.db.collection('classes').doc(classId).get();
        const roster = (doc.exists ? doc.data().roster : {}) || {};
        delete roster[id];
        await this.db.collection('classes').doc(classId).set({ roster: roster }, { merge: false });
        for (const sub of ['grades', 'attendance', 'skills', 'notes', 'contact']) {
            try { await this.col(classId, sub).doc(id).delete(); } catch (e) { /* nothing there */ }
        }
    },
    async setMark(classId, studentId, date, mark) {
        await this.col(classId, 'attendance').doc(studentId).set({ marks: { [date]: mark } }, { merge: true });
    },
    async setScore(classId, studentId, grade) {
        await this.col(classId, 'grades').doc(studentId).set({ items: { [enc(grade.title)]: grade } }, { merge: true });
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
        const path = doc.exists ? doc.data().storagePath : '';
        if (path) { try { await this.storage.ref(path).delete(); } catch (e) { /* already gone */ } }
        await ref.delete();
    },
    async uploadFile(file, classId) {
        const path = 'materials/' + classId + '/' + Date.now() + '-' + file.name.replace(/[^\w.\-]+/g, '_');
        const ref = this.storage.ref(path);
        await ref.put(file, { contentType: file.type || 'application/pdf' });
        return { url: await ref.getDownloadURL(), path: path };
    },
    async writeBoard(classId, rows) {
        await this.col(classId, 'board').doc('current').set({ rows: rows, updatedAt: new Date().toISOString() });
    },
    async resetAll() {
        const snap = await this.db.collection('classes').get();
        for (const d of snap.docs) { await this.removeClass(d.id); }
    }
};

const Api = FIREBASE_CONFIG.apiKey ? FirebaseApi : DemoApi;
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
    try { localStorage.setItem(PREFS_KEY, JSON.stringify({ classId: S.classId, studentId: S.studentId })); } catch (e) { /* ignore */ }
}
function loadPrefs() {
    try { const p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); S.classId = p.classId || ''; S.studentId = p.studentId || ''; } catch (e) { /* ignore */ }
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

function currentClass() { return S.classes.find((c) => c.id === S.classId) || S.classes[0] || null; }
function rosterOf(classId) { return S.students.filter((s) => s.classId === classId); }

/* ============================== 8. HELPERS ============================= */
const card = (inner, cls) => '<div class="f-card' + (cls ? ' ' + cls : '') + '">' + inner + '</div>';
const sec = (title, hint) => '<div class="f-sec"><h2 class="f-sec-title">' + esc(title) + '</h2>' + (hint ? '<span class="f-sec-hint">' + esc(hint) + '</span>' : '') + '</div>';
const empty = (t) => '<p class="f-empty">' + esc(t) + '</p>';
const btn = (label, act, data, variant, small) =>
    '<button type="button" class="f-btn' + (variant ? ' f-btn-' + variant : '') + (small ? ' f-btn-sm' : '') + '" data-act="' + act + '"' +
    (data ? Object.keys(data).map((k) => ' data-' + k + '="' + esc(data[k]) + '"').join('') : '') + '>' + esc(label) + '</button>';

function stat(label, value, note, tone) {
    return '<div class="f-stat"><span class="f-stat-label">' + esc(label) + '</span>' +
        '<strong class="f-stat-value' + (tone ? ' is-' + tone : '') + '">' + esc(value) + '</strong>' +
        (note ? '<span class="f-stat-note">' + esc(note) + '</span>' : '') + '</div>';
}

function skillBars(items) {
    return '<ul class="f-skills">' + items.map((it) =>
        '<li class="f-skill"><span class="f-skill-name">' + esc(it.label) + '</span>' +
        '<span class="f-skill-track"><span class="f-skill-fill" style="width:' + it.pct + '%"></span></span>' +
        '<span class="f-skill-pct">' + it.pct + '٪</span></li>').join('') + '</ul>';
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
function sectionBar() {
    if (!S.classes.length) return '';
    const cur = currentClass();
    return '<div class="f-chips f-chips-bar" role="group" aria-label="اختيار القسم">' +
        S.classes.map((c) => '<button type="button" class="f-chip' + (cur && c.id === cur.id ? ' is-on' : '') +
            '" data-act="pickClass" data-id="' + esc(c.id) + '">' + esc(c.name) +
            '<span class="f-chip-n">' + rosterOf(c.id).length + '</span></button>').join('') +
        '<a class="f-chip f-chip-add" href="#/classes">+ قسم</a></div>';
}

function classChips() {
    if (!S.classes.length) return '';
    const cur = currentClass();
    return '<div class="f-chips" role="group" aria-label="اختيار القسم">' + S.classes.map((c) =>
        '<button type="button" class="f-chip' + (cur && c.id === cur.id ? ' is-on' : '') + '" data-act="pickClass" data-id="' + esc(c.id) + '">' + esc(c.name) + '</button>'
    ).join('') + '</div>';
}

function iconTeacher() {
    return '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8.5 12 4.5l9.5 4-9.5 4-9.5-4z"/><path d="M6.5 10.8V15c0 1.6 2.5 2.9 5.5 2.9s5.5-1.3 5.5-2.9v-4.2"/></svg>';
}
function iconStudent() {
    return '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-1.6-1.4-4-2-8-2v12.5c4 0 6.4.6 8 2 1.6-1.4 4-2 8-2V5c-4 0-6.4.6-8 2z"/><path d="M12 7v12.5"/></svg>';
}

/* ============================== 9. SHELL ============================== */
function shell() {
    if (S.booting) return '<div class="f-app"><div class="f-loading">لحظة…</div></div>';
    if (!S.user) return '<div class="f-app">' + gate() + '</div>';
    const isStudent = S.user.role === 'student';
    return '<div class="f-app">' + topbar(isStudent) + (isStudent ? '' : sectionBar()) + tabs(isStudent) +
        '<main class="f-main">' + view() + '</main>' + footer() + '</div>';
}

function topbar(isStudent) {
    const cls = currentClass();
    const st = S.students.find((s) => s.id === S.user.studentId);
    const g = cls ? groupLine(cls) : '';
    const line = isStudent ? (st ? st.name : (cls ? cls.name : 'صفحة الطالب')) : (cls ? cls.name + (g ? ' · ' + g : '') : 'لا يوجد قسم بعد');
    return '<div class="f-top">' +
        '<div class="f-top-ctx"><div class="f-top-brand"><strong class="f-top-name">' + esc(TEACHER.name) + '</strong>' +
        '<span class="f-tag">' + esc(TEACHER.subject) + '</span></div>' +
        '<span class="f-top-label">' + esc(line) + '</span></div>' +
        '<button type="button" class="f-logout" data-act="logout">خروج</button>' +
        '</div>';
}

const TEACHER_TABS = [
    ['/', 'الرئيسية'], ['/students', 'الطلاب'], ['/classes', 'الأقسام'], ['/attendance', 'الحضور'],
    ['/grades', 'الدرجات'], ['/skills', 'المهارات'], ['/files', 'الملفات'], ['/honor', 'الشرف']
];
const STUDENT_TABS = [['/me', 'صفحتي'], ['/files', 'الملفات']];

function tabs(isStudent) {
    const items = isStudent ? STUDENT_TABS : TEACHER_TABS;
    return '<nav class="f-tabs" aria-label="أقسام التطبيق">' + items.map(([to, label]) =>
        '<a class="f-tab" href="#' + to + '"' + (S.route === to ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>'
    ).join('') + '</nav>';
}

function footer() {
    const demo = Api.mode === 'demo';
    return '<footer class="f-foot">' +
        (demo ? '<span class="f-foot-warn">وضع تجريبي بدون Firebase: البيانات محفوظة في المتصفح ده بس، ومش بتوصل لباقي الأجهزة.</span>' : '') +
        (S.err ? '<span class="f-foot-warn">' + esc(S.err) + '</span>' : '') +
        '<span>' + (demo ? 'لما تحط إعدادات Firebase في أول app.js، البيانات بتبقى مشتركة بين كل الأجهزة.' : 'البيانات محفوظة على Firebase ومشتركة بين المدرس والطلبة.') + '</span>' +
        '</footer>';
}

/* =============================== 10. GATE ============================= */
function gate() {
    const fb = Api.mode === 'firebase';
    return '<div class="f-gate">' +
        '<div class="f-gate-head"><span class="f-gate-kicker">' + esc(TEACHER.stage) + '</span>' +
        '<h1 class="f-gate-title">فصلي</h1>' +
        '<p class="f-gate-sub">' + esc(TEACHER.name) + ' · ' + esc(TEACHER.subject) + '</p></div>' +
        '<div class="f-doors" role="group" aria-label="اختار الباب">' +
        door('teacher', 'مدرس', 'إدارة القسم والدرجات', iconTeacher()) +
        door('student', 'طالب', 'درجاتي وحضوري والملفات', iconStudent()) +
        '</div>' +
        (S.door ? gateForm(fb) : '<p class="f-gate-hint">اختار باب الأول.</p>') +
        '<p class="f-gate-foot">' + (fb
            ? 'كل باب له حساب وكلمة سر.'
            : 'وضع تجريبي: كود المدرس ' + DEMO_TEACHER_CODE + ' وكود الطالب ' + DEMO_STUDENT_CODE + '.') + '</p>' +
        '</div>';
}

function door(kind, title, note, icon) {
    return '<button type="button" class="f-door' + (S.door === kind ? ' is-on' : '') + '" data-act="door" data-kind="' + kind + '">' +
        '<span class="f-door-icon">' + icon + '</span>' +
        '<span class="f-door-title">' + esc(title) + '</span>' +
        '<span class="f-door-note">' + esc(note) + '</span></button>';
}

function gateForm(fb) {
    const label = S.door === 'teacher' ? 'كود المدرس' : 'كود الطالب';
    const classDoor = fb && S.door === 'student';
    const picking = classDoor && S.ui.stage === 'pick' && S.ui.pickClass;
    const inner = classDoor
        ? (picking
            ? '<div class="f-field"><span class="f-field-label">اختار اسمك من ' + esc(S.ui.pickClassName || 'القسم') + '</span>' +
              '<div class="f-chips" role="group" aria-label="اختار اسمك">' + (S.ui.roster || []).map((r) =>
                  '<button type="button" class="f-chip' + (S.ui.pickStudent === r.id ? ' is-on' : '') + '" data-act="pickStudent" data-id="' + esc(r.id) + '">' + esc(r.name) + (r.claimedBy ? ' ·' : '') + '</button>'
              ).join('') + '</div></div>' +
              '<label class="f-field"><span class="f-field-label">كلمة السر</span>' +
              '<input class="f-input" dir="ltr" type="password" data-model="password" value="' + esc(S.ui.password || '') + '" placeholder="٦ حروف على الأقل"></label>' +
              '<p class="f-hint">أول مرة بتعملها بنفسك، وبعد كده بتدخل بيها مع كود القسم.</p>'
            : '<label class="f-field"><span class="f-field-label">كود الفصل</span>' +
              '<input class="f-input f-input-code" dir="ltr" data-model="code" value="' + esc(S.ui.code || '') + '" placeholder="ABC123"></label>' +
              '<p class="f-hint">الكود ده بياخده المدرس. بعد كده بتختار اسمك وتعمل كلمة سر.</p>')
        : fb
        ? '<label class="f-field"><span class="f-field-label">الإيميل</span>' +
          '<input class="f-input" dir="ltr" type="email" autocomplete="username" data-model="email" value="' + esc(S.ui.email || '') + '" placeholder="name@example.com"></label>' +
          '<label class="f-field"><span class="f-field-label">كلمة السر</span>' +
          '<input class="f-input" dir="ltr" type="password" autocomplete="current-password" data-model="password" value="' + esc(S.ui.password || '') + '"></label>'
        : '<label class="f-field"><span class="f-field-label">' + label + '</span>' +
          '<input class="f-input f-input-code" dir="ltr" type="password" inputmode="numeric" data-model="code" value="' + esc(S.ui.code || '') + '" placeholder="••••"></label>';
    return '<form class="f-gate-form" data-submit="login">' + inner +
        '<button type="button" data-act="submit" class="f-btn f-btn-primary" ' + (S.busy ? 'disabled' : '') + '>' + (S.busy ? 'بيدخل…' : 'ادخل') + '</button>' +
        (S.err ? '<p class="f-gate-err">' + esc(S.err) + '</p>' : '') +
        '</form>';
}

/* ============================= 11. ROUTES ============================= */
function view() {
    const isStudent = S.user.role === 'student';
    const r = S.route;
    if (isStudent) return r === '/files' ? viewFiles() : viewStudent();
    if (r === '/students') return viewStudents();
    if (r === '/classes') return viewClasses();
    if (r === '/attendance') return viewAttendance();
    if (r === '/grades') return viewGrades();
    if (r === '/skills') return viewSkills();
    if (r === '/files') return viewFiles();
    if (r === '/honor') return viewHonor();
    if (r === '/report') return viewReport();
    return viewDashboard();
}

/* ============================ 12. DASHBOARD =========================== */
function viewDashboard() {
    const cls = currentClass();
    if (!cls) return card(empty('مافيش أقسام لسه. ابدأ من صفحة «الأقسام».') + '<a class="f-btn f-btn-primary f-btn-inline" href="#/classes">اذهب إلى الفصول</a>');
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

    return '<div class="f-stats">' +
        stat('الطلاب', String(roster.length), cls.subject) +
        stat('حضور آخر يوم', lastRate === null ? '—' : lastRate + '٪', lastDate ? shortDate(lastDate) : 'مافيش تسجيل', lastRate !== null && lastRate < 75 ? 'bad' : 'good') +
        stat('متوسط الدرجات', avg === null ? '—' : avg + '٪', 'كل التقييمات') +
        stat('أيام غياب', String(absences), dates.length ? 'خلال ' + dates.length + ' أيام' : '', absences > 10 ? 'warn' : '') +
        '</div>' +
        card(sec('مهارات القسم', weakest ? 'أضعف مهارة: ' + weakest.short : '') +
            (roster.length ? skillBars(skillAvgs) : empty('ضيف طلاب الأول.')) +
            '<a class="f-link" href="#/skills">عدّل مهارات الطلاب</a>') +
        card(sec('نسبة الحضور اليومية', chart.length ? 'آخر ' + chart.length + ' أيام دراسية' : '') +
            (chart.length ? dayBars(chart.map((d) => {
                const dd = fromIso(d);
                return { label: DAYS[dd.getDay()].replace('ال', ''), value: dayRate(cls.id, d), title: longDate(dd) };
            })) : empty('مافيش تسجيل حضور لسه.'))) +
        card(sec('أوائل القسم', roster.length ? roster.length + ' طالب' : '') +
            (ranks.length ? '<ul class="f-list">' + ranks.slice(0, 3).map((r, i) =>
                '<li class="f-row">' + medal(i + 1) + '<span class="f-row-name">' + esc(r.student.name) + '</span>' +
                '<span class="f-row-meta">' + (r.average === null ? '—' : r.average + '٪') + '</span>' +
                '<span class="f-score">' + r.score + '</span></li>').join('') + '</ul>' : empty('ضيف طلاب الأول.')) +
            '<a class="f-link" href="#/honor">الترتيب الكامل</a>') +
        '<div class="f-actions"><a class="f-btn f-btn-primary f-btn-inline" href="#/students">إضافة طالب</a>' +
        '<a class="f-btn f-btn-quiet f-btn-inline" href="#/attendance">سجّل حضور النهاردة</a>' +
        '<a class="f-btn f-btn-quiet f-btn-inline" href="#/grades">ادخل درجات</a></div>';
}

/* ============================= 13. CLASSES ============================ */
/* صفحة الأقسام: تضيف قسم، تمسح قسم، وتدخل على طلاب أي قسم */
function viewClasses() {
    const cls = currentClass();
    const ui = S.ui;

    const list = S.classes.length
        ? '<ul class="f-list f-list-gap">' + S.classes.map((c) => {
            const n = rosterOf(c.id).length;
            const g = groupLine(c);
            const actions = ui.confirmClass === c.id
                ? btn('أكيد، امسح', 'removeClass', { id: c.id }, 'danger', true) + btn('رجوع', 'cancelConfirm', null, 'quiet', true)
                : btn('تعديل', 'editClass', { id: c.id }, 'quiet', true) + btn('طلابه', 'openStudents', { id: c.id }, 'quiet', true) + btn('امسح', 'askRemoveClass', { id: c.id }, 'quiet', true);
            return '<li class="f-row f-row-class"><div class="f-row-main"><span class="f-row-name">' + esc(c.name) +
                (cls && c.id === cls.id ? '<span class="f-now">الحالي</span>' : '') + '</span>' +
                '<span class="f-row-sub">' + (g ? '<b>' + esc(g) + '</b> · ' : '') + esc(c.subject) + ' · ' + n + ' طالب · كود القسم <bdi dir="ltr">' + esc(c.code || '—') + '</bdi></span></div>' +
                '<span class="f-row-actions">' + actions + '</span></li>';
        }).join('') + '</ul>'
        : empty('مافيش أقسام. ضيف أول قسم من تحت.');

    return card(sec('أقسامك', S.classes.length ? S.classes.length + ' قسم · كل قسم فيه طلابه وحضوره ودرجاته وملفاته' : '') + list) +
        (ui.editClassId ? classForm(true) : classForm(false)) +
        card(sec('ابدأ من الأول') +
            '<p class="f-p">لو مش محتاج اللي في النظام، امسح كل حاجة وابدأ من الأول. اللي هتمسحه مابيرجعش.</p>' +
            (ui.confirmClear
                ? btn('أكيد، امسح كل حاجة', 'resetAll', null, 'danger') + ' ' + btn('رجوع', 'cancelConfirm', null, 'quiet')
                : btn('امسح كل البيانات', 'askReset', null, 'quiet')));
}

/* فورم القسم: بيستخدم للجديد وللتعديل — نفس الحقول */
function classForm(editing) {
    const ui = S.ui;
    const days = Array.isArray(ui.clsDays) ? ui.clsDays : [];
    const title = editing ? 'تعديل القسم' : 'ضيف قسم جديد';
    const hint = editing ? 'غيّر الاسم أو الأيام أو الميعاد، وانت حر تعدل وقت ما تحب.' : '';
    const dayButtons = DAYS.map((d, i) =>
        '<button type="button" class="f-chip' + (days.indexOf(i) >= 0 ? ' is-on' : '') + '" data-act="toggleDay" data-day="' + i + '">' + d + '</button>'
    ).join('');
    return card(sec(title, hint) +
        '<form class="f-form" data-submit="' + (editing ? 'saveClass' : 'addClass') + '">' +
        '<label class="f-field"><span class="f-field-label">اسم القسم</span>' +
        '<input class="f-input" data-model="clsName" value="' + esc(ui.clsName || '') + '" placeholder="مثال: مجموعة الخميس"></label>' +
        '<div class="f-field"><span class="f-field-label">أيام المجموعة</span>' +
        '<div class="f-chips" role="group" aria-label="أيام المجموعة">' + dayButtons + '</div>' +
        '<span class="f-hint">دوس على اليوم أو الأيام اللي المجموعة بتجتمع فيها. ينفع أكتر من يوم.</span></div>' +
        '<label class="f-field"><span class="f-field-label">ميعاد المجموعة</span>' +
        '<input class="f-input" type="time" dir="ltr" data-model="clsTime" value="' + esc(ui.clsTime || '') + '"></label>' +
        '<div class="f-form-row"><label class="f-field"><span class="f-field-label">المادة</span>' +
        '<input class="f-input" data-model="clsSubject" value="' + esc(ui.clsSubject || '') + '" placeholder="لغة عربية"></label>' +
        '<label class="f-field"><span class="f-field-label">المرحلة</span>' +
        '<input class="f-input" data-model="clsStage" value="' + esc(ui.clsStage || '') + '" placeholder="ثانوي"></label></div>' +
        '<div class="f-stu-actions">' +
        '<button type="button" data-act="submit" class="f-btn f-btn-primary">' + (editing ? 'حفظ التعديلات' : 'أضف القسم') + '</button>' +
        (editing ? btn('إلغاء', 'cancelEditClass', null, 'quiet') : '') + '</div></form>');
}

/* ============================ 13b. STUDENTS =========================== */
/* صفحة الطلاب: زرار «إضافة طالب»، القايمة، وتقرير كل طالب */
function viewStudents() {
    const cls = currentClass();
    if (!cls) return card(empty('مافيش أقسام لسه. ابدأ من صفحة «الأقسام».') +
        '<a class="f-btn f-btn-primary f-btn-inline" href="#/classes">اذهب إلى الأقسام</a>');
    const roster = rosterOf(cls.id);
    const ui = S.ui;
    const open = ui.addStudentOpen === true;
    const editing = ui.editStudentId ? roster.find((x) => x.id === ui.editStudentId) : null;

    const editForm = editing
        ? '<form class="f-form f-form-top" data-submit="saveStudent">' +
          '<p class="f-hint">تعديل بيانات ' + esc(editing.name) + '</p>' +
          '<label class="f-field"><span class="f-field-label">اسم الطالب</span>' +
          '<input class="f-input" data-model="stuName" value="' + esc(ui.stuName || '') + '"></label>' +
          '<label class="f-field"><span class="f-field-label">تليفون ولي الأمر</span>' +
          '<input class="f-input" dir="ltr" inputmode="tel" data-model="stuPhone" value="' + esc(ui.stuPhone || '') + '" placeholder="01012345678"></label>' +
          '<div class="f-stu-actions">' +
          '<button type="button" data-act="submit" class="f-btn f-btn-primary">حفظ التعديل</button>' +
          btn('إلغاء', 'cancelEditStudent', null, 'quiet') + '</div></form>'
        : '';

    const form = open
        ? '<form class="f-form f-form-top" data-submit="addStudent">' +
          '<label class="f-field"><span class="f-field-label">اسم الطالب</span>' +
          '<input class="f-input" data-model="stuName" value="' + esc(ui.stuName || '') + '" placeholder="اسم الطالب"></label>' +
          '<label class="f-field"><span class="f-field-label">تليفون ولي الأمر</span>' +
          '<input class="f-input" dir="ltr" inputmode="tel" data-model="stuPhone" value="' + esc(ui.stuPhone || '') + '" placeholder="01012345678"></label>' +
          '<p class="f-hint">مش محتاج تعمل حساب لكل طالب بإيدك. الطالب بيدخل بكود القسم، بيختار اسمه من القايمة، وبيعمل كلمة سر لنفسه أول مرة. انت بتضيف الاسم بس.</p>' +
          '<div class="f-stu-actions">' +
          '<button type="button" data-act="submit" class="f-btn f-btn-primary">حفظ الطالب</button>' +
          btn('إلغاء', 'toggleAddStudent', null, 'quiet') + '</div></form>'
        : '';

    const list = roster.length
        ? '<ul class="f-list">' + roster.map((st) => {
            const att = studentAttendance(st);
            const avg = studentAverage(st);
            const del = ui.confirmStudent === st.id
                ? btn('أكيد، امسح', 'removeStudent', { id: st.id }, 'danger', true) + btn('رجوع', 'cancelConfirm', null, 'quiet', true)
                : btn('امسح', 'askRemoveStudent', { id: st.id }, 'quiet', true);
            return '<li class="f-row"><span class="f-avatar">' + esc(st.name.charAt(0)) + '</span>' +
                '<div class="f-row-main"><span class="f-row-name">' + esc(st.name) + '</span>' +
                '<span class="f-row-sub">حضور ' + att.rate + '٪ · متوسط ' + (avg === null ? '—' : avg + '٪') + '</span></div>' +
                '<span class="f-stu-actions">' + btn('تقريره', 'openReport', { id: st.id }, 'quiet', true) +
                btn('تعديل', 'editStudent', { id: st.id }, 'quiet', true) + del + '</span></li>';
        }).join('') + '</ul>'
        : empty('مافيش طلاب في القسم ده. دوس «إضافة طالب» واكتب الاسم.');

    return card(sec('طلاب ' + cls.name, roster.length + ' طالب') +
        '<button type="button" class="f-add-btn" data-act="toggleAddStudent">' + (open ? 'إلغاء الإضافة' : 'إضافة طالب') + '</button>' +
        editForm + form + list +
        (ui.acctMsg ? '<p class="' + (ui.acctErr ? 'f-err' : 'f-ok') + '">' + esc(ui.acctMsg) + '</p>' : ''));
}

/* ============================ 14. ATTENDANCE ========================== */
function viewAttendance() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف قسم الأول من صفحة «الأقسام».'));
    const roster = rosterOf(cls.id);
    const date = S.ui.date || dateForClass(cls);
    const marks = {};
    roster.forEach((st) => { marks[st.id] = (st.attendance || {})[date]; });
    const marked = roster.filter((st) => marks[st.id]).length;
    const present = roster.filter((st) => marks[st.id] === 'p').length;
    const absent = roster.filter((st) => marks[st.id] === 'a').length;
    const late = roster.filter((st) => marks[st.id] === 'l').length;
    const dd = fromIso(date);

    return card(sec('تسجيل الحضور', longDate(dd)) +
        '<div class="f-form-row">' +
        '<label class="f-field"><span class="f-field-label">التاريخ</span>' +
        '<input class="f-input" type="date" dir="ltr" data-model="date" value="' + esc(date) + '"></label>' +
        '<div class="f-field"><span class="f-field-label">إجراء سريع</span>' +
        btn('الكل حاضر', 'allPresent', null, 'quiet') + '</div></div>' +
        (classDays(cls).length
            ? '<p class="f-hint">' + esc(cls.name) + (groupLine(cls) ? ' — ' + esc(groupLine(cls)) : '') + '. التاريخ متحدد على آخر يوم من أيام المجموعة، وغيّره لو بتسجل يوم تاني.</p>' +
              (classDays(cls).length > 1
                  ? '<div class="f-chips" role="group" aria-label="أيام المجموعة">' + classDays(cls).map((d) =>
                      '<button type="button" class="f-chip' + (dd.getDay() === d ? ' is-on' : '') + '" data-act="pickDay" data-day="' + d + '">' + DAYS[d] + ' ' + shortDate(dateForDay(d)) + '</button>'
                    ).join('') + '</div>'
                  : '')
            : (isWeekend(dd) ? '<p class="f-hint">اليوم ده في الويكند (جمعة أو سبت). لو عندك حصة، سجّل عادي.</p>' : '')) +
        '<p class="f-tally"><span>سجّلت <bdi>' + marked + '</bdi> من <bdi>' + roster.length + '</bdi></span>' +
        '<span class="f-tally-p">حاضر <bdi>' + present + '</bdi></span>' +
        '<span class="f-tally-a">غائب <bdi>' + absent + '</bdi></span>' +
        '<span class="f-tally-l">متأخر <bdi>' + late + '</bdi></span></p>' +
        (roster.length ? '<ul class="f-list">' + roster.map((st) => {
            const m = marks[st.id];
            const seg = ['p', 'a', 'l'].map((k) =>
                '<button type="button" class="f-seg-btn is-' + k + (m === k ? ' is-on' : '') + '" data-act="mark" data-id="' + esc(st.id) + '" data-mark="' + k + '" data-date="' + esc(date) + '">' + MARK_LABEL[k] + '</button>'
            ).join('');
            return '<li class="f-att"><span class="f-att-name">' + esc(st.name) + '</span><span class="f-seg">' + seg + '</span></li>';
        }).join('') + '</ul>' : empty('مافيش طلاب في القسم ده.')));
}

/* ============================== 15. GRADES ============================ */
function classTitles(classId) {
    const set = {};
    rosterOf(classId).forEach((st) => gradesOf(st).forEach((g) => { set[g.title] = (g.max || 0); }));
    return Object.keys(set).map((t) => ({ title: t, max: set[t] }));
}

function viewGrades() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف قسم الأول من صفحة «الأقسام».'));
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
        return '<li class="f-grade"><span class="f-grade-name">' + esc(st.name) + '</span>' +
            '<span class="f-grade-in"><input class="f-input f-input-num" dir="ltr" type="number" min="0" max="' + max + '"' +
            ' data-act="score" data-id="' + esc(st.id) + '" data-title="' + esc(picked) + '" data-max="' + max + '" value="' + (g ? g.score : '') + '">' +
            '<span class="f-grade-max">من ' + max + '</span></span></li>';
    }).join('') + '</ul>' + '<p class="f-tally"><span>متوسط التقييم ده <bdi>' + (avg === null ? '—' : avg + '٪') + '</bdi></span></p>' : '';

    return card(sec('الدرجات', picked ? 'من ' + max : '') + chips + rows) +
        card(sec('ضيف تقييم') + '<form class="f-form-row" data-submit="addAssessment">' +
            '<label class="f-field"><span class="f-field-label">اسم التقييم</span>' +
            '<input class="f-input" data-model="newTitle" value="' + esc(S.ui.newTitle || '') + '" placeholder="امتحان النحو"></label>' +
            '<label class="f-field"><span class="f-field-label">الدرجة النهائية</span>' +
            '<input class="f-input f-input-num" dir="ltr" type="number" min="1" data-model="newMax" value="' + esc(S.ui.newMax || '20') + '"></label>' +
            '<button type="button" data-act="submit" class="f-btn f-btn-primary">أضف التقييم لكل الطلاب</button></form>');
}

/* ============================== 16. SKILLS ============================ */
function viewSkills() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف قسم الأول من صفحة «الأقسام».'));
    const roster = rosterOf(cls.id);
    const student = roster.find((s) => s.id === S.ui.skillStudent) || roster[0];
    const avgs = classSkillAverages(cls.id);

    const picker = student ? '<div class="f-chips" role="group" aria-label="اختيار الطالب">' + roster.map((st) =>
        '<button type="button" class="f-chip' + (st.id === student.id ? ' is-on' : '') + '" data-act="pickSkillStudent" data-id="' + esc(st.id) + '">' + esc(st.name) + '</button>'
    ).join('') + '</div>' : '';

    const rows = student ? '<ul class="f-list">' + SKILLS.map((sk) => {
        const cur = Number((student.skills || {})[sk.key]) || 0;
        const levels = [1, 2, 3, 4, 5].map((lv) =>
            '<button type="button" class="f-level' + (cur === lv ? ' is-on' : '') + '" data-act="level" data-id="' + esc(student.id) + '" data-key="' + sk.key + '" data-level="' + lv + '">' + lv + '</button>'
        ).join('');
        return '<li class="f-skillrow"><div class="f-skillrow-head"><span class="f-skillrow-name">' + esc(sk.label) + '</span>' +
            '<span class="f-skillrow-lvl">' + (cur ? levelLabel(cur) : '—') + '</span></div>' +
            '<div class="f-levels">' + levels + '</div></li>';
    }).join('') + '</ul>' + '<p class="f-hint">١ ضعيف · ٢ مقبول · ٣ جيد · ٤ جيد جداً · ٥ ممتاز</p>' : empty('ضيف طلاب الأول.');

    return classChips() +
        card(sec('مهارات اللغة', 'متوسط القسم') + (roster.length ? skillBars(avgs) : empty('ضيف طلاب الأول.')) +
            '<p class="f-hint">المهارات دي بتدخل في ترتيب لوحة الشرف (٢٥٪) وبتظهر في تقرير ولي الأمر.</p>') +
        card(sec('مهارات الطالب', 'اختار الطالب') + picker + rows);
}

/* =============================== 17. FILES ============================ */
function viewFiles() {
    const isTeacher = S.user.role === 'teacher';
    const cls = currentClass();
    if (!cls) return card(empty('مافيش فصول لسه.'));
    const list = S.materials.filter((m) => m.classId === cls.id);
    const ui = S.ui;

    const rows = list.length ? '<ul class="f-list">' + list.map((m) => {
        const del = ui.confirmFile === m.id
            ? btn('أكيد', 'removeFile', { id: m.id }, 'danger', true) + btn('رجوع', 'cancelConfirm', null, 'quiet', true)
            : btn('امسح', 'askRemoveFile', { id: m.id }, 'quiet', true);
        return '<li class="f-file"><span class="f-file-icon">PDF</span>' +
            '<span class="f-row-main"><span class="f-row-name">' + esc(m.title) + '</span>' +
            '<span class="f-row-sub">' + esc(m.kind) + '</span></span>' +
            '<a class="f-btn f-btn-primary f-btn-sm f-btn-inline" href="' + esc(m.url) + '" target="_blank" rel="noreferrer">افتح</a>' +
            (isTeacher ? '<span class="f-row-actions">' + del + '</span>' : '') + '</li>';
    }).join('') + '</ul>' : empty(isTeacher ? 'مافيش ملفات لسه. ضيف أول واحد من تحت.' : 'المدرس لسه ماضافش ملفات للقسم ده.');

    const upload = isTeacher ? card(sec('ارفع ملف') +
        '<p class="f-p">' + (Api.mode === 'firebase'
            ? 'الملف بيترفع على Firebase Storage، والطالب بيفتحه من صفحته على أي جهاز.'
            : 'في الوضع التجريبي الملف بيفضل في المتصفح ده بس. بعد ما تحط إعدادات Firebase، الرفع بيشتغل على السيرفر.') + '</p>' +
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

    const linkAdd = isTeacher ? card(sec('أو ضيف لينك جاهز') +
        '<p class="f-p">لو الملف على درايف أو أي مكان تاني، الصق اللينك هنا. خلّي اللينك مفتوح لأي حد عنده اللينك.</p>' +
        '<form class="f-form" data-submit="addLink">' +
        '<label class="f-field"><span class="f-field-label">اسم الملف</span>' +
        '<input class="f-input" data-model="linkTitle" value="' + esc(ui.linkTitle || '') + '" placeholder="مثال: شرح البلاغة"></label>' +
        '<label class="f-field"><span class="f-field-label">اللينك</span>' +
        '<input class="f-input" dir="ltr" data-model="linkUrl" value="' + esc(ui.linkUrl || '') + '" placeholder="https://drive.google.com/..."></label>' +
        '<button type="button" data-act="submit" class="f-btn f-btn-quiet">أضف اللينك</button></form>') : '';

    return (isTeacher ? '' : '') +
        card(sec('ملفات ' + cls.name, list.length ? list.length + ' ملف' : '') + rows) + upload + linkAdd;
}

/* =============================== 18. HONOR ============================ */
function viewHonor() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف قسم الأول من صفحة «الأقسام».'));
    const ranks = ranking(cls.id);
    if (!ranks.length) return card(sec('لوحة الشرف') + empty('ضيف طلاب ودرجات الأول.'));

    return card(sec('لوحة الشرف', 'درجات ٥٠٪ + حضور ٢٥٪ + مهارات ٢٥٪') +
        '<div class="f-podium">' + ranks.slice(0, 3).map((r, i) =>
            '<div class="f-podium-item is-' + (i + 1) + '">' + medal(i + 1) +
            '<span class="f-podium-name">' + esc(r.student.name) + '</span>' +
            '<strong class="f-podium-score">' + r.score + '</strong>' +
            '<span class="f-podium-sub">درجات ' + (r.average === null ? '—' : r.average + '٪') + ' · حضور ' + r.rate + '٪ · مهارات ' + (r.skills === null ? '—' : r.skills + '٪') + '</span></div>').join('') + '</div>' +
        '<ul class="f-list">' + ranks.map((r, i) =>
            '<li class="f-row">' + medal(i + 1) + '<span class="f-row-name">' + esc(r.student.name) + '</span>' +
            '<span class="f-row-meta">حضور ' + r.rate + '٪</span><span class="f-score">' + r.score + '</span></li>').join('') + '</ul>');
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
        'تقرير الطالب: ' + student.name,
        'القسم: ' + cls.name + ' — ' + cls.subject,
        'المدرس: ' + TEACHER.name,
        '',
        'الحضور: ' + att.present + ' من ' + att.marked + ' يوم (' + att.rate + '٪)',
        'غياب: ' + att.absent + ' — تأخير: ' + att.late,
        '',
        'الدرجات:'
    ];
    mine.forEach((g) => lines.push('• ' + g.title + ': ' + g.score + ' من ' + g.max + ' (' + Math.round(gradePct(g)) + '٪)'));
    if (avg !== null) lines.push('المتوسط: ' + avg + '٪');
    if (place > 0) lines.push('الترتيب في القسم: ' + place + ' من ' + ranks.length);
    const levels = SKILLS.filter((k) => sk[k.key]);
    if (levels.length) {
        lines.push('');
        lines.push('مستوى المهارات:');
        levels.forEach((k) => lines.push('• ' + k.label + ': ' + levelLabel(sk[k.key])));
    }
    if (student.note && student.note.trim()) { lines.push(''); lines.push('ملاحظة المدرس: ' + student.note.trim()); }
    return lines.join('\n');
}

function viewReport() {
    const cls = currentClass();
    if (!cls) return card(empty('ضيف قسم الأول من صفحة «الأقسام».'));
    const roster = rosterOf(cls.id);
    const student = roster.find((s) => s.id === S.ui.reportStudent) || roster[0];
    if (!student) return card(empty('ضيف طلاب الأول من صفحة «الطلاب».'));

    const att = studentAttendance(student);
    const mine = gradesOf(student);
    const avg = studentAverage(student);
    const text = reportText(student, cls);
    const phone = normalizePhone(student.phone);
    const wa = 'https://wa.me/' + (phone || '') + '?text=' + encodeURIComponent(text);
    const sk = student.skills || {};

    const picker = '<div class="f-chips" role="group" aria-label="اختيار الطالب">' + roster.map((st) =>
        '<button type="button" class="f-chip' + (st.id === student.id ? ' is-on' : '') + '" data-act="pickReportStudent" data-id="' + esc(st.id) + '">' + esc(st.name) + '</button>'
    ).join('') + '</div>';

    return card(sec('اختار الطالب', roster.length + ' طالب') + picker) +
        card('<div class="f-sheet-head"><div><span class="f-sheet-kicker">تقرير ولي الأمر · ' + esc(TEACHER.name) + '</span>' +
            '<h2 class="f-sheet-name">' + esc(student.name) + '</h2>' +
            '<span class="f-sheet-sub">' + esc(cls.name) + ' · ' + esc(cls.subject) + '</span></div>' +
            '<div class="f-sheet-badge">' + (avg === null ? '—' : avg + '٪') + '</div></div>' +
            '<div class="f-sheet-grid">' +
            '<div><span>الحضور</span><strong>' + att.rate + '٪</strong></div>' +
            '<div><span>أيام مسجّلة</span><strong>' + att.marked + '</strong></div>' +
            '<div><span>غياب</span><strong class="' + (att.absent ? 'is-bad' : '') + '">' + att.absent + '</strong></div>' +
            '<div><span>تأخير</span><strong class="' + (att.late ? 'is-warn' : '') + '">' + att.late + '</strong></div></div>' +
            '<table class="f-table"><thead><tr><th>التقييم</th><th>الدرجة</th><th>النسبة</th></tr></thead><tbody>' +
            (mine.length ? mine.map((g) => '<tr><td>' + esc(g.title) + '</td><td><bdi>' + g.score + '</bdi> / <bdi>' + g.max + '</bdi></td><td>' + Math.round(gradePct(g)) + '٪</td></tr>').join('')
                : '<tr><td colspan="3">مافيش درجات لسه.</td></tr>') +
            '</tbody></table>' +
            '<div class="f-sheet-skills"><span class="f-sheet-subhead">مستوى المهارات</span>' +
            skillBars(SKILLS.map((k) => ({ label: k.label, pct: skillPct(Number(sk[k.key]) || 0) }))) + '</div>' +
            '<label class="f-field"><span class="f-field-label">ملاحظة المدرس (تظهر في التقرير)</span>' +
            '<textarea class="f-input f-textarea" rows="3" data-act="note" data-id="' + esc(student.id) + '" placeholder="مثال: تحسّن واضح في التعبير، محتاج شغل أكتر على الإعراب.">' + esc(student.note || '') + '</textarea></label>' +
            '<div class="f-share"><a class="f-btn f-btn-primary f-btn-inline" href="' + esc(wa) + '" target="_blank" rel="noreferrer">ابعت على واتساب</a>' +
            btn('انسخ التقرير', 'copyReport', { id: student.id }, 'quiet') +
            '<button type="button" class="f-btn f-btn-quiet f-btn-inline" data-act="print">اطبع أو احفظ PDF</button></div>' +
            '<p class="f-hint">واتساب هيفتح على رقم <bdi dir="ltr">' + esc(phone || '—') + '</bdi> لو مسجّل، والتقرير مكتوب جاهز.</p>', 'f-sheet') +
        card(sec('نص التقرير') + '<pre class="f-pre">' + esc(text) + '</pre>');
}

/* ============================= 20. STUDENT ============================ */
function viewStudent() {
    const cls = currentClass();
    const student = S.students.find((s) => s.id === S.user.studentId && (!S.user.classId || s.classId === S.user.classId));
    if (!student) {
        if (S.user.studentId) return card(empty('حسابك مش مربوط بطالب في القسم. كلّم المدرس.'));
        return card(sec('مين أنت؟', 'من قايمة قسمك') +
            '<div class="f-chips" role="group" aria-label="اختيار القسم">' + S.classes.map((c) =>
                '<button type="button" class="f-chip' + (c.id === S.classId ? ' is-on' : '') + '" data-act="pickClass" data-id="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('') + '</div>' +
            (rosterOf(S.classId).length ? '<div class="f-chips" role="group" aria-label="اختيار الطالب">' + rosterOf(S.classId).map((st) =>
                '<button type="button" class="f-chip" data-act="pickMe" data-id="' + esc(st.id) + '">' + esc(st.name) + '</button>').join('') + '</div>'
                : empty('مافيش طلاب في القسم ده.')));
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
    const files = S.materials.filter((m) => m.classId === student.classId);
    const board = S.boards[student.classId] || [];
    const myPlace = board.findIndex((r) => r.id === student.id) + 1;

    return '<div class="f-hello"><span class="f-avatar f-avatar-lg">' + esc(student.name.charAt(0)) + '</span>' +
        '<div><strong>أهلاً ' + esc(student.name) + '</strong><span>' + esc(myClass ? myClass.name : '') + ' · ' + esc(TEACHER.name) + '</span></div></div>' +
        '<div class="f-stats is-3">' +
        stat('المتوسط', avg === null ? '—' : avg + '٪', 'كل التقييمات') +
        stat('الحضور', att.rate + '٪', att.marked + ' أيام', att.rate < 75 ? 'bad' : 'good') +
        stat('الترتيب', myPlace > 0 ? String(myPlace) : '—', board.length ? 'من ' + board.length : 'لسه') +
        '</div>' +
        (list.length ? card(sec('مستواي في اللغة', 'من المدرس') + skillBars(list.map((k) => ({ label: k.label, pct: skillPct(k.v) }))) +
            (sorted.length ? '<p class="f-hint">أقوى حاجة عندك: <strong>' + esc(sorted[0].label) + '</strong> · محتاج تشتغل على: <strong>' + esc(sorted[sorted.length - 1].label) + '</strong></p>' : '')) : '') +
        (student.note && student.note.trim() ? card(sec('ملاحظة المدرس') + '<p class="f-p">' + esc(student.note) + '</p>') : '') +
        card(sec('درجاتي', mine.length + ' تقييم') + (mine.length
            ? '<table class="f-table"><thead><tr><th>التقييم</th><th>الدرجة</th><th>النسبة</th></tr></thead><tbody>' +
              mine.map((g) => '<tr><td>' + esc(g.title) + '</td><td><bdi>' + g.score + '</bdi> / <bdi>' + g.max + '</bdi></td><td>' + Math.round(gradePct(g)) + '٪</td></tr>').join('') +
              '</tbody></table>'
            : empty('مافيش درجات لسه.'))) +
        card(sec('حضوري', recent.length + ' أيام') + (recent.length
            ? '<ul class="f-list">' + recent.map((d) => {
                const m = (student.attendance || {})[d];
                return '<li class="f-row"><span class="f-row-name">' + esc(longDate(fromIso(d))) + '</span>' +
                    '<span class="f-pill is-' + (m || 'none') + '">' + (m ? MARK_LABEL[m] : 'مش مسجّل') + '</span></li>';
            }).join('') + '</ul>'
            : empty('مافيش تسجيل لسه.'))) +
        card(sec('مذكرات وملفات القسم', files.length ? files.length + ' ملف' : '') + (files.length
            ? '<ul class="f-list">' + files.map((m) =>
                '<li class="f-file"><span class="f-file-icon">PDF</span><span class="f-row-main"><span class="f-row-name">' + esc(m.title) + '</span>' +
                '<span class="f-row-sub">' + esc(m.kind) + '</span></span>' +
                '<a class="f-btn f-btn-quiet f-btn-sm f-btn-inline" href="' + esc(m.url) + '" target="_blank" rel="noreferrer">افتح</a></li>').join('') + '</ul>'
            : empty('المدرس لسه ماضافش ملفات.')) +
            '<a class="f-link" href="#/files">كل الملفات</a>');
}
/* ============================== 21. EVENTS ============================ */
function render() {
    document.getElementById('app').innerHTML = shell();
}

async function refresh() {
    const data = await Api.loadAll();
    S.classes = data.classes || [];
    S.students = data.students || [];
    S.materials = data.materials || [];
    S.boards = data.boards || {};
    if (!S.classes.some((c) => c.id === S.classId)) S.classId = S.classes[0] ? S.classes[0].id : '';
    if (S.user && S.user.role === 'student' && S.user.studentId) {
        const st = S.students.find((s) => s.id === S.user.studentId && s.classId === S.user.classId);
        if (st) S.classId = st.classId;
        else if (S.user.classId) S.classId = S.user.classId;
    }
    savePrefs();
}

async function syncBoard(classId) {
    if (Api.mode !== 'firebase' || !classId) return;
    const rows = ranking(classId).map((r) => ({ id: r.student.id, name: r.student.name, score: r.score }));
    try { await Api.writeBoard(classId, rows); } catch (e) { /* not fatal */ }
}

function setRoute() {
    S.route = (location.hash || '#/').slice(1) || '/';
    S.err = '';
}

async function guard(fn) {
    try { S.err = ''; await fn(); } catch (e) { S.err = (e && e.message) || 'حصل خطأ.'; S.busy = false; }
    render();
}

document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    const id = el.getAttribute('data-id');
    const ui = S.ui;
    const cls = currentClass();

    if (act === 'submit') {
        const form = el.closest('[data-submit]');
        if (form) runSubmit(form.getAttribute('data-submit'));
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
    if (act === 'pickClass') { S.classId = id; S.ui.date = ''; savePrefs(); render(); return; }
    if (act === 'openStudents') { S.classId = id; savePrefs(); S.route = '/students'; location.hash = '#/students'; render(); return; }
    if (act === 'toggleAddStudent') { ui.addStudentOpen = !ui.addStudentOpen; ui.editStudentId = ''; render(); return; }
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
        S.route = '/classes'; location.hash = '#/classes'; render(); return;
    }
    if (act === 'cancelEditClass') {
        ui.editClassId = ''; ui.clsName = ''; ui.clsDays = []; ui.clsTime = ''; ui.clsSubject = ''; ui.clsStage = '';
        render(); return;
    }
    if (act === 'editStudent') {
        const st = S.students.find((x) => x.id === id);
        if (!st) return;
        ui.editStudentId = id; ui.stuName = st.name || ''; ui.stuPhone = st.phone || '';
        ui.addStudentOpen = false; render(); return;
    }
    if (act === 'cancelEditStudent') {
        ui.editStudentId = ''; ui.stuName = ''; ui.stuPhone = ''; render(); return;
    }
    if (act === 'pickDay') { S.ui.date = dateForDay(Number(el.getAttribute('data-day'))); render(); return; }
    if (act === 'openReport') { ui.reportStudent = id; S.route = '/report'; location.hash = '#/report'; render(); return; }
    if (act === 'pickMe') { if (S.user) S.user.studentId = id; S.studentId = id; savePrefs(); render(); return; }
    if (act === 'pickSkillStudent') { ui.skillStudent = id; render(); return; }
    if (act === 'pickReportStudent') { ui.reportStudent = id; render(); return; }
    if (act === 'pickTitle') { ui.title = el.getAttribute('data-title'); render(); return; }
    if (act === 'pickKind') { ui.fileKind = el.getAttribute('data-kind'); render(); return; }

    if (act === 'mark') {
        if (!cls) return;
        guard(async () => {
            await Api.setMark(cls.id, id, el.getAttribute('data-date'), el.getAttribute('data-mark'));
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
    if (act === 'askRemoveFile') { ui.confirmFile = id; render(); return; }
    if (act === 'cancelConfirm') { ui.confirmClass = ''; ui.confirmStudent = ''; ui.confirmFile = ''; ui.confirmClear = false; render(); return; }
    if (act === 'removeClass') {
        guard(async () => { await Api.removeClass(id); ui.confirmClass = ''; if (S.classId === id) S.classId = ''; await refresh(); });
        return;
    }
    if (act === 'removeStudent') {
        if (!cls) return;
        guard(async () => { await Api.removeStudent(cls.id, id); ui.confirmStudent = ''; await refresh(); await syncBoard(cls.id); });
        return;
    }
    if (act === 'removeFile') {
        if (!cls) return;
        guard(async () => { await Api.removeMaterial(cls.id, id); ui.confirmFile = ''; await refresh(); });
        return;
    }
    if (act === 'askReset') { ui.confirmClear = true; render(); return; }
    if (act === 'resetAll') {
        guard(async () => { await Api.resetAll(); ui.confirmClear = false; S.classId = ''; S.studentId = ''; await refresh(); });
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
        ui.copied = true; render(); return;
    }
    if (act === 'print') { try { window.print(); } catch (e) { /* blocked */ } return; }
});

document.addEventListener('input', (ev) => {
    const el = ev.target.closest('[data-model]');
    if (!el) return;
    S.ui[el.getAttribute('data-model')] = el.value;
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
        const raw = el.value === '' ? 0 : Math.max(0, Math.min(max, Number(el.value)));
        guard(async () => {
            await Api.setScore(cls.id, el.getAttribute('data-id'), { title, max, score: raw, date: todayIso() });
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
    if (el.matches('[data-model="filePick"]')) { S.ui.file = el.files && el.files[0] ? el.files[0] : null; return; }
});

function runSubmit(kind) {
    const ui = S.ui;
    const cls = currentClass();

    if (kind === 'login') {
        guard(async () => {
            S.busy = true; render();
            let profile;
            if (Api.mode === 'firebase' && S.door === 'student' && ui.stage !== 'pick') {
                const cls = await Api.classByCode(ui.code);
                if (!cls) throw new Error('كود القسم غلط. خد الكود من المدرس.');
                ui.pickClass = cls.id;
                ui.pickClassName = cls.name;
                ui.roster = await Api.roster(cls.id);
                ui.stage = 'pick';
                S.busy = false;
                render();
                return;
            }
            if (Api.mode === 'firebase' && S.door === 'student') {
                if (!ui.pickStudent) throw new Error('اختار اسمك الأول.');
                if (String(ui.password || '').length < 6) throw new Error('كلمة السر ٦ حروف على الأقل.');
                try {
                    profile = await Api.signInStudent(ui.pickClass, ui.pickStudent, ui.password);
                } catch (e) {
                    if (e && (e.code === 'auth/user-not-found' || e.code === 'auth/invalid-credential' || e.code === 'auth/invalid-login-credentials')) {
                        profile = await Api.registerStudent(ui.pickClass, ui.pickStudent, ui.password);
                    } else {
                        throw e;
                    }
                }
            } else if (Api.mode === 'firebase') {
                profile = await Api.signIn(S.door, ui.email, ui.password);
            } else {
                profile = await Api.signIn(S.door, ui.code);
            }
            S.user = { uid: profile.uid, role: profile.role, studentId: (Api.mode === 'firebase' && profile.role === 'student') ? profile.uid : '', classId: profile.classId || '' };
            if (profile.classId) S.classId = profile.classId;
            S.busy = false;
            if (profile.role === 'student') { S.route = '/me'; location.hash = '#/me'; }
            else { S.route = '/'; location.hash = '#/'; }
            await refresh();
        });
        return;
    }

    if (kind === 'addClass') {
        const name = String(ui.clsName || '').trim();
        if (!name) { S.err = 'اكتب اسم القسم.'; render(); return; }
        guard(async () => {
            const code = randomCode();
            const days = (Array.isArray(ui.clsDays) ? ui.clsDays : []).slice().sort((a, b) => a - b);
            const rec = { id: Api.mode === 'firebase' ? code : uid('c'), name, subject: String(ui.clsSubject || '').trim() || TEACHER.subject, stage: String(ui.clsStage || '').trim() || 'ثانوي', code: code, roster: {} };
            if (days.length) rec.days = days;
            if (ui.clsTime) rec.time = String(ui.clsTime);
            await Api.addClass(rec);
            S.classId = rec.id;
            ui.clsName = ''; ui.clsSubject = ''; ui.clsStage = ''; ui.clsDays = []; ui.clsTime = '';
            await refresh();
        });
        return;
    }

    if (kind === 'saveClass') {
        const id = ui.editClassId;
        if (!id) return;
        const name = String(ui.clsName || '').trim();
        if (!name) { S.err = 'اكتب اسم القسم.'; render(); return; }
        guard(async () => {
            const days = (Array.isArray(ui.clsDays) ? ui.clsDays : []).slice().sort((a, b) => a - b);
            await Api.updateClass(id, {
                name: name,
                days: days,
                time: String(ui.clsTime || ''),
                subject: String(ui.clsSubject || '').trim() || TEACHER.subject,
                stage: String(ui.clsStage || '').trim() || 'ثانوي'
            });
            ui.editClassId = ''; ui.clsName = ''; ui.clsDays = []; ui.clsTime = ''; ui.clsSubject = ''; ui.clsStage = '';
            ui.date = '';
            await refresh();
        });
        return;
    }
    if (kind === 'saveStudent') {
        const id = ui.editStudentId;
        if (!id || !cls) return;
        const name = String(ui.stuName || '').trim();
        if (!name) { S.err = 'اكتب اسم الطالب.'; render(); return; }
        guard(async () => {
            await Api.updateStudent(cls.id, id, { name: name, phone: String(ui.stuPhone || '').trim() });
            ui.editStudentId = ''; ui.stuName = ''; ui.stuPhone = '';
            await refresh();
        });
        return;
    }
    if (kind === 'addStudent') {
        const name = String(ui.stuName || '').trim();
        if (!cls) return;
        if (!name) { S.err = 'اكتب اسم الطالب.'; render(); return; }
        guard(async () => {
            const rec = { name, phone: String(ui.stuPhone || '').trim(), note: '', skills: {}, attendance: {}, grades: {} };
            rec.id = Api.mode === 'firebase' ? uid('s') : uid('s');
            await Api.addStudent(cls.id, rec);
            ui.stuName = ''; ui.stuPhone = ''; ui.addStudentOpen = false;
            await refresh();
        });
        return;
    }

    if (kind === 'addAssessment') {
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
            await Api.addMaterial(cls.id, { id: uid('m'), title, url: up.url, storagePath: up.path, kind: ui.fileKind || KINDS[0] });
            S.busy = false;
            ui.fileTitle = ''; ui.file = null; ui.fileMsg = 'الملف اترفع.'; ui.fileErr = false;
            await refresh();
        });
        return;
    }

    if (kind === 'addLink') {
        const title = String(ui.linkTitle || '').trim();
        const url = String(ui.linkUrl || '').trim();
        if (!cls) return;
        if (!title || !url) { S.err = 'اكتب الاسم واللينك.'; render(); return; }
        if (!/^https?:\/\//i.test(url)) { S.err = 'اللينك لازم يبدأ بـ http أو https.'; render(); return; }
        guard(async () => {
            await Api.addMaterial(cls.id, { id: uid('m'), title, url, storagePath: '', kind: ui.fileKind || KINDS[0] });
            ui.linkTitle = ''; ui.linkUrl = '';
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
        '.f-chips-bar{margin:0 0 10px;flex-wrap:wrap;gap:6px}',
        '.f-chip-n{display:inline-block;margin-inline-start:6px;min-width:17px;padding:0 5px;border-radius:9px;background:rgba(37,99,235,.14);font-size:11px;line-height:17px;text-align:center}',
        '.f-chip-add{text-decoration:none;border-style:dashed;color:#2563eb}',
        '.f-add-btn{display:block;width:100%;margin:0 0 12px;padding:14px;border:0;border-radius:12px;background:#2563eb;color:#fff;font:inherit;font-size:17px;font-weight:700;cursor:pointer}',
        '.f-add-btn:hover{background:#1d4ed8}',
        '.f-stu-actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}'
    ].join('');
    document.head.appendChild(el);
}

async function boot() {
    injectStyles();
    loadPrefs();
    setRoute();
    try {
        await Api.init();
    } catch (e) {
        S.err = (e && e.message) || 'تعذّر تشغيل Firebase.';
        S.booting = false;
        render();
        return;
    }
    S.booting = false;
    render();

    if (Api.mode === 'firebase') {
        Api.auth.onAuthStateChanged(async (u) => {
            if (!u || S.user) return;
            try {
                const profile = await Api.resolveProfile(u.uid);
                if (!profile) return;
                S.user = { uid: u.uid, role: profile.role, studentId: profile.role === 'student' ? u.uid : '', classId: profile.classId || '' };
                if (profile.classId) S.classId = profile.classId;
                await refresh();
                render();
            } catch (e) { /* stay on the gate */ }
        });
    }
}

boot();
