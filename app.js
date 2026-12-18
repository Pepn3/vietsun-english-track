import { CONFIG, firebaseConfig } from "./config.js";
import { TOPICS, POS_INFO } from "./data.js";

// =====================================================================
//  Tiện ích
// =====================================================================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const DAY_MS = 86400000;
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
function mondayOf(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; }
const weekIdOf = (d = new Date()) => ymd(mondayOf(d));
function topicIndexForWeek(wid) {
  const n = Math.floor((parseYmd(wid) - mondayOf(parseYmd(CONFIG.START_DATE))) / (7 * DAY_MS) + 0.5);
  return ((n % TOPICS.length) + TOPICS.length) % TOPICS.length;
}
const firstName = (name) => String(name || "bạn").trim().split(/\s+/).pop();
const DOW_VI = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

function toast(msg, ms = 3500) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), ms); }
function speak(text, rate = 0.9) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = rate; speechSynthesis.speak(u);
}
function avatar(u, cls = "") {
  if (u.photo) return `<img class="avatar ${cls}" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">`;
  const hue = Math.abs(hash(u.uid || u.name)) % 360;
  return `<span class="avatar avatar-fallback ${cls}" style="background:hsl(${hue} 70% 55%)">${esc(firstName(u.name)[0] || "?")}</span>`;
}

// =====================================================================
//  Lưu trữ: Firebase (thật) hoặc Demo (localStorage)
// =====================================================================
const isDemo = !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("YOUR_");

async function firebaseBackend() {
  const V = "10.12.2";
  const base = `https://www.gstatic.com/firebasejs/${V}`;
  const [appM, authM, fs] = await Promise.all([import(`${base}/firebase-app.js`), import(`${base}/firebase-auth.js`), import(`${base}/firebase-firestore.js`)]);
  const app = appM.initializeApp(firebaseConfig);
  const auth = authM.getAuth(app);
  const db = fs.getFirestore(app);
  return {
    demo: false,
    onAuth(cb) { authM.onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, name: u.displayName || u.email, photo: u.photoURL || "", email: u.email } : null)); },
    signIn() { return authM.signInWithPopup(auth, new authM.GoogleAuthProvider()); },
    signOut() { return authM.signOut(auth); },
    async getWeekly(wid, uid) { const s = await fs.getDoc(fs.doc(db, "weekly", `${wid}_${uid}`)); return s.exists() ? s.data() : null; },
    async saveWeekly(d) { await fs.setDoc(fs.doc(db, "weekly", `${d.weekId}_${d.uid}`), d); },
    async listWeek(wid) { const s = await fs.getDocs(fs.query(fs.collection(db, "weekly"), fs.where("weekId", "==", wid))); return s.docs.map((x) => x.data()); },
  };
}

function demoBackend() {
  const KEY = "vs_demo_db", UKEY = "vs_demo_user";
  const load = () => JSON.parse(localStorage.getItem(KEY) || "{}");
  const store = (o) => localStorage.setItem(KEY, JSON.stringify(o));
  let cb = () => {};
  // Tạo vài bạn học ảo để bảng xếp hạng có dữ liệu khi xem thử
  const db = load();
  const bots = [["bot1", "Minh Anh"], ["bot2", "Quốc Bảo"], ["bot3", "Thu Hà"], ["bot4", "Gia Huy"]];
  for (let w = 0; w < 5; w++) {
    const wid = weekIdOf(new Date(Date.now() - w * 7 * DAY_MS));
    bots.forEach(([uid, name], i) => {
      const id = `${wid}_${uid}`; if (db[id]) return;
      const s = Math.abs(hash(id));
      const days = {}; const nd = 1 + (s % 4); for (let k = 0; k < nd; k++) days[ymd(new Date(parseYmd(wid).getTime() + k * 2 * DAY_MS))] = true;
      const done = {}; const nEx = 2 + (s % 6); for (let k = 0; k < nEx; k++) done[`demo-${k}`] = 40 + ((s >> k) % 61);
      db[id] = { uid, name, photo: "", weekId: wid, topicId: TOPICS[topicIndexForWeek(wid)].id, seconds: (10 + (s % 50)) * 60, days, done, bot: true };
    });
  }
  store(db);
  return {
    demo: true,
    onAuth(c) { cb = c; c(JSON.parse(localStorage.getItem(UKEY) || "null")); },
    async signIn(name) { const n = (name || "").trim() || "Bạn mới"; const u = { uid: "demo_" + Math.abs(hash(n)), name: n, photo: "" }; localStorage.setItem(UKEY, JSON.stringify(u)); cb(u); },
    async signOut() { localStorage.removeItem(UKEY); cb(null); },
    async getWeekly(wid, uid) { return load()[`${wid}_${uid}`] || null; },
    async saveWeekly(d) { const o = load(); o[`${d.weekId}_${d.uid}`] = d; store(o); },
    async listWeek(wid) { return Object.values(load()).filter((d) => d.weekId === wid); },
  };
}

// =====================================================================
//  Trạng thái & điểm số
// =====================================================================
const S = { be: null, user: null, me: null, view: "home", topicIdx: 0, session: "tue", lastInteract: Date.now(), board: null, saveTimer: null };
const EX_TYPES = [
  { id: "writing", name: "✍️ Viết từ qua hình", desc: "Nhìn hình, viết đúng từ tiếng Anh" },
  { id: "fill", name: "🧩 Điền từ vào câu", desc: "Chọn từ đúng để hoàn thành câu" },
  { id: "order", name: "🔀 Sắp xếp câu", desc: "Hiểu vị trí Danh từ, Động từ, Tính từ, Trạng từ" },
  { id: "truefalse", name: "✅ Đúng hay Sai", desc: "Kiểm tra nghĩa và loại từ" },
];
const exKey = (topicId, session, type) => (session === "speaking" ? `${topicId}-speaking` : `${topicId}-${session}-${type}`);
const weekTopic = () => TOPICS[topicIndexForWeek(weekIdOf())];

function requiredKeys(topicId) {
  const ks = [];
  for (const ss of ["tue", "fri"]) for (const t of EX_TYPES) ks.push(exKey(topicId, ss, t.id));
  ks.push(exKey(topicId, "speaking"));
  return ks;
}
function computeTotals(d) {
  const done = d.done || {};
  const quality = Object.values(done).reduce((a, b) => a + b, 0);
  const minutes = Math.floor((d.seconds || 0) / 60);
  const timePts = Math.min(minutes, CONFIG.TIME_POINTS_CAP);
  const days = Object.keys(d.days || {}).length;
  const req = requiredKeys(d.topicId);
  const doneReq = req.filter((k) => (done[k] ?? -1) >= CONFIG.PASS_SCORE).length;
  const full = doneReq === req.length;
  const mult = 1 + days * CONFIG.DAY_BONUS + (full ? CONFIG.FULL_WEEK_BONUS : 0);
  return { quality, minutes, timePts, days, full, doneReq, reqCount: req.length, mult, total: Math.round((quality + timePts) * mult) };
}
function newWeekly() {
  const wid = weekIdOf();
  return { uid: S.user.uid, name: S.user.name, photo: S.user.photo || "", weekId: wid, topicId: TOPICS[topicIndexForWeek(wid)].id, seconds: 0, days: {}, done: {} };
}
async function ensureWeek() {
  const wid = weekIdOf();
  if (S.me && S.me.weekId === wid) return;
  S.me = (await S.be.getWeekly(wid, S.user.uid)) || newWeekly();
  S.me.name = S.user.name; S.me.photo = S.user.photo || "";
}
function scheduleSave(now = false) {
  clearTimeout(S.saveTimer);
  const run = async () => { try { const t = computeTotals(S.me); S.me.total = t.total; S.me.updatedAt = Date.now(); await S.be.saveWeekly(S.me); } catch (e) { console.error(e); toast("⚠️ Chưa lưu được tiến độ: " + e.message); } };
  if (now) return run();
  S.saveTimer = setTimeout(run, 2000);
}
function markActive() { S.me.days[ymd(new Date())] = true; }
async function recordScore(key, score) {
  await ensureWeek();
  const prev = S.me.done[key] ?? -1;
  if (score > prev) S.me.done[key] = score;
  markActive();
  await scheduleSave(true);
  S.board = null;
  return prev;
}

// Theo dõi thời gian học: chỉ tính khi đang ở trang học, tab đang mở và có thao tác trong 90 giây gần nhất
function startTimeTracker() {
  ["click", "keydown", "mousemove", "touchstart"].forEach((ev) => document.addEventListener(ev, () => (S.lastInteract = Date.now()), { passive: true }));
  let tick = 0;
  setInterval(async () => {
    if (!S.me || !["learn", "exercise", "speaking"].includes(S.view)) return;
    if (document.visibilityState !== "visible" || Date.now() - S.lastInteract > 90000) return;
    if (S.me.weekId !== weekIdOf()) { await ensureWeek(); }
    S.me.seconds = (S.me.seconds || 0) + 1;
    if (++tick % 60 === 0) { markActive(); scheduleSave(); }
  }, 1000);
}

// =====================================================================
//  Lời động viên – khác nhau theo từng người, thứ hạng, ngày
// =====================================================================
async function loadBoard(wid = weekIdOf()) {
  const rows = (await S.be.listWeek(wid)).map((d) => ({ ...d, ...computeTotals(d) }));
  if (wid === weekIdOf() && S.me) { const i = rows.findIndex((r) => r.uid === S.me.uid); const mine = { ...S.me, ...computeTotals(S.me) }; i >= 0 ? (rows[i] = mine) : rows.push(mine); }
  rows.sort((a, b) => b.total - a.total);
  return rows;
}
function myRankInfo(rows) {
  const t = computeTotals(S.me);
  const rank = rows.findIndex((r) => r.uid === S.me.uid) + 1 || rows.length + 1;
  const third = rows[2] ? rows[2].total : 0;
  const gap = rank > 3 ? Math.max(1, third - t.total + 1) : 0;
  return { ...t, rank, count: rows.length, gap };
}
function cheerMessage(info, extra = "") {
  const n = firstName(S.user.name);
  const seed = hash(S.user.uid + ymd(new Date()) + extra);
  let pool;
  if (info.total === 0) pool = [
    `Chào ${n}! Tuần mới, trang mới ✨ Chỉ cần 15 phút hôm nay là bạn đã bắt đầu hành trình chinh phục khách hàng nước ngoài rồi.`,
    `${n} ơi, ai giỏi cũng từng bắt đầu từ từ đầu tiên. Làm thử 1 bài thôi, bạn sẽ thấy dễ hơn mình nghĩ đó! 🌱`,
    `Hello ${n}! Mỗi từ bạn học hôm nay là thêm một câu tự tin khi nói chuyện với khách. Bắt đầu nhé 💪`,
  ];
  else if (info.rank === 1) pool = [
    `🏆 ${n} đang dẫn đầu tuần này với ${info.total} điểm! Giữ phong độ và nhớ kéo cả team cùng lên nhé.`,
    `Wow ${n}, số 1 bảng xếp hạng! Khách hàng nước ngoài sắp được gặp một phiên bản tự tin hơn của bạn rồi 🌟`,
    `${n} là ngọn đuốc của tuần này 🔥 Làm thêm Speaking để giữ vững ngôi vương nhé!`,
  ];
  else if (info.rank <= 3) pool = [
    `🥈 ${n} đang trong top ${info.rank}! Chỉ thêm chút nữa thôi là có thể lên đỉnh.`,
    `${n} đang ở top 3 – thành quả của sự chăm chỉ đó! Học thêm 1 ngày nữa để nhận bonus đều đặn +${Math.round(CONFIG.DAY_BONUS * 100)}% nhé.`,
    `Tuyệt vời ${n}! Top ${info.rank} rồi. Mỗi bài làm tốt hôm nay là thêm một lần tự tin khi gặp khách 💼`,
  ];
  else if (info.gap && info.gap <= 120) pool = [
    `${n} chỉ còn cách top 3 đúng ${info.gap} điểm! Một bài điền từ thật tốt là đủ để bứt phá 🚀`,
    `Gần lắm rồi ${n}! Thiếu ${info.gap} điểm để vào top 3. Học thêm hôm nay để nhận bonus học đều nhé.`,
    `${n} ơi, top 3 đang chờ bạn – còn ${info.gap} điểm thôi. Cố lên, mình tin bạn làm được! 💪`,
  ];
  else pool = [
    `${n} ơi, không cần nhanh, chỉ cần đều. Mỗi buổi học là một viên gạch xây nên sự tự tin của bạn 🧱`,
    `Đừng lo về thứ hạng nha ${n}. Người thắng lớn nhất là người không bỏ cuộc – và bạn vẫn đang ở đây! 🌻`,
    `${n}, mỗi tuần chỉ 20 từ, nhưng sau 3 tháng là 240 từ để nói chuyện với khách hàng. Tiếp tục nhé!`,
    `Học đều sẽ được nhân điểm thưởng đó ${n}! Vào học thêm 1 ngày nữa là điểm tăng ngay 📈`,
  ];
  let msg = pick(pool, seed);
  if (info.days <= 1 && info.total > 0) msg += ` Mẹo: học thêm ngày khác trong tuần để được +${Math.round(CONFIG.DAY_BONUS * 100)}%/ngày.`;
  return msg;
}
function resultCheer(score, info) {
  const n = firstName(S.user.name);
  const seed = hash(S.user.uid + Date.now());
  let msg;
  if (score >= 90) msg = pick([`Xuất sắc ${n}! 🎉`, `Quá đỉnh ${n}! Khách hàng nước ngoài sẽ ấn tượng lắm đây 🌟`, `Perfect, ${n}! Bạn đang tiến bộ rất nhanh 🚀`], seed);
  else if (score >= CONFIG.PASS_SCORE) msg = pick([`Làm tốt lắm ${n}! 👏 Làm lại thêm 1 lần sẽ nhớ lâu hơn.`, `Đạt rồi ${n}! Mỗi lần luyện là một lần tiến bộ 💪`, `Good job ${n}! Chỉ cần ôn lại vài từ sai là hoàn hảo.`], seed);
  else msg = pick([`Không sao đâu ${n}, sai là để nhớ lâu hơn 🌱 Thử lại nhé, lần sau chắc chắn tốt hơn!`, `${n} ơi, ai học ngoại ngữ cũng từng như vậy. Xem lại từ vựng rồi làm lại – bạn làm được! 💛`, `Cố lên ${n}! Mỗi lần thử là não bạn đang ghi nhớ thêm. Làm lại một lần nữa nha 🔁`], seed);
  if (info.rank > 3 && info.gap) msg += ` Bạn còn cách top 3 khoảng ${info.gap} điểm.`;
  else if (info.rank <= 3) msg += ` Bạn đang ở top ${info.rank} tuần này! 🏆`;
  return msg;
}

// =====================================================================
//  Thông báo đến máy tính
// =====================================================================
function notify(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    try { const n = new Notification(title, { body, tag: title }); n.onclick = () => { window.focus(); n.close(); }; return; } catch (e) { console.warn(e); }
  }
  toast(`${title} – ${body}`, 7000);
}
async function enableNotifications() {
  if (!("Notification" in window)) return toast("Trình duyệt này không hỗ trợ thông báo.");
  const p = await Notification.requestPermission();
  if (p === "granted") notify("🔔 Đã bật thông báo", "Bạn sẽ được nhắc học vào Thứ 3 và Thứ 6 hằng tuần.");
  else toast("Bạn đã chặn thông báo. Hãy bấm vào biểu tượng ổ khoá cạnh thanh địa chỉ để cho phép.");
  if (S.view === "home") renderHome();
}
function sessionDone(session) {
  const t = weekTopic();
  const keys = EX_TYPES.map((x) => exKey(t.id, session, x.id));
  if (session === "fri") keys.push(exKey(t.id, "speaking"));
  return S.me && keys.every((k) => (S.me.done[k] ?? -1) >= CONFIG.PASS_SCORE);
}
function checkReminders() {
  if (!S.me) return;
  const now = new Date();
  const r = CONFIG.REMINDERS.find((x) => x.day === now.getDay());
  if (!r) return;
  const [h, m] = r.time.split(":").map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  const key = `vs_notified_${S.user.uid}_${ymd(now)}`;
  if (localStorage.getItem(key) || sessionDone(r.session)) return;
  localStorage.setItem(key, "1");
  notify(r.title, `${r.body} Topic tuần này: ${weekTopic().name}.`);
}
function nextDateForDay(dow, time) {
  const d = new Date(); const [h, m] = time.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  while (d.getDay() !== dow || d < new Date()) d.setDate(d.getDate() + 1);
  return d;
}
function gcalLink(title, days, time, minutes) {
  const map = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const start = days.map((d) => nextDateForDay(d, time)).sort((a, b) => a - b)[0];
  const end = new Date(start.getTime() + minutes * 60000);
  const f = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const p = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${f(start)}/${f(end)}`, ctz: tz, details: `Vào học tại: ${location.href.split("#")[0]}`, recur: `RRULE:FREQ=WEEKLY;BYDAY=${days.map((d) => map[d]).join(",")}` });
  return `https://calendar.google.com/calendar/render?${p}`;
}

// =====================================================================
//  Điều hướng
// =====================================================================
function go(view, opts = {}) {
  if (S.view === "speaking" && view !== "speaking") stopSpeakingSession();
  S.view = view;
  $$(".topbar nav button").forEach((b) => b.classList.toggle("active", b.dataset.go === view || (view === "exercise" && b.dataset.go === "learn")));
  window.scrollTo({ top: 0, behavior: "smooth" });
  ({ home: renderHome, learn: renderLearn, speaking: renderSpeaking, board: renderBoard, exercise: () => renderExercise(opts.type) })[view]();
}

// =====================================================================
//  Trang chủ
// =====================================================================
async function renderHome() {
  const v = $("#view");
  const t = weekTopic();
  const now = new Date();
  const dow = now.getDay();
  const todayPlan = {
    2: { txt: `Hôm nay Thứ 3: học <b>10 từ đầu</b> của topic <b>${t.icon} ${t.name}</b>.`, btn: "Học ngay", act: () => { S.topicIdx = TOPICS.indexOf(t); S.session = "tue"; go("learn"); } },
    5: { txt: `Hôm nay Thứ 6: học <b>10 từ tiếp theo</b> của topic <b>${t.icon} ${t.name}</b>, sau đó <b>luyện Speaking</b> về hình của tuần.`, btn: "Học ngay", act: () => { S.topicIdx = TOPICS.indexOf(t); S.session = "fri"; go("learn"); } },
  }[dow] || { txt: `Hôm nay ${DOW_VI[dow]}: ngày ôn tập. Ôn lại từ của topic <b>${t.icon} ${t.name}</b> để giữ điểm học đều nhé!`, btn: "Ôn tập", act: () => { S.topicIdx = TOPICS.indexOf(t); go("learn"); } };

  let info;
  try { S.board = S.board || (await loadBoard()); info = myRankInfo(S.board); } catch (e) { console.error(e); info = { ...computeTotals(S.me), rank: 0, count: 0, gap: 0 }; }
  const tt = computeTotals(S.me);
  const mon = mondayOf();
  const dots = [...Array(7)].map((_, i) => { const d = new Date(mon.getTime() + i * DAY_MS); const on = S.me.days[ymd(d)]; const plan = CONFIG.REMINDERS.some((r) => r.day === d.getDay()); return `<span class="${on ? "on" : ""} ${plan ? "plan" : ""}" title="${plan ? "Ngày học theo lịch" : ""}">${DOW_VI[d.getDay()].replace("Thứ ", "T").replace("Chủ nhật", "CN")}</span>`; }).join("");
  const perm = "Notification" in window ? Notification.permission : "unsupported";
  const remTimes = CONFIG.REMINDERS.map((r) => `${DOW_VI[r.day]} ${r.time}`).join(", ");

  v.innerHTML = `
    <div class="grid">
      <div class="card cheer" style="grid-column:1/-1">
        <div class="row">${avatar(S.user)}<h2 style="margin:0">Chào ${esc(S.user.name)} 👋</h2></div>
        <p class="msg">${esc(cheerMessage(info))}</p>
      </div>
      <div class="card today">
        <h3>📌 Hôm nay</h3>
        <p>${todayPlan.txt}</p>
        <button class="btn" id="today-go">${todayPlan.btn}</button>
        <p class="muted small" style="margin-top:14px">Topic tuần này: ${t.icon} ${t.name} – ${t.vi}</p>
      </div>
      <div class="card">
        <h3>📊 Tuần này của bạn</h3>
        <div class="stats">
          <div class="stat"><b>${tt.total}</b>Tổng điểm</div>
          <div class="stat"><b>${tt.minutes}</b>Phút học</div>
          <div class="stat"><b>${info.rank ? "#" + info.rank : "–"}</b>Thứ hạng</div>
        </div>
        <div class="week-dots">${dots}</div>
        <p class="small muted">Đã đạt ${tt.doneReq}/${tt.reqCount} bài của topic tuần · Hệ số thưởng ×${tt.mult.toFixed(2)}${tt.full ? " (đủ tuần +20%) 🎉" : ""}</p>
      </div>
      <div class="card">
        <h3>🗓️ Lịch học mỗi tuần</h3>
        <ul class="plan-list">
          <li><b>Thứ 3:</b> 10 từ mới + 4 bài luyện</li>
          <li><b>Thứ 6:</b> 10 từ tiếp theo + 4 bài luyện + Speaking (nói về hình, thu âm & chấm điểm)</li>
        </ul>
        <p class="small muted">Học càng nhiều ngày khác nhau càng được thưởng: +${Math.round(CONFIG.DAY_BONUS * 100)}% mỗi ngày, làm đủ 9 bài của tuần +${Math.round(CONFIG.FULL_WEEK_BONUS * 100)}%.</p>
      </div>
      <div class="card">
        <h3>🔔 Nhắc lịch trên máy tính</h3>
        ${perm === "granted" ? `<p>✅ Đã bật. Web sẽ nhắc vào ${remTimes} khi tab web đang mở.</p>`
          : perm === "unsupported" ? `<p class="muted">Trình duyệt không hỗ trợ thông báo.</p>`
          : `<p>Bật để nhận nhắc học ngay trên màn hình máy tính.</p><button class="btn" id="btn-notify">Bật thông báo</button>`}
        <p class="small muted">Muốn được nhắc cả khi đã đóng web? Thêm lịch vào Google Calendar:</p>
        <div class="cal-links small">
          <a target="_blank" rel="noopener" href="${gcalLink("📚 Học tiếng Anh – " + CONFIG.SITE_NAME, CONFIG.REMINDERS.map((r) => r.day), CONFIG.REMINDERS[0]?.time || "19:30", 30)}">+ Thêm lịch ${CONFIG.REMINDERS.map((r) => DOW_VI[r.day]).join(" & ")} vào Google Calendar</a>
        </div>
      </div>
    </div>`;
  $("#today-go").onclick = todayPlan.act;
  $("#btn-notify")?.addEventListener("click", enableNotifications);
}

// =====================================================================
//  Học bài
// =====================================================================
function renderLearn() {
  const v = $("#view");
  const wt = weekTopic();
  const t = TOPICS[S.topicIdx];
  if (S.session === "speaking") S.session = "tue";
  const lesson = t[S.session];
  const best = (type) => S.me.done[exKey(t.id, S.session, type)];
  v.innerHTML = `
    <div class="topic-tabs">${TOPICS.map((x, i) => `<button data-i="${i}" class="${i === S.topicIdx ? "active" : ""}">${x.icon} ${x.name}${x === wt ? '<span class="badge">Tuần này</span>' : ""}</button>`).join("")}</div>
    <div class="card">
      <div class="row">
        <h2 style="margin:0">${t.icon} ${t.name} <span class="muted small">– ${t.vi}</span></h2>
        <span class="spacer"></span>
        <button class="btn ${S.session === "tue" ? "" : "secondary"}" data-s="tue">Thứ 3 · 10 từ đầu</button>
        <button class="btn ${S.session === "fri" ? "" : "secondary"}" data-s="fri">Thứ 6 · 10 từ sau</button>
      </div>
      <p class="muted small">Bấm vào thẻ để nghe phát âm 🔊</p>
      <div class="words">${lesson.words.map((w, i) => `
        <div class="word" data-w="${i}">
          <div class="emo">${w.emoji}</div>
          <div class="en">${esc(w.en)}</div>
          <div>${esc(w.vi)}</div>
          <span class="pos-tag ${POS_INFO[w.pos].cls}">${POS_INFO[w.pos].label}</span> <span class="badge gray">${w.level}</span>
        </div>`).join("")}</div>
      <h3 style="margin-top:22px">Bài luyện tập</h3>
      <div class="ex-list">${EX_TYPES.map((e) => { const b = best(e.id); return `
        <button class="ex-btn" data-ex="${e.id}">
          <div class="t">${e.name}</div>
          <div class="muted small">${e.desc}</div>
          <div style="margin-top:6px">${b == null ? '<span class="badge gray">Chưa làm</span>' : `<span class="badge ${b >= CONFIG.PASS_SCORE ? "ok" : ""}">Tốt nhất: ${b}%</span>`}</div>
        </button>`; }).join("")}
        ${S.session === "fri" ? speakBtn(S.me.done[exKey(t.id, "speaking")]) : ""}</div>
    </div>`;
  $$(".topic-tabs button").forEach((b) => (b.onclick = () => { S.topicIdx = +b.dataset.i; renderLearn(); }));
  $$("[data-s]").forEach((b) => (b.onclick = () => { S.session = b.dataset.s; renderLearn(); }));
  $$(".word").forEach((el) => (el.onclick = () => { const w = lesson.words[+el.dataset.w]; speak(w.en); setTimeout(() => speak(w.ex), 900); }));
  $$(".ex-btn[data-ex]").forEach((b) => (b.onclick = () => go("exercise", { type: b.dataset.ex })));
  $("#go-speak")?.addEventListener("click", () => go("speaking"));
}
function speakBtn(b) {
  const badge = b == null ? '<span class="badge gray">Chưa làm</span>' : `<span class="badge ${b >= CONFIG.PASS_SCORE ? "ok" : ""}">Tốt nhất: ${b}%</span>`;
  return `<button class="ex-btn" id="go-speak"><div class="t">🎤 Speaking</div><div class="muted small">Nói về hình của topic, thu âm & chấm điểm</div><div style="margin-top:6px">${badge}</div></button>`;
}

// ---------- Tạo câu hỏi ----------
const parseOrder = (s) => s.split(" ").map((tok) => { const [w, p] = tok.split("/"); return { w, p: (p || "X").toLowerCase() }; });
function blankSentence(w) {
  const re = new RegExp(`\\b${w.en}\\b`, "i");
  return re.test(w.ex) ? w.ex.replace(re, "_____") : `${w.ex} (_____)`;
}
function buildQuestions(type, lesson) {
  const words = lesson.words;
  if (type === "writing") return shuffle(words).map((w) => ({ w }));
  if (type === "fill") return shuffle(words).map((w) => ({ w, text: blankSentence(w), options: shuffle([w.en, ...shuffle(words.filter((x) => x !== w)).slice(0, 3).map((x) => x.en)]) }));
  if (type === "order") return lesson.order.map((s) => { const toks = parseOrder(s); let sh; do { sh = shuffle(toks.map((t, i) => ({ ...t, i }))); } while (toks.length > 1 && sh.every((t, i) => t.i === i)); return { toks, sh }; });
  if (type === "truefalse") {
    const qs = [];
    const allPos = ["n", "v", "adj", "adv"];
    shuffle(words).slice(0, 8).forEach((w, i) => {
      const truth = i % 2 === 0;
      const other = shuffle(words.filter((x) => x !== w && x.en !== w.en))[0];
      const kind = i % 3;
      if (kind === 0) qs.push({ emoji: w.emoji, text: `Hình này là "<b>${esc(truth ? w.en : other.en)}</b>"`, ans: truth, explain: `${w.emoji} = ${w.en} (${w.vi})` });
      else if (kind === 1) { const p = truth ? w.pos : shuffle(allPos.filter((x) => x !== w.pos))[0]; qs.push({ emoji: w.emoji, text: `"<b>${esc(w.en)}</b>" là <b>${POS_INFO[p].label.toLowerCase()}</b>`, ans: truth, explain: `"${w.en}" là ${POS_INFO[w.pos].label.toLowerCase()}. Ví dụ: ${w.ex}` }); }
      else qs.push({ emoji: "🔤", text: `"<b>${esc(w.en)}</b>" nghĩa là "<b>${esc(truth ? w.vi : other.vi)}</b>"`, ans: truth, explain: `${w.en} = ${w.vi}` });
    });
    return shuffle(qs);
  }
}

// ---------- Chạy bài tập ----------
function renderExercise(type) {
  const t = TOPICS[S.topicIdx];
  const lesson = t[S.session];
  const meta = EX_TYPES.find((e) => e.id === type);
  const qs = buildQuestions(type, lesson);
  let idx = 0, correct = 0;
  const v = $("#view");

  const shell = (inner) => {
    v.innerHTML = `<div class="card">
      <div class="ex-head"><button class="btn secondary" id="back">← Quay lại</button><b>${meta.name}</b>
        <div class="progress"><div style="width:${(idx / qs.length) * 100}%"></div></div><span class="small muted">${Math.min(idx + 1, qs.length)}/${qs.length}</span></div>
      ${inner}</div>`;
    $("#back").onclick = () => go("learn");
  };
  const next = () => { idx++; idx < qs.length ? show() : finish(); };
  const nextBtn = () => `<div class="center"><button class="btn" id="next">${idx + 1 < qs.length ? "Câu tiếp →" : "Xem kết quả"}</button></div>`;
  const bindNext = () => { const b = $("#next"); b.onclick = next; b.focus(); };

  function show() {
    const q = qs[idx];
    if (type === "writing") {
      const hint = q.w.en[0] + " " + "_ ".repeat(q.w.en.length - 1);
      shell(`<div class="q-emoji">${q.w.emoji}</div>
        <div class="q-text">${esc(q.w.vi)} <span class="pos-tag ${POS_INFO[q.w.pos].cls}">${POS_INFO[q.w.pos].label}</span><br><span class="muted small">Gợi ý: ${hint.trim()} (${q.w.en.length} chữ cái)</span></div>
        <input class="answer-input" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Viết từ tiếng Anh…">
        <div class="center"><button class="btn" id="check">Kiểm tra</button></div><div class="feedback" id="fb"></div><div id="nx"></div>`);
      const inp = $("#ans"); inp.focus();
      const check = () => {
        const ok = inp.value.trim().toLowerCase() === q.w.en.toLowerCase();
        if (ok) correct++;
        inp.disabled = true; $("#check").remove();
        $("#fb").className = "feedback " + (ok ? "ok" : "bad");
        $("#fb").innerHTML = ok ? `✅ Chính xác! <b>${esc(q.w.en)}</b>` : `❌ Đáp án đúng: <b>${esc(q.w.en)}</b>`;
        $("#fb").innerHTML += `<div class="muted small">${esc(q.w.ex)}</div>`;
        speak(q.w.en);
        $("#nx").innerHTML = nextBtn(); bindNext();
      };
      $("#check").onclick = check;
      inp.onkeydown = (e) => { if (e.key === "Enter" && inp.value.trim()) check(); };
    }
    if (type === "fill") {
      shell(`<div class="q-text">${esc(q.text).replace("_____", "<b>_____</b>")}</div>
        <div class="options">${q.options.map((o) => `<button data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>
        <div class="feedback" id="fb"></div><div id="nx"></div>`);
      $$(".options button").forEach((b) => (b.onclick = () => {
        const ok = b.dataset.o === q.w.en; if (ok) correct++;
        $$(".options button").forEach((x) => { x.disabled = true; if (x.dataset.o === q.w.en) x.classList.add("right"); });
        if (!ok) b.classList.add("wrong");
        $("#fb").className = "feedback " + (ok ? "ok" : "bad");
        $("#fb").innerHTML = `${ok ? "✅ Đúng rồi!" : "❌ Chưa đúng."} ${q.w.emoji} <b>${esc(q.w.ex)}</b>`;
        speak(q.w.ex);
        $("#nx").innerHTML = nextBtn(); bindNext();
      }));
    }
    if (type === "order") {
      const chosen = [];
      const legend = Object.values(POS_INFO).map((p) => `<span class="pos-tag ${p.cls}">${p.short} = ${p.label}</span>`).join(" ");
      shell(`<p class="center">Sắp xếp các từ thành câu đúng. Mẫu câu tiếng Anh thường là: <b>Chủ ngữ + Động từ + (Tính từ) + Danh từ + Trạng từ</b></p>
        <div class="chips target" id="target"></div>
        <div class="chips" id="pool"></div>
        <div class="center"><button class="btn secondary small" id="hint">💡 Hiện loại từ</button> <button class="btn" id="check" disabled>Kiểm tra</button></div>
        <div class="feedback" id="fb"></div><div class="legend" style="justify-content:center">${legend}</div><div id="nx"></div>`);
      let showPos = false;
      const chip = (t, k, src) => `<button class="chip ${showPos ? POS_INFO[t.p].cls : ""}" data-k="${k}" data-src="${src}">${esc(t.w)}${showPos ? `<small>${POS_INFO[t.p].short}</small>` : ""}</button>`;
      const draw = () => {
        $("#target").innerHTML = chosen.map((t, k) => chip(t, k, "t")).join("") || '<span class="muted small">Bấm vào từ bên dưới để xếp vào đây</span>';
        $("#pool").innerHTML = q.sh.map((t, k) => (chosen.includes(t) ? "" : chip(t, k, "p"))).join("");
        $("#check") && ($("#check").disabled = chosen.length !== q.sh.length);
        $$(".chip").forEach((c) => (c.onclick = () => {
          if (c.closest(".locked")) return;
          if (c.dataset.src === "p") chosen.push(q.sh[+c.dataset.k]); else chosen.splice(+c.dataset.k, 1);
          draw();
        }));
      };
      draw();
      $("#hint").onclick = () => { showPos = !showPos; draw(); };
      $("#check").onclick = () => {
        const ans = q.toks.map((t) => t.w).join(" ");
        const ok = chosen.map((t) => t.w).join(" ") === ans;
        if (ok) correct++;
        showPos = true; draw();
        $("#target").classList.add("locked"); $("#pool").classList.add("locked");
        $("#check").remove(); $("#hint").remove();
        const pattern = q.toks.map((t) => `<span class="pos-tag ${POS_INFO[t.p].cls}">${esc(t.w)} · ${POS_INFO[t.p].short}</span>`).join(" ");
        $("#fb").className = "feedback " + (ok ? "ok" : "bad");
        $("#fb").innerHTML = `${ok ? "✅ Chuẩn mẫu câu!" : "❌ Câu đúng là:"} <div class="pattern">${pattern}</div>`;
        speak(ans + ".");
        $("#nx").innerHTML = nextBtn(); bindNext();
      };
    }
    if (type === "truefalse") {
      shell(`<div class="q-emoji">${q.emoji}</div><div class="q-text">${q.text}</div>
        <div class="options"><button data-a="1">✅ Đúng</button><button data-a="0">❌ Sai</button></div>
        <div class="feedback" id="fb"></div><div id="nx"></div>`);
      $$(".options button").forEach((b) => (b.onclick = () => {
        const ok = (b.dataset.a === "1") === q.ans; if (ok) correct++;
        $$(".options button").forEach((x) => { x.disabled = true; if ((x.dataset.a === "1") === q.ans) x.classList.add("right"); });
        if (!ok) b.classList.add("wrong");
        $("#fb").className = "feedback " + (ok ? "ok" : "bad");
        $("#fb").innerHTML = `${ok ? "✅ Chính xác!" : "❌ Chưa đúng."} <span class="muted">${esc(q.explain)}</span>`;
        $("#nx").innerHTML = nextBtn(); bindNext();
      }));
    }
  }

  async function finish() {
    const score = Math.round((correct / qs.length) * 100);
    shell(`<div class="result"><p>Đang lưu kết quả…</p></div>`);
    const prev = await recordScore(exKey(t.id, S.session, type), score);
    let info; try { S.board = await loadBoard(); info = myRankInfo(S.board); } catch { info = { rank: 99, gap: 0 }; }
    v.innerHTML = `<div class="card result">
      <div class="score">${score}%</div>
      <p>${correct}/${qs.length} câu đúng ${score > prev && prev >= 0 ? "· 🎉 Kỷ lục mới!" : ""}</p>
      <p style="font-size:18px">${esc(resultCheer(score, info))}</p>
      <div class="row" style="justify-content:center">
        <button class="btn secondary" id="again">🔁 Làm lại</button>
        <button class="btn" id="back2">Bài khác</button>
        <button class="btn secondary" id="toboard">🏆 Bảng thi đua</button>
      </div></div>`;
    $("#again").onclick = () => renderExercise(type);
    $("#back2").onclick = () => go("learn");
    $("#toboard").onclick = () => go("board");
  }
  show();
}

// =====================================================================
//  Speaking – thu âm + nhận dạng giọng nói + chấm điểm
// =====================================================================
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let SP = null; // phiên thu âm hiện tại
function stopSpeakingSession() {
  if (!SP) return;
  SP.active = false;
  try { SP.rec?.stop(); } catch {}
  try { SP.mr?.state === "recording" && SP.mr.stop(); } catch {}
  SP.stream?.getTracks().forEach((t) => t.stop());
  clearInterval(SP.timer);
  SP = null;
}
function scoreSpeech(transcript, keywords, confidences) {
  const words = transcript.toLowerCase().match(/[a-z']+/g) || [];
  const set = new Set(words);
  const hits = keywords.filter((k) => set.has(k) || words.some((w) => w.startsWith(k)));
  const need = Math.min(5, keywords.length);
  const kw = Math.min(1, hits.length / need);
  const len = Math.min(1, words.length / 25);
  const conf = confidences.length ? confidences.reduce((a, b) => a + b, 0) / confidences.length : words.length ? 0.7 : 0;
  return { score: Math.round(100 * (0.5 * kw + 0.3 * len + 0.2 * conf)), hits, kw, len, conf, count: words.length };
}
function renderSpeaking() {
  const v = $("#view");
  const wt = weekTopic();
  const t = TOPICS[S.topicIdx] || wt;
  const sp = t.speaking;
  const key = exKey(t.id, "speaking");
  const best = S.me.done[key];
  v.innerHTML = `
    <div class="topic-tabs">${TOPICS.map((x, i) => `<button data-i="${i}" class="${x === t ? "active" : ""}">${x.icon} ${x.name}${x === wt ? '<span class="badge">Tuần này</span>' : ""}</button>`).join("")}</div>
    <div class="grid">
      <div class="card">
        <h2 style="margin-top:0">🎤 Speaking: ${t.name}</h2>
        <div class="scene">${sp.scene}</div>
        <p style="font-size:18px;margin-bottom:4px"><b>${esc(sp.prompt)}</b></p>
        <p class="muted">${esc(sp.promptVi)}</p>
        <p class="small">Từ khoá nên dùng (dùng được càng nhiều càng tốt):</p>
        <div id="kws">${sp.keywords.map((k) => `<span class="kw" data-k="${k}">${k}</span>`).join("")}</div>
        <details style="margin-top:12px"><summary>💡 Xem câu mẫu</summary><p>${esc(sp.sample)} <button class="btn secondary small" id="listen">🔊 Nghe</button></p></details>
      </div>
      <div class="card center">
        <p class="muted small">Bấm nút đỏ và nói khoảng 30–60 giây bằng tiếng Anh. Cần đạt <b>${CONFIG.PASS_SCORE}%</b> để qua bài.</p>
        <button class="rec-btn" id="rec">🎙️</button>
        <p id="rec-status" class="muted">Sẵn sàng</p>
        <div class="transcript" id="tr">Lời bạn nói sẽ hiện ở đây…</div>
        <audio id="playback" controls class="hidden" style="width:100%;margin-top:10px"></audio>
        <div id="sp-result" style="text-align:left;margin-top:12px"></div>
        <p class="small muted">${best == null ? "Chưa làm bài này" : `Điểm tốt nhất: <b>${best}%</b>`}</p>
        ${SR ? "" : `<p class="error small">Trình duyệt này chưa hỗ trợ chấm giọng nói tự động. Hãy dùng Google Chrome hoặc Microsoft Edge trên máy tính.</p>`}
      </div>
    </div>`;
  $$(".topic-tabs button").forEach((b) => (b.onclick = () => { stopSpeakingSession(); S.topicIdx = +b.dataset.i; renderSpeaking(); }));
  $("#listen").onclick = () => speak(sp.sample, 0.85);
  $("#rec").onclick = () => (SP?.active ? finishRecording() : startRecording());

  async function startRecording() {
    if (!SR && !navigator.mediaDevices) return toast("Trình duyệt không hỗ trợ thu âm.");
    const finals = []; const confs = []; let interim = "";
    SP = { active: true, finals, confs, start: Date.now() };
    try {
      SP.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      SP.mr = new MediaRecorder(SP.stream);
      SP.mr.ondataavailable = (e) => chunks.push(e.data);
      SP.mr.onstop = () => { const a = $("#playback"); if (a) { a.src = URL.createObjectURL(new Blob(chunks, { type: SP?.mr?.mimeType || "audio/webm" })); a.classList.remove("hidden"); } };
      SP.mr.start();
    } catch (e) { stopSpeakingSession(); return toast("Không mở được micro. Hãy cho phép web dùng micro rồi thử lại."); }
    if (SR) {
      const rec = new SR(); SP.rec = rec;
      rec.lang = "en-US"; rec.continuous = true; rec.interimResults = true;
      rec.onresult = (e) => {
        interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) { finals.push(r[0].transcript.trim()); if (r[0].confidence) confs.push(r[0].confidence); } else interim += r[0].transcript;
        }
        const text = (finals.join(" ") + " " + interim).trim();
        $("#tr").textContent = text || "…";
        const sc = scoreSpeech(text, sp.keywords, []);
        $$("#kws .kw").forEach((k) => k.classList.toggle("hit", sc.hits.includes(k.dataset.k)));
      };
      rec.onerror = (e) => { if (e.error === "not-allowed") toast("Hãy cho phép dùng micro."); };
      rec.onend = () => { if (SP?.active) try { rec.start(); } catch {} }; // Chrome tự dừng khi im lặng – khởi động lại
      rec.start();
    }
    $("#rec").classList.add("on"); $("#rec").textContent = "⏹";
    SP.timer = setInterval(() => { const s = Math.round((Date.now() - SP.start) / 1000); $("#rec-status").textContent = `Đang thu… ${s}s (bấm ⏹ để dừng)`; if (s >= 120) finishRecording(); }, 500);
  }

  async function finishRecording() {
    if (!SP) return;
    const s = SP; s.active = false;
    clearInterval(s.timer);
    try { s.rec?.stop(); } catch {}
    try { s.mr?.state === "recording" && s.mr.stop(); } catch {}
    $("#rec").classList.remove("on"); $("#rec").textContent = "🎙️"; $("#rec-status").textContent = "Đang chấm điểm…";
    await new Promise((r) => setTimeout(r, 900)); // chờ kết quả nhận dạng cuối
    s.stream?.getTracks().forEach((t) => t.stop());
    SP = null;
    const text = s.finals.join(" ").trim() || $("#tr").textContent.replace("…", "").replace("Lời bạn nói sẽ hiện ở đây", "").trim();
    const sc = scoreSpeech(text, sp.keywords, s.confs);
    $$("#kws .kw").forEach((k) => k.classList.toggle("hit", sc.hits.includes(k.dataset.k)));
    $("#rec-status").textContent = "Xong! Nghe lại bản thu bên dưới.";
    if (!sc.count) { $("#sp-result").innerHTML = `<p class="error">Chưa nghe được lời nào 😅 Hãy nói to, rõ hơn và thử lại nhé.</p>`; return; }
    const prev = await recordScore(key, sc.score);
    let info; try { S.board = await loadBoard(); info = myRankInfo(S.board); } catch { info = { rank: 99, gap: 0 }; }
    const bar = (label, val) => `<div>${label} <span class="small muted">${Math.round(val * 100)}%</span><div class="bar"><i style="width:${val * 100}%"></i></div></div>`;
    $("#sp-result").innerHTML = `
      <div class="center"><div class="score" style="font-size:48px;font-weight:800;color:var(--sun-dark)">${sc.score}%</div>
      <b>${sc.score >= CONFIG.PASS_SCORE ? "✅ ĐẠT" : "Chưa đạt – thử lại nhé"}</b>${sc.score > prev && prev >= 0 ? " · 🎉 Kỷ lục mới!" : ""}</div>
      <div class="score-bars">
        ${bar(`🔑 Dùng từ khoá (${sc.hits.length}/${Math.min(5, sp.keywords.length)})`, sc.kw)}
        ${bar(`🗣️ Độ dài (${sc.count} từ / 25)`, sc.len)}
        ${bar("🎯 Độ rõ phát âm", sc.conf)}
      </div>
      <p>${esc(resultCheer(sc.score, info))}</p>`;
  }
}

// =====================================================================
//  Bảng thi đua
// =====================================================================
async function renderBoard(wid = weekIdOf()) {
  const v = $("#view");
  v.innerHTML = `<div class="card"><p>Đang tải bảng xếp hạng…</p></div>`;
  const weeks = [...Array(6)].map((_, i) => weekIdOf(new Date(Date.now() - i * 7 * DAY_MS)));
  let rows;
  try { rows = await loadBoard(wid); if (wid === weekIdOf()) S.board = rows; } catch (e) { v.innerHTML = `<div class="card error">Không tải được bảng xếp hạng: ${esc(e.message)}</div>`; return; }
  const fmtWeek = (w) => { const d = parseYmd(w); const e = new Date(d.getTime() + 6 * DAY_MS); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} – ${pad(e.getDate())}/${pad(e.getMonth() + 1)}`; };
  const top = rows.slice(0, 3);
  const pod = (r, place) => r ? `<div class="p p${place}">${avatar(r)}<div><b>${esc(firstName(r.name))}</b></div><div class="small">${r.total} điểm</div><div class="block">${place}</div></div>` : `<div class="p p${place}"><div class="muted small">Còn trống</div><div class="block">${place}</div></div>`;
  const isCur = wid === weekIdOf();
  const info = isCur ? myRankInfo(rows) : null;

  // Lịch sử top 3 các tuần trước
  const hist = await Promise.all(weeks.slice(1).map(async (w) => { try { return [w, (await loadBoard(w)).slice(0, 3)]; } catch { return [w, []]; } }));

  v.innerHTML = `
    <div class="card">
      <div class="row"><h2 style="margin:0">🏆 Bảng thi đua</h2><span class="spacer"></span>
        <select id="wk">${weeks.map((w, i) => `<option value="${w}" ${w === wid ? "selected" : ""}>${i === 0 ? "Tuần này" : "Tuần"} ${fmtWeek(w)} · ${TOPICS[topicIndexForWeek(w)].icon} ${TOPICS[topicIndexForWeek(w)].name}</option>`).join("")}</select></div>
      <div class="podium">${pod(top[1], 2)}${pod(top[0], 1)}${pod(top[2], 3)}</div>
      ${info ? `<div class="card cheer" style="box-shadow:none;margin-bottom:14px"><b>Góc của ${esc(firstName(S.user.name))}:</b> ${esc(cheerMessage(info, "board"))}</div>` : ""}
      <div style="overflow-x:auto"><table>
        <thead><tr><th>#</th><th>Thành viên</th><th>Chất lượng</th><th>Thời gian</th><th>Số ngày học</th><th>Hệ số</th><th>Tổng</th></tr></thead>
        <tbody>${rows.map((r, i) => `<tr class="${r.uid === S.user.uid ? "me" : ""}">
          <td>${["🥇", "🥈", "🥉"][i] || i + 1}</td>
          <td>${avatar(r, "sm")} ${esc(r.name)}</td>
          <td>${r.quality}</td><td>${r.minutes} phút</td><td>${r.days} ngày${r.full ? " ✅" : ""}</td>
          <td>×${r.mult.toFixed(2)}</td><td><b>${r.total}</b></td></tr>`).join("") || `<tr><td colspan="7" class="muted">Chưa có ai học tuần này – hãy là người đầu tiên!</td></tr>`}</tbody>
      </table></div>
      <p class="small muted">Tổng = (Điểm chất lượng + Điểm thời gian) × Hệ số. Điểm chất lượng = tổng điểm cao nhất mỗi bài (0–100). Điểm thời gian = 1 điểm/phút (tối đa ${CONFIG.TIME_POINTS_CAP}).
      Hệ số = 1 + ${Math.round(CONFIG.DAY_BONUS * 100)}% cho mỗi ngày có học + ${Math.round(CONFIG.FULL_WEEK_BONUS * 100)}% nếu làm đạt đủ 9 bài của topic tuần gồm 8 bài từ vựng + Speaking (✅).</p>
    </div>
    <div class="card" style="margin-top:16px">
      <h3>📜 Top 3 các tuần trước</h3>
      ${hist.map(([w, t3]) => `<div class="history-week"><b>${fmtWeek(w)}</b> · ${TOPICS[topicIndexForWeek(w)].name}: ${t3.length ? t3.map((r, i) => `${["🥇", "🥈", "🥉"][i]} ${esc(r.name)} (${r.total})`).join(" &nbsp; ") : '<span class="muted">chưa có dữ liệu</span>'}</div>`).join("")}
    </div>`;
  $("#wk").onchange = (e) => renderBoard(e.target.value);
}

// =====================================================================
//  Khởi động
// =====================================================================
async function main() {
  $$(".site-name").forEach((el) => (el.textContent = CONFIG.SITE_NAME));
  document.title = `${CONFIG.SITE_NAME} – Học tiếng Anh theo topic`;
  try { S.be = isDemo ? demoBackend() : await firebaseBackend(); }
  catch (e) { $("#loading").textContent = "Không kết nối được Firebase: " + e.message; return; }
  if (S.be.demo) $("#demo-login").classList.remove("hidden");

  $("#btn-login").onclick = async () => {
    $("#login-error").textContent = "";
    try { await S.be.signIn($("#demo-name")?.value); }
    catch (e) { $("#login-error").textContent = "Đăng nhập không thành công: " + (e.code || e.message); }
  };
  $("#btn-logout").onclick = () => { stopSpeakingSession(); scheduleSave(true); S.be.signOut(); };
  $$("[data-go]").forEach((b) => (b.onclick = () => go(b.dataset.go)));

  S.be.onAuth(async (u) => {
    $("#loading").classList.add("hidden");
    S.user = u; S.me = null; S.board = null;
    if (!u) { $("#app").classList.add("hidden"); $("#login-screen").classList.remove("hidden"); return; }
    $("#login-screen").classList.add("hidden");
    $("#loading").classList.remove("hidden");
    try { await ensureWeek(); } catch (e) { console.error(e); toast("Lỗi tải dữ liệu: " + e.message); S.me = newWeekly(); }
    $("#loading").classList.add("hidden");
    $("#app").classList.remove("hidden");
    $("#user-name").textContent = u.name;
    const ph = $("#user-photo"); ph.src = u.photo || ""; ph.referrerPolicy = "no-referrer"; ph.classList.toggle("hidden", !u.photo);
    S.topicIdx = topicIndexForWeek(weekIdOf());
    go("home");
    checkReminders();
  });

  startTimeTracker();
  setInterval(checkReminders, 60000);
  window.addEventListener("beforeunload", () => { if (S.me) scheduleSave(true); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && S.me) scheduleSave(true); });
}
main();
