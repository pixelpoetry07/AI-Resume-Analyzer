const USERS_KEY = 'ra_users';
const SESSION_KEY = 'ra_session';
const REPORTS_KEY = 'ra_reports';
const EVENTS_KEY = 'ra_events';
// Lightweight hash (NOT cryptographic — demo only)
export function hashPassword(pw) {
    let h = 5381;
    for (let i = 0; i < pw.length; i++)
        h = (h * 33) ^ pw.charCodeAt(i);
    return (h >>> 0).toString(16) + ':' + pw.length;
}
function read(key, fallback) {
    try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
    }
    catch {
        return fallback;
    }
}
function write(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
// ---- seed admin ----
export function ensureSeed() {
    const users = read(USERS_KEY, []);
    if (!users.find((u) => u.email === 'admin@resumeiq.app')) {
        users.push({
            id: 'admin-seed', name: 'Platform Admin', email: 'admin@resumeiq.app',
            passwordHash: hashPassword('admin123'), role: 'admin', createdAt: Date.now() - 86400000 * 30,
        });
        write(USERS_KEY, users);
    }
}
// ---- users ----
export function getUsers() { return read(USERS_KEY, []); }
export function findUser(email) {
    return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}
export function createUser(name, email, password) {
    const users = getUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('An account with this email already exists.');
    }
    const user = {
        id: Math.random().toString(36).slice(2, 10), name, email,
        passwordHash: hashPassword(password), role: 'user', createdAt: Date.now(),
    };
    users.push(user);
    write(USERS_KEY, users);
    logEvent('signup', user.id);
    return user;
}
export function deleteUser(id) {
    write(USERS_KEY, getUsers().filter((u) => u.id !== id));
    write(REPORTS_KEY, getAllReports().filter((r) => r.userId !== id));
}
// ---- session ----
export function login(email, password) {
    const user = findUser(email);
    if (!user || user.passwordHash !== hashPassword(password)) {
        throw new Error('Invalid email or password.');
    }
    write(SESSION_KEY, user.id);
    logEvent('login', user.id);
    return user;
}
export function logout() { localStorage.removeItem(SESSION_KEY); }
export function currentUser() {
    const id = read(SESSION_KEY, null);
    if (!id)
        return null;
    return getUsers().find((u) => u.id === id) || null;
}
// ---- reports ----
export function getAllReports() { return read(REPORTS_KEY, []); }
export function getUserReports(userId) {
    return getAllReports().filter((r) => r.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
}
export function saveReport(report) {
    const reports = getAllReports();
    reports.push(report);
    write(REPORTS_KEY, reports);
    logEvent('analysis', report.userId, report.field);
}
export function getReport(id) {
    return getAllReports().find((r) => r.id === id);
}
export function deleteReport(id) {
    write(REPORTS_KEY, getAllReports().filter((r) => r.id !== id));
}
export function deleteUserReports(userId) {
    write(REPORTS_KEY, getAllReports().filter((r) => r.userId !== userId));
}
export function logEvent(type, userId, meta) {
    const ev = read(EVENTS_KEY, []);
    ev.push({ type, userId, meta, at: Date.now() });
    write(EVENTS_KEY, ev.slice(-500));
}
export function getEvents() { return read(EVENTS_KEY, []); }
