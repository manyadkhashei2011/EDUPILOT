const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const QUESTION_IDS = [1, 9, 2, 22, 15, 21, 25, 33, 35, 5, 34, 36, 51, 58, 52, 41, 46, 29, 61, 63];
const QUESTIONS = (window.EDUPILOT_QUESTIONS || []).filter(q => QUESTION_IDS.includes(q.id)).sort((a,b) => QUESTION_IDS.indexOf(a.id)-QUESTION_IDS.indexOf(b.id));
const QUESTION_COUNT = 20;
function getAdaptiveQuestions() {
  const qs = QUESTIONS.map(q => ({...q, options: q.options ? [...q.options] : undefined}));
  const grade = answer(1, "پایه تحصیلی‌ات");
  const goal = answer(9, "");
  const focusSubject = answer(2, "");
  const weakSubject = answer(22, "");
  const dailyHours = answer(33, "");
  const returnTime = answer(5, "");
  const focusTime = answer(36, "");
  const find = id => qs.find(q => q.id === id);
  const gradeSubjects = {
    "هفتم": ["ریاضی", "علوم", "فارسی", "مطالعات اجتماعی", "عربی", "زبان انگلیسی", "قرآن و پیام‌های آسمان"],
    "هشتم": ["ریاضی", "علوم", "فارسی", "مطالعات اجتماعی", "عربی", "زبان انگلیسی", "کار و فناوری"],
    "نهم": ["ریاضی", "علوم", "فارسی", "مطالعات اجتماعی", "عربی", "زبان انگلیسی", "آمادگی دفاعی"],
    "دهم": ["ریاضی", "فیزیک", "شیمی", "زیست‌شناسی", "ادبیات فارسی", "عربی", "دین و زندگی"],
    "یازدهم": ["ریاضی", "فیزیک", "شیمی", "زیست‌شناسی", "ادبیات فارسی", "عربی", "دین و زندگی"],
    "دوازدهم": ["ریاضی", "فیزیک", "شیمی", "زیست‌شناسی", "ادبیات فارسی", "عربی", "دین و زندگی"]
  };
  const qGoal=find(9), qSubject=find(2), qWeak=find(22), qPriority=find(15), qStrong=find(21), qDifficulty=find(25);
  if(qGoal) {
    qGoal.text = `با توجه به اینکه پایه ${grade} هستی، مهم‌ترین هدف فعلی‌ات چیست؟`;
    qGoal.options = ["بهبود نمره‌ها و معدل", "آمادگی برای امتحانات مدرسه", ...(grade==="هفتم"||grade==="هشتم"||grade==="نهم" ? ["آمادگی آزمون تیزهوشان", "قوی‌کردن پایه درسی"] : ["آمادگی کنکور", "آمادگی آزمون‌های آزمایشی"]), "ترکیبی از این هدف‌ها"];
  }
  const isHighSchool = ["دهم","یازدهم","دوازدهم"].includes(grade);
  const trackSubjects = {
    "ریاضی و فیزیک": ["ریاضی","حسابان","هندسه","گسسته","فیزیک","شیمی"],
    "علوم تجربی": ["زیست‌شناسی","شیمی","فیزیک","ریاضی","زمین‌شناسی"],
    "علوم انسانی": ["ادبیات فارسی","عربی","فلسفه و منطق","تاریخ","جغرافیا","اقتصاد","ریاضی و آمار"],
    "فنی‌وحرفه‌ای / کاردانش": ["درس‌های تخصصی رشته","ریاضی","فیزیک","دانش فنی","کارگاه"]
  };
  if(qSubject) {
    qSubject.category="شناخت مسیر تحصیلی";
    if(isHighSchool) {
      qSubject.text=`چون پایه ${grade} هستی، در کدام رشته تحصیل می‌کنی؟ سؤال بعدی را بر اساس همین انتخاب از درس‌های همان رشته می‌پرسم.`;
      qSubject.kind="choice";
      qSubject.options=Object.keys(trackSubjects);
    } else {
      qSubject.text = goal.includes("تیزهوشان")
        ? `برای هدف تیزهوشان در پایه ${grade}، کدام درس را باید بیشتر تقویت کنیم؟`
        : `برای رسیدن به هدف «${goal || "پیشرفت درسی"}»، کدام درس در پایه ${grade} برایت مهم‌تر است؟`;
      qSubject.kind="choice";
      qSubject.options=gradeSubjects[grade] || ["ریاضی","علوم","فارسی","زبان انگلیسی","درس دیگر"];
    }
  }
  if(qWeak) {
    const relevantSubjects = isHighSchool ? (trackSubjects[focusSubject] || gradeSubjects[grade] || []) : (gradeSubjects[grade] || []);
    qWeak.text = isHighSchool
      ? `در رشته «${focusSubject || "انتخاب‌شده"}» کدام درس بیشترین نیاز به تقویت دارد؟`
      : `در کنار اولویت «${focusSubject || "درس انتخابی"}»، کدام درس پایه ${grade} برایت دشوارتر است؟`;
    qWeak.kind="choice";
    qWeak.options=relevantSubjects.filter(s=>s!==focusSubject).concat(["چند درس به یک اندازه"]);
  }
  if(qPriority) {
    qPriority.text = weakSubject && weakSubject!=="چند درس به یک اندازه"
      ? `در درس «${weakSubject}» دقیقاً کدام بخش برایت اولویت بیشتری دارد؟ (مثلاً حل مسئله، قواعد، لغت یا مفاهیم)`
      : `از بین درس‌هایی که گفتی، کدام درس را باید زودتر در برنامه قرار دهیم؟`;
    qPriority.kind="text";
  }
  if(qStrong) {
    qStrong.text=`در پایه ${grade} کدام درس را بهتر از بقیه بلدی و می‌توانی با مرور کوتاه حفظش کنی؟`;
  }
  if(qDifficulty) {
    qDifficulty.text=weakSubject && weakSubject!=="چند درس به یک اندازه"
      ? `در «${weakSubject}» بیشتر با چه چیزی مشکل داری؟`
      : "در درس‌های دشوارترت بیشتر با چه نوع مشکلی روبه‌رو می‌شوی؟";
    qDifficulty.kind="choice";
    qDifficulty.options=["متوجه مفهوم درس نمی‌شوم","مثال را می‌فهمم اما در حل تمرین گیر می‌کنم","اشتباه محاسباتی یا بی‌دقتی دارم","مطالب را زود فراموش می‌کنم","مدیریت زمان و حل سؤال برایم دشوار است"];
  }
  const q33=find(33), q35=find(35), q5=find(5), q34=find(34), q36=find(36);
  if(q33) q33.text=`با توجه به هدف «${goal || "پیشرفت درسی"}»، واقع‌بینانه در روزهای مدرسه چند ساعت می‌توانی مطالعه کنی؟`;
  if(q35) q35.text=`گفتی روزهای مدرسه ${dailyHours || "چند"} ساعت وقت داری؛ در روزهای تعطیل چند ساعت می‌توانی درس بخوانی؟`;
  if(q5) q5.text=`برای اینکه برنامه با مدرسه‌ات تداخل نداشته باشد، در پایه ${grade} معمولاً چه ساعتی به خانه می‌رسی؟ (مثلاً ۱۴:۳۰)`;
  if(q34) q34.text=`با توجه به ساعت برگشتت (${returnTime || "نامشخص"}), کدام بازه برای شروع مطالعه مناسب‌تر است؟`;
  if(q36) q36.text=`با توجه به انتخابت (${answer(34,"زمان دلخواه")})، معمولاً چه بازه‌ای تمرکز بهتری داری؟ (مثلاً ۱۷ تا ۲۰)`;
  const q51=find(51), q58=find(58), q52=find(52), q41=find(41), q46=find(46), q29=find(29), q61=find(61), q63=find(63);
  if(q51) q51.text=`در بازه ${focusTime || "تمرکز دلخواهت"} چند دقیقه می‌توانی پیوسته و باکیفیت مطالعه کنی؟`;
  if(q58) q58.text=`بعد از حدود ${answer(51,"مدتی")} دقیقه مطالعه، چند دقیقه استراحت برایت مناسب است؟`;
  if(q52) q52.text=`برای اینکه همان زمان تمرکزت حفظ شود، مهم‌ترین عامل حواس‌پرتی تو چیست؟`;
  if(q41) q41.text=`برای یادگیری مبحثی که در «${weakSubject || "درس دشوار"}» سختت است، کدام روش بیشتر کمکت می‌کند؟`;
  if(q46) q46.text=goal.includes("کنکور")||goal.includes("آزمون") ? "برای هدف آزمونی‌ات، چه نوع تمرینی را بیشتر لازم داری؟" : "برای امتحان‌های مدرسه، چه نوع تمرینی بیشتر به کارت می‌آید؟";
  if(q29) q29.text=`با توجه به اینکه می‌خواهی روی «${weakSubject || "درس‌های دشوار"}» کار کنی، مرور درس‌های قبلی را چطور انجام می‌دهی؟`;
  if(q61) q61.text=goal.includes("امتحان") ? "امتحان مهم بعدی‌ات چه تاریخی است؟ (شمسی؛ اگر مشخص نیست بنویس «فعلاً مشخص نیست»)" : "نزدیک‌ترین آزمون یا امتحان مهمت چه تاریخی است؟ (شمسی؛ اگر نداری بنویس «فعلاً مشخص نیست»)";
  if(q63) q63.text=`با توجه به اولویت «${focusSubject || weakSubject || "درس انتخابی"}»، کدام فصل‌ها یا مباحث را هنوز نخوانده‌ای یا نیاز به جبران دارند؟`;
  return qs;
}
const STORAGE_KEY = "edupilot-static-v1";
let activeView = "chat";
let toastTimer = null;
let currentUser = null;
const EDUPILOT_CODE_ONLY_MODE = true;
let currentAccess = null;
let premiumReturnView = null;
async function accessRequest(path, payload) {
  const response = await fetch(path, { method: payload ? "POST" : "GET", headers: payload ? {"Content-Type":"application/json"} : {}, credentials: "same-origin", body: payload ? JSON.stringify(payload) : undefined });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "ارتباط با سرور برقرار نشد.");
  return data;
}
async function refreshCodeAccess() {
  try {
    const data = await accessRequest("/api/access/me");
    currentAccess = data.access || null;
    const isPremium = !!currentAccess?.isPremium;
    appState.subscription = {
      status: isPremium ? "active" : "free",
      plan: currentAccess?.kind === "owner" ? "owner" : (currentAccess?.kind === "guest" ? "guest" : null),
      expiresAt: null
    };
    currentUser = null; // This edition deliberately has no user accounts.
    saveState();
  } catch (_) {
    currentUser = null;
    currentAccess = null;
    appState.subscription = { status: "free", plan: null, expiresAt: null };
    saveState();
  }
}
function renderCodeGate(message = "") {
  activeView = "access"; setTitle("ورود به EDUPILOT");
  const host = document.querySelector("#view-container");
  if (!host) return;
  host.innerHTML = `<section class="membership-hero"><div class="membership-hero-copy"><span class="section-kicker">EDUPILOT ACCESS</span><h2>به EDUPILOT<br><em>خوش آمدی.</em></h2><p>برای ورود، کد دسترسی خود را وارد کن. ساخت حساب کاربری لازم نیست.</p><div class="membership-trust-row"><span>✦ بدون ثبت‌نام</span><span>◷ ورود با کد</span><span>↗ دسترسی پریمیوم با کد ویژه</span></div></div><div class="membership-hero-art"><div class="membership-orbit orbit-one"></div><div class="membership-orbit orbit-two"></div><div class="membership-crown">✦</div><strong>EDU</strong><small>SMALL STEPS, BIG DREAMS</small></div></section><section class="panel account-auth-panel" style="max-width:720px;margin:28px auto"><div class="membership-section-head"><div><span class="section-kicker">ACCESS CODE</span><h2>کد ورود را وارد کن</h2><p>برای مشاهده طرح‌ها و ادامه فرایند خرید اشتراک، کد ورود عمومی را وارد کن.</p></div></div><form id="access-code-form" class="premium-code-form"><label for="access-code-input">کد دسترسی</label><div class="premium-code-row"><input id="access-code-input" name="code" autocomplete="off" maxlength="80" placeholder="کد را وارد کن..." required><button class="premium-cta" type="submit">ورود به سایت</button></div><p class="auth-status" id="access-code-status" role="status">${message}</p></form></section>`;
  document.querySelector("#access-code-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const status = document.querySelector("#access-code-status");
    const code = new FormData(event.currentTarget).get("code");
    status.textContent = "در حال بررسی کد...";
    try {
      const result = await accessRequest("/api/access", {code});
      currentAccess = result.access;
      const isPremium = !!currentAccess.isPremium;
      currentUser = { id: 0, name: currentAccess.kind === "owner" ? "مالک سایت" : (currentAccess.kind === "guest" ? "مهمان ویژه" : "کاربر"), isOwner: !!currentAccess.isOwner,
        subscription: { status: isPremium ? "active" : "free", plan: currentAccess.kind === "owner" ? "owner" : (currentAccess.kind === "guest" ? "guest" : null), expiresAt: null } };
      appState.subscription = currentUser.subscription; saveState();
      renderChat();
      notify(result.message || "دسترسی فعال شد.");
    } catch (error) { status.textContent = error.message; }
  });
}
async function authRequest(path, payload) {
  const response = await fetch(path, { method: payload ? "POST" : "GET", headers: payload ? {"Content-Type":"application/json"} : {}, credentials: "same-origin", body: payload ? JSON.stringify(payload) : undefined });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "ارتباط با سرور برقرار نشد.");
  return data;
}
async function refreshCurrentUser() {
  try {
    const data = await authRequest("/api/me"); currentUser = data.user || null;
    if (currentUser?.subscription) { appState.subscription = currentUser.subscription; saveState(); }
  } catch (_) { currentUser = null; }
}

function freshState() {
  return {
    currentIndex: 0, answers: {}, scores: {}, tasks: [], done: false, questionnaireVersion: 2, calendarMarks: {},
    exams: [], examTasks: [], examDailyMinutes: 120, examUnscheduled: 0,
    habits: [
      { id: "habit_review", title: "مرور کوتاه درس‌های امروز", custom: false },
      { id: "habit_focus", title: "یک نوبت مطالعه بدون حواس‌پرتی", custom: false },
      { id: "habit_prepare", title: "آماده‌کردن وسایل و برنامه فردا", custom: false }
    ],
    habitLog: {}, focusLog: {},
    selectedPlan: "monthly",
    subscription: { status: "free", plan: null, expiresAt: null },
    flashcards: [], quizQuestions: [], quizHistory: [], activeQuiz: null, quizLastResult: null
  };
}
function loadState() {
  try {
    let saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return freshState();
    delete saved.member; // Legacy account data is no longer used or retained.
    if (saved.questionnaireVersion !== 2) {
      saved = { ...saved, questionnaireVersion: 2, currentIndex: 0, answers: {}, done: false, tasks: [] };
    }
    return {
      ...freshState(), ...saved,
      answers: saved.answers || {}, scores: saved.scores || {}, tasks: saved.tasks || [], calendarMarks: saved.calendarMarks || {},
      exams: Array.isArray(saved.exams) ? saved.exams : [],
      examTasks: Array.isArray(saved.examTasks) ? saved.examTasks : [],
      examDailyMinutes: Number(saved.examDailyMinutes) || 120,
      habits: Array.isArray(saved.habits) && saved.habits.length ? saved.habits : freshState().habits,
      habitLog: saved.habitLog || {}, focusLog: saved.focusLog || {},
      selectedPlan: ["weekly", "monthly", "quarterly", "yearly", "lifetime"].includes(saved.selectedPlan) ? saved.selectedPlan : "monthly",
      subscription: saved.subscription && typeof saved.subscription === "object" ? saved.subscription : { status: "free", plan: null, expiresAt: null },
      flashcards: Array.isArray(saved.flashcards) ? saved.flashcards : [],
      quizQuestions: Array.isArray(saved.quizQuestions) ? saved.quizQuestions : [],
      quizHistory: Array.isArray(saved.quizHistory) ? saved.quizHistory : [],
      activeQuiz: saved.activeQuiz && typeof saved.activeQuiz === "object" ? saved.activeQuiz : null,
      quizLastResult: saved.quizLastResult || null
    };
  } catch (error) {
    console.warn("EDUPILOT local data could not be read:", error);
    return freshState();
  }
}
let appState = loadState();
let focusTimer = { mode: "focus", remaining: 25 * 60, total: 25 * 60, running: false };
let focusInterval = null;
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); window.EDUPILOT_SYNC?.push?.(appState); }
  catch (error) { notify("ذخیره‌سازی مرورگر در دسترس نیست؛ ممکن است پاسخ‌ها ماندگار نشوند."); }
}

function notify(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}
function setTitle(title) { $("#page-title").textContent = title; }
function setActiveNav(view) {
  $$(".nav-item").forEach(btn => btn.classList.toggle("active", btn.dataset.view === view));
}
function normalizeDigits(value) {
  return String(value ?? "").replace(/[۰-۹٠-٩]/g, ch => {
    const fa = "۰۱۲۳۴۵۶۷۸۹";
    const ar = "٠١٢٣٤٥٦٧٨٩";
    return String(fa.indexOf(ch) >= 0 ? fa.indexOf(ch) : ar.indexOf(ch));
  }).replace(/٫/g, ".").replace(/،/g, ",");
}
function answer(id, fallback = "") { return String(appState.answers[String(id)] ?? fallback).trim(); }
function numberFrom(value, fallback = null) {
  const match = normalizeDigits(value).match(/\d+(?:[.,]\d+)?/);
  if (!match) return fallback;
  const result = Number(match[0].replace(",", "."));
  return Number.isFinite(result) ? result : fallback;
}
function parseClock(value) {
  const match = normalizeDigits(value).match(/(?:^|\D)(\d{1,2})(?::(\d{2}))?(?!\d)/);
  if (!match) return null;
  const hour = Number(match[1]), minute = Number(match[2] || 0);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59 ? hour * 60 + minute : null;
}
function clockLabel(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
function todayDate() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}
function addDays(date, amount) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + amount);
  return result;
}
function dateISO(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function parseISO(value) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function gregorianToJalali(gDate) {
  const gy = gDate.getFullYear(), gm = gDate.getMonth() + 1, gd = gDate.getDate();
  const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd;
  for (let i = 0; i < gm - 1; i++) days += monthDays[i];
  const leap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
  if (gm > 2 && leap) days++;
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) { jy += Math.floor((days - 1) / 365); days = (days - 1) % 365; }
  let jm, jd;
  if (days < 186) { jm = 1 + Math.floor(days / 31); jd = 1 + days % 31; }
  else { jm = 7 + Math.floor((days - 186) / 30); jd = 1 + (days - 186) % 30; }
  return [jy, jm, jd];
}
function jalaliLabel(date) {
  const [y, m, d] = gregorianToJalali(date);
  return `${y}/${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}`;
}
function jalaliToGregorian(jy, jm, jd) {
  if (!(jm >= 1 && jm <= 12 && jd >= 1 && jd <= 31)) return null;
  jy -= 979;
  let jDays = 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4);
  jDays += jm <= 6 ? (jm - 1) * 31 : 186 + (jm - 7) * 30;
  jDays += jd - 1;
  let gDays = jDays + 79;
  let gy = 1600 + 400 * Math.floor(gDays / 146097);
  gDays %= 146097;
  let leap = true;
  if (gDays >= 36525) {
    gDays--;
    gy += 100 * Math.floor(gDays / 36524);
    gDays %= 36524;
    if (gDays >= 365) gDays++;
    else leap = false;
  }
  gy += 4 * Math.floor(gDays / 1461);
  gDays %= 1461;
  if (gDays >= 366) {
    leap = false;
    gDays--;
    gy += Math.floor(gDays / 365);
    gDays %= 365;
  }
  let gd = gDays + 1;
  const monthDays = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 1;
  while (gm <= 12 && gd > monthDays[gm]) { gd -= monthDays[gm]; gm++; }
  if (gm > 12) return null;
  return new Date(gy, gm - 1, gd);
}
function parseJalaliDate(value) {
  const match = normalizeDigits(value).match(/(?:^|\D)(14\d{2})[/-](\d{1,2})[/-](\d{1,2})(?!\d)/);
  if (!match) return null;
  return jalaliToGregorian(Number(match[1]), Number(match[2]), Number(match[3]));
}
function weekdayName(date) {
  return ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"][date.getDay()];
}
function startMinute() {
  const focus = answer(36);
  const focusTimes = normalizeDigits(focus).match(/\d{1,2}(?::\d{2})?/g) || [];
  if (focusTimes.length) {
    const parsed = parseClock(focusTimes[0]);
    if (parsed !== null) return parsed;
  }
  const schoolReturn = parseClock(answer(5));
  if (schoolReturn !== null) return Math.min(schoolReturn + 90, 21 * 60);
  if (answer(34) === "صبح") return 9 * 60;
  if (answer(34) === "شب") return 19 * 60;
  return 16 * 60;
}
function buildWeekPlan() {
  const scores = appState.scores || {};
  let dailyHours = numberFrom(answer(33), 2);
  let holidayHours = numberFrom(answer(35), Math.max(dailyHours, 2.5));
  dailyHours = Math.min(Math.max(dailyHours, 0.5), 8);
  holidayHours = Math.min(Math.max(holidayHours, 0.5), 8);
  const focusAnswer = numberFrom(answer(51), 40);
  const breakAnswer = numberFrom(answer(58), 10);
  const duration = Math.max(20, Math.min(Math.trunc(focusAnswer || 40), 60));
  const rest = Math.max(5, Math.min(Math.trunc(breakAnswer || 10), 20));

  let weak = answer(22, "درس نیازمند تقویت") || "درس نیازمند تقویت";
  const priorityDetail = answer(15, "");
  const trackNames = ["ریاضی و فیزیک","علوم تجربی","علوم انسانی","فنی‌وحرفه‌ای / کاردانش"];
  const selectedCourse = trackNames.includes(answer(2, "")) ? weak : (answer(2, "") || weak);
  const priority = priorityDetail ? `${weak} — ${priorityDetail}` : selectedCourse;
  const difficultyDetail = answer(25, "");
  const markLoss = difficultyDetail ? `${weak} — ${difficultyDetail}` : weak;
  if (answer(98).startsWith("بله") && Object.keys(scores).length) {
    const lowest = Object.entries(scores).sort((a, b) => Number(a[1]) - Number(b[1]))[0];
    if (Number(lowest[1]) < 14) weak = lowest[0];
  }
  const unstudied = answer(63);
  const goal = answer(9, "پیشرفت درسی");
  const grade = answer(1, "پایه تحصیلی");
  const strong = answer(21, "");
  const difficulty = answer(25, "");
  const distraction = answer(52, "");
  const revision = answer(29, "");
  const studyStyle = answer(46, "هر دو");
  const method = answer(41, "ترکیبی از روش‌ها");
  const examDate = parseJalaliDate(answer(61));
  const baseToday = todayDate();
  const daysToExam = examDate ? Math.round((examDate - baseToday) / 86400000) : null;
  let practice = studyStyle.includes("تستی") ? "حل تست و تحلیل گزینه‌ها" : studyStyle.includes("تشریحی") ? "حل تمرین تشریحی و نوشتن راه‌حل" : "تمرین ترکیبی تستی و تشریحی";
  let learn = method.includes("فیلم") ? "فیلم آموزشی + یادداشت نکات" : method.includes("درسنامه") ? "مطالعه درسنامه + حل مثال" : method.includes("تمرین") ? "یادگیری با مثال و تمرین مرحله‌ای" : "یادگیری مبحث + حل مثال";
  if (goal.includes("کنکور") || goal.includes("آزمون")) practice = "تمرین زمان‌دار و تحلیل پاسخ‌ها";
  if (difficulty.includes("مفهوم")) learn = "آموزش مفهومی از پایه + مثال ساده";
  else if (difficulty.includes("محاسبات") || difficulty.includes("بی‌دقتی")) practice = "تمرین دقت و بررسی مرحله‌به‌مرحله پاسخ‌ها";
  else if (difficulty.includes("فراموش")) learn += " + مرور فعال و فلش‌کارت";
  const gradeLabel = `پایه ${grade}`;
  const resourceLevel = answer(77);
  if (resourceLevel === "ساده و پایه") learn += " از منبع پایه";
  else if (resourceLevel === "پیشرفته") practice += " از منبع پیشرفته";
  const books = answer(71);
  if (books && !["هیچ‌کدام", "پاسخ داده نشد"].includes(books)) practice += ` (${books.slice(0, 45)})`;

  let baseBlocks = Math.max(1, Math.min(5, Math.floor((dailyHours * 60) / (duration + rest))));
  let holidayBlocks = Math.max(1, Math.min(5, Math.floor((holidayHours * 60) / (duration + rest))));
  if (answer(89) === "انعطاف‌پذیر") { baseBlocks = Math.max(1, baseBlocks - 1); holidayBlocks = Math.max(1, holidayBlocks - 1); }
  const begin = startMinute();
  const focusNumbers = normalizeDigits(answer(36)).match(/\d{1,2}(?::\d{2})?/g) || [];
  const endMinute = focusNumbers.length > 1 ? parseClock(focusNumbers[1]) : null;
  const tasks = [];
  for (let offset = 0; offset < 7; offset++) {
    const day = addDays(baseToday, offset);
    let count = [4, 5].includes(day.getDay()) ? holidayBlocks : baseBlocks; // پنجشنبه و جمعه
    if (offset === 6) count = Math.max(1, Math.min(count, 2));
    if (endMinute !== null && endMinute > begin) count = Math.min(count, Math.max(1, Math.floor((endMinute - begin + rest) / (duration + rest))));
    const titles = [`${learn}: ${weak}`];
    if (count >= 2) titles.push(`${practice}: ${priority}`);
    if (count >= 3 && selectedCourse && selectedCourse !== weak) titles.push(`تمرین تثبیتی هدف اصلی (${goal}): ${selectedCourse}`);
    if (count >= 3) titles.push(revision.includes("خیر") ? `مرور فعال و بازیابی از حافظه: ${markLoss}` : `مرور فاصله‌دار: ${markLoss}`);
    if (count >= 4) titles.push(strong ? `مرور کوتاه برای تثبیت درس قوی: ${strong}` : "تکالیف مدرسه و مرور درس‌های همان روز");
    if (count >= 5) titles.push(`تحلیل اشتباهات و تمرین تکمیلی: ${priority}`);
    if (unstudied && !["هیچ‌کدام", "هیچکدام", "ندارم", "پاسخ داده نشد"].includes(unstudied.toLowerCase())) {
      if ([0, 2, 4].includes(offset) && count >= 2) titles[1] = `مطالعه مبحث مطالعه‌نشده: ${unstudied.slice(0, 80)}`;
    }
    if (daysToExam !== null && daysToExam >= 0 && daysToExam <= 14) {
      const examTask = "جمع‌بندی امتحان نزدیک و مرور نکات مهم";
      if (titles.length < count) titles.push(examTask);
      else if (titles.length) titles[titles.length - 1] = examTask;
    }
    if (distraction && titles.length < count && offset % 2 === 0) titles.push(`جلسه مطالعه بدون عامل حواس‌پرتی: ${distraction}`);
    if (titles.length < count && offset % 3 === 1) titles.push(`تمرین هدفمند ${gradeLabel}: ${difficulty || weak}`);
    if (answer(67).startsWith("خیر") && titles.length < count) titles.push("تحلیل اشتباهات و ثبت نکات مهم");
    if (offset === 6) {
      titles.length = 0;
      titles.push("مرور سبک مطالب هفته");
      if (count > 1) titles.push(`رفع اشکال و آماده‌سازی هفته بعد: ${weak}`);
    }
    let minute = begin;
    titles.slice(0, count).forEach((title, index) => {
      const time = clockLabel(minute);
      const iso = dateISO(day);
      tasks.push({ id: `${iso}_${index}_${time}`, date: iso, date_label: jalaliLabel(day), weekday: weekdayName(day), time, title, duration, done: false });
      minute += duration + rest;
    });
  }
  return { tasks, meta: { duration, rest, dailyHours, holidayHours, baseBlocks, daysToExam, startTime: clockLabel(begin) } };
}
function createPlan() {
  const oldDone = new Map((appState.tasks || []).filter(t => t.done).map(t => [t.id, true]));
  const built = buildWeekPlan();
  appState.tasks = built.tasks.map(task => ({ ...task, done: Boolean(oldDone.get(task.id)) }));
  saveState();
  return built.meta;
}
function weeklyStats() {
  const today = todayDate();
  const start = addDays(today, -6);
  const tasks = appState.tasks.filter(task => {
    const date = parseISO(task.date);
    return date >= start && date <= today;
  });
  const completed = tasks.filter(task => task.done).length;
  return { total: tasks.length, completed, percent: tasks.length ? Math.round(completed * 100 / tasks.length) : 0 };
}
function profileProgress() {
  const grade = answer(1, "هنوز مشخص نشده") || "هنوز مشخص نشده";
  const progress = Math.round(appState.currentIndex * 100 / QUESTION_COUNT);
  const stats = weeklyStats();
  return `
    <div class="panel progress-card">
      <div class="card-title"><strong>پیشرفت شناخت تحصیلی</strong><small>${appState.done ? "تکمیل شد" : "در حال تکمیل"}</small></div>
      <div class="progress-number"><strong>${progress}٪</strong><span>از پرسش‌نامه</span></div>
      <div class="progress-track"><span style="width:${progress}%"></span></div>
      <div class="progress-foot"><span>پایه: ${escapeHTML(grade)}</span><span>${appState.currentIndex} از ${QUESTION_COUNT}</span></div>
      <div class="divider-line"></div>
      <div class="progress-foot"><span>کارهای انجام‌شده این هفته</span><strong>${stats.completed}/${stats.total}</strong></div>
    </div>`;
}
function quickActions() {
  return `
    <div class="panel quick-card">
      <div class="card-title"><strong>دسترسی سریع</strong><small>میان‌بُرها</small></div>
      <div class="quick-actions">
        <button class="quick-action" data-view="today"><span>◷</span> برنامه امروز <small>←</small></button>
        <button class="quick-action" data-view="week"><span>▦</span> برنامه هفتگی دستیار <small>←</small></button>
        <button class="quick-action" data-view="weeklybuilder"><span>🗓</span> سازنده برنامه هفتگی <small>←</small></button>
        <button class="quick-action" data-view="exams"><span>✎</span> برنامه امتحانات <small>←</small></button>
        <button class="quick-action" data-view="focus"><span>◉</span> اتاق تمرکز <small>←</small></button>
        <button class="quick-action" data-view="habits"><span>✧</span> پیگیری عادت‌ها <small>←</small></button>
        <button class="quick-action" data-view="report"><span>↗</span> گزارش پیشرفت <small>←</small></button>
      </div>
    </div>`;
}
function assistantMessage(text, extra = "") {
  return `<div class="message assistant"><div class="message-avatar">E</div><div class="message-body"><div class="message-meta">EDUPILOT · دستیار تحصیلی</div><div class="bubble">${extra}${escapeHTML(text).replace(/\n/g, "<br>")}</div></div></div>`;
}
function userMessage(text) {
  return `<div class="message user"><div class="message-avatar">ش</div><div class="message-body"><div class="message-meta">شما</div><div class="bubble">${escapeHTML(text)}</div></div></div>`;
}
function renderAnswerArea(question) {
  if (!question) return `<div class="answer-caption">در حال آماده‌سازی...</div>`;
  if (question.kind === "choice") {
    return `<div class="answer-caption">برای ادامه یکی از گزینه‌ها را انتخاب کن:</div><div class="option-grid">${question.options.map(option => `<button class="option-btn" data-answer="${escapeHTML(option)}">${escapeHTML(option)}</button>`).join("")}</div><div class="answer-bottom"><span class="helper-note">پاسخ‌ها برای ساخت برنامه شخصی استفاده می‌شوند.</span><button class="skip-btn" id="skip-question">رد کردن سؤال ←</button></div>`;
  }
  const isNumber = question.kind === "number";
  return `<div class="answer-caption">${isNumber ? "پاسخت را به‌صورت عدد وارد کن:" : "پاسخت را بنویس:"}</div><form class="answer-form" id="answer-form"><input class="answer-input" id="answer-input" ${isNumber ? 'inputmode="decimal"' : ""} maxlength="500" autocomplete="off" placeholder="${isNumber ? "مثلاً ۳ یا ۲٫۵" : "پاسخت را اینجا بنویس..."}" required><button class="send-btn" type="submit">ارسال پاسخ</button></form><div class="answer-bottom"><span class="helper-note">می‌توانی پاسخ را بعداً با بازسازی برنامه اصلاح کنی.</span><button class="skip-btn" id="skip-question">رد کردن سؤال ←</button></div>`;
}
function renderChat() {
  const questions = getAdaptiveQuestions();
  activeView = "chat"; setActiveNav("chat"); setTitle("گفت‌وگو با EDUPILOT");
  let messages = assistantMessage("سلام! من EDUPILOT هستم؛ دستیار برنامه‌ریزی تحصیلی تو. با ۲۰ سؤال مرحله‌ای که بر اساس جواب‌های قبلی تغییر می‌کنند، شرایط درسی‌ات را می‌شناسم و برنامه‌ای متناسب با پاسخ‌هایت می‌سازم.");
  questions.slice(0, appState.currentIndex).forEach((q, i) => {
    const value = appState.answers[String(q.id)];
    if (value !== undefined) {
      messages += assistantMessage(q.text, `<span class="question-tag">سؤال ${i + 1} از ${QUESTION_COUNT}</span><br>`);
      messages += userMessage(value);
    }
  });
  if (appState.done) {
    messages += assistantMessage("پروفایل تحصیلی‌ات آماده است! برنامه هفت‌روزه‌ات ساخته شده. از دکمه‌های پایین یا منوی کناری برای دیدن برنامه و گزارش پیشرفت استفاده کن.\n\nهر زمان خواستی می‌توانی برنامه را دوباره تنظیم کنی.");
  }
  const q = !appState.done ? questions[appState.currentIndex] : null;
  if (q) {
    messages += `<div class="message assistant"><div class="message-avatar">E</div><div class="message-body"><div class="message-meta">EDUPILOT · ${escapeHTML(q.category)}</div><div class="bubble"><span class="question-tag">سؤال ${appState.currentIndex + 1} از ${QUESTION_COUNT}</span><br>${escapeHTML(q.text)}<div class="question-progress"><span style="width:${Math.round(appState.currentIndex * 100 / QUESTION_COUNT)}%"></span></div></div></div></div>`;
  }
  const answerArea = appState.done ? `
    <div class="answer-caption">حالا می‌توانی از بخش‌های مختلف دستیار استفاده کنی.</div>
    <div class="option-grid"><button class="primary-btn" data-view="week">برنامه هفتگی</button><button class="secondary-btn" data-view="exams">برنامه امتحانات</button><button class="secondary-btn" data-view="focus">شروع تمرکز</button><button class="secondary-btn" data-view="today">برنامه امروز</button><button class="secondary-btn" data-view="report">گزارش پیشرفت</button><button class="secondary-btn" data-view="weeklybuilder">برنامه هفتگی من</button></div>` : renderAnswerArea(q);
  $("#view-container").innerHTML = `
    <div class="chat-layout">
      <section class="panel chat-panel">
        <div class="panel-head"><div class="bot-identity"><div class="bot-avatar">E</div><div><strong>دستیار EDUPILOT</strong><small>برنامه‌ریزی، پیگیری و پیشرفت تحصیلی</small></div></div><div class="live-label"><span class="status-pulse"></span> آماده</div></div>
        <div class="chat-messages" id="chat-messages">${messages}</div>
        <div class="answer-area" id="answer-area">${answerArea}</div>
      </section>
      <aside class="side-stack">
        <div class="welcome-card"><div class="welcome-kicker">YOUR STUDY COMPANION</div><h2>برنامه‌ریزی هوشمند،<br>قدم‌به‌قدم.</h2><p>هدف‌های بزرگ با قدم‌های کوچک و پیوسته ساخته می‌شوند. از همین‌جا شروع کن.</p></div>
        ${profileProgress()}
        ${quickActions()}
      </aside>
    </div>`;
  const messagesEl = $("#chat-messages");
  messagesEl.scrollTop = messagesEl.scrollHeight;
  bindAnswerControls();
}
function bindAnswerControls() {
  $$('[data-answer]').forEach(btn => btn.addEventListener("click", () => submitAnswer(btn.dataset.answer)));
  const form = $("#answer-form");
  if (form) form.addEventListener("submit", event => {
    event.preventDefault();
    const value = $("#answer-input").value.trim();
    if (value) submitAnswer(value);
  });
  const skip = $("#skip-question");
  if (skip) skip.addEventListener("click", skipQuestion);
}
function submitAnswer(value) {
  const question = getAdaptiveQuestions()[appState.currentIndex];
  if (!question || !String(value).trim()) return;
  appState.answers[String(question.id)] = String(value).trim();
  appState.currentIndex++;
  if (appState.currentIndex >= QUESTION_COUNT) {
    appState.currentIndex = QUESTION_COUNT;
    appState.done = true;
    createPlan();
    notify("پروفایل آماده شد؛ برنامه هفتگی‌ات ساخته شد.");
  }
  saveState();
  renderChat();
}
function skipQuestion() {
  appState.currentIndex++;
  if (appState.currentIndex >= QUESTION_COUNT) {
    appState.currentIndex = QUESTION_COUNT;
    appState.done = true;
    createPlan();
    notify("پروفایل آماده شد؛ برنامه هفتگی‌ات ساخته شد.");
  }
  saveState();
  renderChat();
}
function requireProfile() {
  if (!appState.done) {
    notify("برای استفاده از این بخش، ابتدا پرسش‌نامه را تکمیل کن.");
    renderChat();
    return false;
  }
  return true;
}
function taskCard(task) {
  return `<article class="task-card ${task.done ? "completed" : ""}"><button class="task-check ${task.done ? "done" : ""}" data-task-done="${escapeHTML(task.id)}" aria-label="ثبت انجام وظیفه">✓</button><div class="task-main"><strong>${escapeHTML(task.title)}</strong><small>${task.duration} دقیقه مطالعه · ${escapeHTML(task.weekday)} ${escapeHTML(task.date_label)}</small></div><span class="task-time">${escapeHTML(task.time || "—")}</span></article>`;
}
function renderToday() {
  if (!requireProfile()) return;
  activeView = "today"; setActiveNav("today"); setTitle("برنامه امروز");
  const today = dateISO(todayDate());
  const tasks = appState.tasks.filter(task => task.date === today);
  $("#view-container").innerHTML = `
    <div class="view-heading"><div><h2>امروز چه چیزی در پیش داری؟</h2><p>قدم‌های کوچک امروز، نتیجه‌های بزرگ فردا را می‌سازند.</p></div><span class="date-pill">${jalaliLabel(todayDate())}</span></div>
    ${tasks.length ? `<div class="task-list">${tasks.map(taskCard).join("")}</div>` : `<div class="empty-state"><div class="empty-icon">✧</div><h3>برای امروز برنامه‌ای ثبت نشده</h3><p>می‌توانی برنامه هفتگی را دوباره بسازی تا وظایف روزهای آینده آماده شوند.</p><button class="primary-btn" id="replan-btn">ساخت برنامه هفتگی</button></div>`}
    <div style="margin-top:18px;display:flex;justify-content:flex-start;gap:8px"><button class="secondary-btn" data-view="week">مشاهده کل هفته</button></div>`;
  bindTaskButtons();
  const replan = $("#replan-btn"); if (replan) replan.addEventListener("click", replanPlan);
}

function renderWeek() {
  if (!requireProfile()) return;
  activeView = "week"; setActiveNav("week"); setTitle("برنامه هفتگی دستیار");
  const groups = new Map();
  appState.tasks.forEach(task => {
    if (!groups.has(task.date)) groups.set(task.date, []);
    groups.get(task.date).push(task);
  });
  const rows = [...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,tasks]) => tasks.map(task => {
    const start = parseClock(task.time) ?? 16*60;
    const end = start + Number(task.duration || 40);
    const subject = task.title.includes(":") ? task.title.split(":").slice(1).join(":").trim() : (answer(2,"درس") || "درس");
    const activity = task.title.includes(":") ? task.title.split(":")[0].trim() : task.title;
    return `<tr class="${task.done?"weekly-row-done":""}">
      <td><span class="weekly-day-name">${escapeHTML(task.weekday)}</span><small>${escapeHTML(task.date_label)}</small></td>
      <td class="weekly-time">${clockLabel(start)} تا ${clockLabel(end)}</td>
      <td><strong>${escapeHTML(subject)}</strong></td>
      <td>${escapeHTML(activity)}</td>
      <td><button type="button" class="weekly-done-btn ${task.done?"is-done":""}" data-week-task="${escapeHTML(task.id)}">${task.done?"انجام شد":"ثبت انجام"}</button></td>
    </tr>`;
  }).join("")).join("");
  $("#view-container").innerHTML = `
    <div class="view-heading"><div><h2>برنامه هفتگی دستیار</h2><p>برنامه‌ی هفت روز آینده به‌صورت جدول؛ زمان، روز، درس و فعالیت هر نوبت مشخص است.</p></div><button class="primary-btn" id="replan-btn">بازسازی برنامه</button></div>
    ${rows ? `<section class="panel weekly-table-panel"><div class="weekly-table-wrap"><table class="weekly-plan-table"><thead><tr><th>روز</th><th>بازه زمانی انجام</th><th>نام درس</th><th>فعالیت موردنیاز</th><th>وضعیت</th></tr></thead><tbody>${rows}</tbody></table></div></section>` : `<div class="empty-state"><div class="empty-icon">▦</div><h3>هنوز برنامه‌ای ساخته نشده</h3><p>ابتدا پرسش‌نامه را تکمیل کن یا برنامه را دوباره بساز.</p><button class="primary-btn" data-view="chat">رفتن به ساخت برنامه</button></div>`}`;
  const replan = $("#replan-btn"); if (replan) replan.addEventListener("click", replanPlan);
  $$("[data-week-task]").forEach(btn=>btn.addEventListener("click",()=>{
    const task=appState.tasks.find(item=>item.id===btn.dataset.weekTask); if(!task)return;
    task.done=!task.done; saveState(); renderWeek();
  }));
}

function renderReport() {
  if (!requireProfile()) return;
  activeView = "report"; setActiveNav("report"); setTitle("گزارش پیشرفت");
  const stats = weeklyStats();
  const scores = Object.entries(appState.scores || {});
  $("#view-container").innerHTML = `
    <div class="view-heading"><div><h2>مسیر پیشرفت تو</h2><p>نگاهی به کارهایی که در هفت روز اخیر ثبت کرده‌ای.</p></div><span class="date-pill">تا ${jalaliLabel(todayDate())}</span></div>
    <div class="report-grid">
      <div class="metric-card"><div class="metric-label">کل وظایف ثبت‌شده</div><div class="metric-value">${stats.total}</div><div class="metric-note">در هفت روز اخیر</div></div>
      <div class="metric-card"><div class="metric-label">وظایف انجام‌شده</div><div class="metric-value">${stats.completed}</div><div class="metric-note">قدم‌های تکمیل‌شده</div></div>
      <div class="metric-card"><div class="metric-label">میزان پیشرفت</div><div class="metric-value">${stats.percent}٪</div><div class="metric-note">بر اساس وظایف ثبت‌شده</div></div>
    </div>
    <div class="report-lower">
      <section class="panel report-panel"><div class="card-title"><strong>نمای کلی پیشرفت</strong><small>۷ روز اخیر</small></div><div class="ring-wrap"><div class="progress-ring" style="--progress:${stats.percent}%"><div class="ring-center"><strong>${stats.percent}٪</strong><small>پیشرفت</small></div></div><div class="ring-description"><strong>${stats.total ? (stats.percent >= 75 ? "ریتم خوبی داری!" : "هر قدم ارزشمند است") : "شروع مسیر نزدیک است"}</strong><p>${stats.total ? `از ${stats.total} وظیفه، ${stats.completed} مورد را انجام داده‌ای. با حفظ تعادل و استراحت کافی ادامه بده.` : "بعد از ساخت برنامه و ثبت انجام وظایف، نمودار پیشرفتت اینجا نمایش داده می‌شود."}</p></div></div></section>
      <section class="panel report-panel"><div class="card-title"><strong>ثبت نمره درس</strong><small>از ۲۰</small></div><form class="score-form" id="score-form"><input id="score-subject" maxlength="80" placeholder="نام درس" required><input id="score-value" inputmode="decimal" placeholder="نمره" type="number" min="0" max="20" step="0.25" required><button class="primary-btn" type="submit">ثبت</button></form><div class="score-list">${scores.length ? scores.map(([subject, score]) => `<span class="score-chip">${escapeHTML(subject)}: ${escapeHTML(score)}</span>`).join("") : `<span class="metric-note">هنوز نمره‌ای ثبت نشده است.</span>`}</div></section>
    </div>`;
  $("#score-form").addEventListener("submit", submitScore);
}
function bindTaskButtons() {
  $$('[data-task-done]').forEach(btn => btn.addEventListener("click", () => {
    const task = appState.tasks.find(item => item.id === btn.dataset.taskDone);
    if (!task) return;
    task.done = true;
    saveState();
    notify("انجام وظیفه ثبت شد.");
    renderToday();
  }));
}
function replanPlan() {
  createPlan();
  notify("برنامه هفتگی بازسازی شد.");
  if (activeView === "today") renderToday(); else renderWeek();
}
function submitScore(event) {
  event.preventDefault();
  const subject = $("#score-subject").value.trim();
  const score = Number($("#score-value").value);
  if (!subject || !Number.isFinite(score) || score < 0 || score > 20) {
    notify("نام درس و نمره معتبر از ۰ تا ۲۰ را وارد کن.");
    return;
  }
  appState.scores[subject] = score;
  const shouldReplan = answer(98).startsWith("بله");
  if (shouldReplan) createPlan();
  saveState();
  notify(shouldReplan ? "نمره ثبت شد و برنامه هم به‌روزرسانی شد." : "نمره با موفقیت ثبت شد.");
  renderReport();
}
function daysBetween(start, end) {
  return Math.round((new Date(end.getFullYear(), end.getMonth(), end.getDate()) - new Date(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000);
}
function masteryLabel(value) {
  return value === "weak" ? "نیازمند تقویت" : value === "medium" ? "متوسط" : "خوب";
}
function importanceLabel(value) {
  return value === "high" ? "زیاد" : value === "low" ? "کم" : "معمولی";
}
function buildExamSchedule() {
  const today = todayDate();
  const dailyMinutes = Math.min(360, Math.max(60, Number(appState.examDailyMinutes) || 120));
  const candidates = [];
  const activeExams = appState.exams.filter(exam => daysBetween(today, parseISO(exam.date)) >= 1);
  activeExams.forEach(exam => {
    const examDate = parseISO(exam.date);
    const daysLeft = daysBetween(today, examDate);
    const priority = exam.importance === "high" ? 3 : exam.importance === "low" ? 1 : 2;
    const sessions = exam.mastery === "weak"
      ? [{ kind: "یادگیری مفهومی", duration: 40 }, { kind: "حل تمرین و نمونه‌سؤال", duration: 35 }, { kind: "مرور فعال و رفع اشکال", duration: 25 }]
      : exam.mastery === "medium"
        ? [{ kind: "مرور درس و نکته‌برداری", duration: 35 }, { kind: "حل تمرین و نمونه‌سؤال", duration: 30 }]
        : [{ kind: "یادآوری فعال و مرور نکات", duration: 25 }, { kind: "تمرین و خودآزمایی", duration: 25 }];
    (exam.topics || []).forEach((topic, topicIndex) => {
      sessions.forEach((session, sessionIndex) => {
        const offset = sessions.length === 1 || daysLeft <= 1 ? 0 : Math.round((sessionIndex / (sessions.length - 1)) * (daysLeft - 1));
        const preferred = addDays(today, offset);
        candidates.push({
          examId: exam.id, examSubject: exam.subject, examDate: exam.date,
          topic, kind: session.kind, duration: session.duration,
          preferredDate: dateISO(preferred), priority, daysLeft, topicIndex, sessionIndex
        });
      });
    });
    if (daysLeft >= 2) {
      candidates.push({
        examId: exam.id, examSubject: exam.subject, examDate: exam.date,
        topic: "همه مباحث", kind: "آزمون شبیه‌سازی و جمع‌بندی", duration: 40,
        preferredDate: dateISO(addDays(examDate, -1)), priority: priority + 1, daysLeft, topicIndex: 999, sessionIndex: 999
      });
    }
  });
  candidates.sort((a, b) => a.examDate.localeCompare(b.examDate) || a.preferredDate.localeCompare(b.preferredDate) || b.priority - a.priority || a.topicIndex - b.topicIndex);
  const remaining = new Map();
  const assigned = [];
  let unscheduled = 0;
  candidates.forEach(candidate => {
    const lastStudyDay = addDays(parseISO(candidate.examDate), -1);
    const preferred = parseISO(candidate.preferredDate);
    let chosen = null;
    // ابتدا روز پیشنهادی و روزهای بعد را بررسی کن؛ اگر جا نبود، به روزهای زودتر برگرد.
    for (let d = new Date(preferred); d <= lastStudyDay; d = addDays(d, 1)) {
      const key = dateISO(d);
      const left = remaining.has(key) ? remaining.get(key) : dailyMinutes;
      if (left >= candidate.duration) { chosen = key; remaining.set(key, left - candidate.duration); break; }
    }
    if (!chosen) {
      for (let d = today; d < preferred; d = addDays(d, 1)) {
        const key = dateISO(d);
        const left = remaining.has(key) ? remaining.get(key) : dailyMinutes;
        if (left >= candidate.duration) { chosen = key; remaining.set(key, left - candidate.duration); break; }
      }
    }
    if (!chosen) { unscheduled++; return; }
    assigned.push({ ...candidate, date: chosen, done: false });
  });
  const oldDone = new Map((appState.examTasks || []).filter(task => task.done).map(task => [task.id, true]));
  const perDay = new Map();
  assigned.sort((a, b) => a.date.localeCompare(b.date) || a.examDate.localeCompare(b.examDate) || b.priority - a.priority);
  const tasks = assigned.map((task, index) => {
    const minute = perDay.get(task.date) || (16 * 60);
    perDay.set(task.date, minute + task.duration + 10);
    const day = parseISO(task.date);
    const id = `${task.examId}_${task.date}_${task.topicIndex}_${task.sessionIndex}`;
    return {
      ...task, id, date_label: jalaliLabel(day), weekday: weekdayName(day),
      time: clockLabel(minute), done: Boolean(oldDone.get(id))
    };
  });
  appState.examUnscheduled = unscheduled;
  appState.examTasks = tasks;
  return tasks;
}
function renderExamPlanner() {
  activeView = "exams"; setActiveNav("exams"); setTitle("برنامه‌ریزی امتحانات");
  const today = todayDate();
  const exams = [...appState.exams].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = exams.filter(exam => daysBetween(today, parseISO(exam.date)) >= 0);
  const nextExam = upcoming[0];
  const tasks = [...(appState.examTasks || [])].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const done = tasks.filter(task => task.done).length;
  const grouped = new Map();
  tasks.forEach(task => { if (!grouped.has(task.date)) grouped.set(task.date, []); grouped.get(task.date).push(task); });
  const examCards = exams.length ? exams.map(exam => {
    const left = daysBetween(today, parseISO(exam.date));
    const label = left < 0 ? "گذشته" : left === 0 ? "امروز" : `${left} روز مانده`;
    return `<article class="exam-card"><div class="exam-card-top"><span class="exam-symbol">✎</span><span class="exam-countdown ${left <= 3 && left >= 0 ? "urgent" : ""}">${label}</span></div><h3>${escapeHTML(exam.subject)}</h3><p>${escapeHTML(exam.date_label)} · ${escapeHTML(masteryLabel(exam.mastery))} · اهمیت ${escapeHTML(importanceLabel(exam.importance))}</p><div class="topic-chips">${exam.topics.map(topic => `<span>${escapeHTML(topic)}</span>`).join("")}</div><button class="text-danger" data-exam-delete="${escapeHTML(exam.id)}">حذف امتحان</button></article>`;
  }).join("") : `<div class="empty-state"><div class="empty-icon">✎</div><h3>هنوز امتحانی اضافه نکرده‌ای</h3><p>اولین امتحانت را ثبت کن تا EDUPILOT برای مباحثش برنامه‌ی روزانه بسازد.</p></div>`;
  const scheduleCards = [...grouped.entries()].map(([date, dayTasks]) => `<section class="exam-day-card"><div class="exam-day-head"><div><strong>${escapeHTML(dayTasks[0].weekday)}</strong><small>${escapeHTML(dayTasks[0].date_label)}</small></div><span>${dayTasks.reduce((sum, task) => sum + task.duration, 0)} دقیقه</span></div>${dayTasks.map(task => `<article class="exam-task ${task.done ? "done" : ""}"><button class="task-check ${task.done ? "done" : ""}" data-exam-task-done="${escapeHTML(task.id)}" aria-label="ثبت انجام وظیفه">✓</button><div class="exam-task-copy"><strong>${escapeHTML(task.examSubject)} · ${escapeHTML(task.kind)}</strong><small>${escapeHTML(task.topic)} · ${task.duration} دقیقه · ${escapeHTML(task.time)}</small></div></article>`).join("")}</section>`).join("");
  const unscheduledNotice = appState.examUnscheduled ? `<div class="notice-card warning"><strong>نیاز به تنظیم ظرفیت مطالعه</strong><p>${appState.examUnscheduled} بخش از برنامه به دلیل کمبود زمان روزانه جا نشده است. زمان مطالعه روزانه را بیشتر کن یا تعداد مباحث را دقیق‌تر وارد کن.</p></div>` : "";
  $("#view-container").innerHTML = `
    <div class="exam-hero"><div><span class="section-kicker">EXAM COMMAND CENTER</span><h2>امتحاناتت را با برنامه جلو ببر.</h2><p>تاریخ امتحان و مباحث را وارد کن؛ برنامه‌ی مرور، تمرین و جمع‌بندی را دریافت کن.</p></div><div class="exam-hero-art"><span>✦</span><b>EXAM<br>READY</b></div></div>
    <div class="exam-stats"><div class="exam-stat"><small>امتحانات پیش‌رو</small><strong>${upcoming.length}</strong></div><div class="exam-stat"><small>جلسه‌های برنامه‌ریزی‌شده</small><strong>${tasks.length}</strong></div><div class="exam-stat"><small>جلسه‌های انجام‌شده</small><strong>${done}</strong></div><div class="exam-stat"><small>نزدیک‌ترین امتحان</small><strong>${nextExam ? `${Math.max(0, daysBetween(today, parseISO(nextExam.date)))} روز` : "—"}</strong></div></div>
    <div class="exam-layout">
      <section class="panel exam-form-panel"><div class="card-title"><strong>＋ افزودن امتحان جدید</strong><small>اطلاعات امتحان</small></div>
        <form id="exam-form" class="exam-form">
          <label>نام درس<input id="exam-subject" maxlength="70" placeholder="مثلاً زیست‌شناسی" required></label>
          <label>تاریخ امتحان (شمسی)<input id="exam-date" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۵" required></label>
          <div class="form-two"><label>میزان تسلط<select id="exam-mastery"><option value="weak">نیازمند تقویت</option><option value="medium" selected>متوسط</option><option value="good">خوب</option></select></label><label>اهمیت درس<select id="exam-importance"><option value="high">زیاد</option><option value="normal" selected>معمولی</option><option value="low">کم</option></select></label></div>
          <label>فصل‌ها و مباحث<textarea id="exam-topics" rows="4" maxlength="1200" placeholder="هر فصل یا مبحث را در یک خط بنویس؛ مثلاً:\nفصل اول: حرکت\nفصل دوم: نیرو\nحل نمونه‌سؤال‌های کتاب" required></textarea><small class="field-hint">هر خط به یک بخش مستقل برای مطالعه تبدیل می‌شود.</small></label>
          <label>حداکثر زمان مطالعه برای امتحانات در روز<input id="exam-daily-minutes" type="number" min="60" max="360" step="15" value="${escapeHTML(appState.examDailyMinutes)}"><small class="field-hint">بین ۶۰ تا ۳۶۰ دقیقه؛ زمان بین همه امتحانات تقسیم می‌شود.</small></label>
          <button class="primary-btn full-btn" type="submit">ساخت برنامه امتحان ✦</button>
        </form>
      </section>
      <section class="exam-side"><div class="card-title"><strong>تقویم امتحانات</strong><small>${exams.length} امتحان ثبت‌شده</small></div><div class="exam-list">${examCards}</div></section>
    </div>
    <div class="exam-schedule-head"><div><h2>نقشه‌ی مطالعه تا روز امتحان</h2><p>جلسه‌ها با توجه به زمان باقی‌مانده، تسلط و اهمیت درس چیده شده‌اند.</p></div>${exams.length ? `<button class="secondary-btn" id="exam-rebuild">↻ بازسازی برنامه</button>` : ""}</div>
    ${unscheduledNotice}
    ${scheduleCards ? `<div class="exam-schedule-grid">${scheduleCards}</div>` : `<div class="empty-state"><div class="empty-icon">▦</div><h3>برنامه امتحانی هنوز ساخته نشده</h3><p>بعد از ثبت امتحان و مباحث، برنامه‌ی اختصاصی اینجا نمایش داده می‌شود.</p></div>`}`;
  const form = $("#exam-form");
  if (form) form.addEventListener("submit", addExam);
  const rebuild = $("#exam-rebuild");
  if (rebuild) rebuild.addEventListener("click", () => { buildExamSchedule(); saveState(); renderExamPlanner(); notify("برنامه امتحانات به‌روزرسانی شد."); });
}
function addExam(event) {
  event.preventDefault();
  const subject = $("#exam-subject").value.trim();
  const date = parseJalaliDate($("#exam-date").value);
  const mastery = $("#exam-mastery").value;
  const importance = $("#exam-importance").value;
  const topics = $("#exam-topics").value.split(/[\n،,]+/).map(item => item.trim()).filter(Boolean).slice(0, 30);
  const dailyMinutes = Number($("#exam-daily-minutes").value);
  if (!subject || !date || !topics.length) { notify("نام درس، تاریخ شمسی معتبر و دست‌کم یک مبحث را وارد کن."); return; }
  if (daysBetween(todayDate(), date) < 1) { notify("تاریخ امتحان باید از فردا به بعد باشد."); return; }
  if (!Number.isFinite(dailyMinutes) || dailyMinutes < 60 || dailyMinutes > 360) { notify("زمان مطالعه روزانه باید بین ۶۰ تا ۳۶۰ دقیقه باشد."); return; }
  appState.examDailyMinutes = dailyMinutes;
  appState.exams.push({ id: `exam_${Date.now()}`, subject, date: dateISO(date), date_label: jalaliLabel(date), mastery, importance, topics });
  buildExamSchedule();
  saveState();
  renderExamPlanner();
  notify(`امتحان ${subject} اضافه شد و برنامه‌اش ساخته شد.`);
}
function removeExam(id) {
  const exam = appState.exams.find(item => item.id === id);
  if (!exam) return;
  if (!window.confirm(`امتحان «${exam.subject}» و برنامه‌ی مربوط به آن حذف شود؟`)) return;
  appState.exams = appState.exams.filter(item => item.id !== id);
  buildExamSchedule(); saveState(); renderExamPlanner(); notify("امتحان حذف شد.");
}
function toggleExamTask(id) {
  const task = appState.examTasks.find(item => item.id === id);
  if (!task) return;
  task.done = !task.done; saveState(); renderExamPlanner();
  notify(task.done ? "جلسه‌ی مطالعه تکمیل شد؛ آفرین!" : "وضعیت جلسه تغییر کرد.");
}
function habitStreak(habitId) {
  let cursor = todayDate();
  const todayLog = appState.habitLog[dateISO(cursor)] || {};
  if (!todayLog[habitId]) cursor = addDays(cursor, -1);
  let count = 0;
  for (let i = 0; i < 365; i++) {
    const log = appState.habitLog[dateISO(cursor)] || {};
    if (!log[habitId]) break;
    count++; cursor = addDays(cursor, -1);
  }
  return count;
}
function renderHabits() {
  activeView = "habits"; setActiveNav("habits"); setTitle("پیگیری عادت‌های مطالعه");
  const days = Array.from({ length: 7 }, (_, i) => addDays(todayDate(), i - 6));
  const todayKey = dateISO(todayDate());
  const totalToday = appState.habits.filter(habit => (appState.habitLog[todayKey] || {})[habit.id]).length;
  const habitRows = appState.habits.map(habit => {
    const streak = habitStreak(habit.id);
    return `<article class="habit-card"><div class="habit-main"><span class="habit-icon">✧</span><div><strong>${escapeHTML(habit.title)}</strong><small>${streak ? `${streak} روز پیوسته` : "امروز را شروع کن"}</small></div>${habit.custom ? `<button class="habit-remove" data-habit-remove="${escapeHTML(habit.id)}" aria-label="حذف عادت">×</button>` : ""}</div><div class="habit-week">${days.map(day => { const key = dateISO(day); const checked = Boolean((appState.habitLog[key] || {})[habit.id]); return `<button class="habit-day ${checked ? "checked" : ""} ${key === todayKey ? "is-today" : ""}" data-habit-toggle="${escapeHTML(habit.id)}" data-habit-date="${key}" title="${jalaliLabel(day)}">${checked ? "✓" : "·"}<small>${["ی","د","س","چ","پ","ج","ش"][day.getDay()]}</small></button>`; }).join("")}</div></article>`;
  }).join("");
  $("#view-container").innerHTML = `
    <div class="habit-hero"><div><span class="section-kicker">SMALL WINS EVERY DAY</span><h2>پیشرفت از تکرارهای کوچک ساخته می‌شود.</h2><p>عادت‌هایت را روزانه علامت بزن و روند پیوستگی‌ات را ببین.</p></div><div class="habit-score"><strong>${totalToday}/${appState.habits.length}</strong><small>عادت امروز</small></div></div>
    <div class="habit-progress"><div><strong>چک‌لیست امروز</strong><span>${jalaliLabel(todayDate())}</span></div><div class="progress-track"><span style="width:${appState.habits.length ? totalToday * 100 / appState.habits.length : 0}%"></span></div></div>
    <div class="habit-list">${habitRows || `<div class="empty-state">هنوز عادتی ثبت نشده است.</div>`}</div>
    <section class="panel habit-add-panel"><div><strong>یک عادت تازه اضافه کن</strong><p>مثلاً «۱۵ دقیقه مرور لغات» یا «حل ۵ مسئله ریاضی».</p></div><form id="habit-form"><input id="habit-title" maxlength="70" placeholder="نام عادت جدید..." required><button class="primary-btn" type="submit">＋ افزودن</button></form></section>`;
  const form = $("#habit-form");
  if (form) form.addEventListener("submit", event => {
    event.preventDefault(); const title = $("#habit-title").value.trim(); if (!title) return;
    if (appState.habits.some(h => h.title.toLowerCase() === title.toLowerCase())) { notify("این عادت قبلاً ثبت شده است."); return; }
    appState.habits.push({ id: `habit_${Date.now()}`, title, custom: true }); saveState(); renderHabits(); notify("عادت جدید اضافه شد.");
  });
}
function toggleHabit(id, date) {
  if (!appState.habits.some(habit => habit.id === id)) return;
  appState.habitLog[date] = appState.habitLog[date] || {};
  appState.habitLog[date][id] = !appState.habitLog[date][id];
  saveState(); renderHabits();
}
function removeHabit(id) {
  appState.habits = appState.habits.filter(habit => habit.id !== id || !habit.custom);
  Object.values(appState.habitLog).forEach(log => { delete log[id]; });
  saveState(); renderHabits(); notify("عادت حذف شد.");
}
function formatTimer(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
function updateFocusTimerUI() {
  const value = $("#focus-timer-value");
  if (value) value.textContent = formatTimer(focusTimer.remaining);
  const label = $("#focus-mode-label");
  if (label) label.textContent = focusTimer.mode === "focus" ? `زمان تمرکز${focusTimer.total > 25 * 60 ? ` · ${focusTimer.total / 60} دقیقه` : ""}` : "زمان استراحت";
  $$('[data-focus-mode]').forEach(btn => btn.classList.toggle("selected", btn.dataset.focusMode === focusTimer.mode));
  const start = $("#focus-start");
  if (start) start.textContent = focusTimer.running ? "توقف موقت" : "شروع";
  const ring = $("#focus-ring");
  if (ring) {
    const total = focusTimer.total || (focusTimer.mode === "focus" ? 25 * 60 : 5 * 60);
    ring.style.setProperty("--timer-progress", `${Math.max(0, Math.min(100, (1 - focusTimer.remaining / total) * 100))}%`);
    ring.classList.toggle("rest-mode", focusTimer.mode === "break");
  }
}
function setFocusMode(mode) {
  focusTimer.mode = mode; focusTimer.running = false;
  focusTimer.remaining = (mode === "focus" ? 25 : 5) * 60; focusTimer.total = focusTimer.remaining;
  if (focusInterval) { clearInterval(focusInterval); focusInterval = null; }
  updateFocusTimerUI();
}
function startFocusTimer() {
  if (focusTimer.running) {
    focusTimer.running = false; clearInterval(focusInterval); focusInterval = null; updateFocusTimerUI(); return;
  }
  focusTimer.running = true;
  focusInterval = setInterval(() => {
    focusTimer.remaining = Math.max(0, focusTimer.remaining - 1);
    updateFocusTimerUI();
    if (focusTimer.remaining <= 0) {
      focusTimer.running = false; clearInterval(focusInterval); focusInterval = null;
      if (focusTimer.mode === "focus") {
        const key = dateISO(todayDate()); appState.focusLog[key] = (appState.focusLog[key] || 0) + 1; saveState();
        setFocusMode("break"); notify("یک نوبت تمرکز تمام شد؛ ۵ دقیقه استراحت کن.");
      } else { setFocusMode("focus"); notify("استراحت تمام شد؛ هر وقت آماده‌ای دوباره شروع کن."); }
    }
  }, 1000);
  updateFocusTimerUI();
}
function resetFocusTimer() {
  focusTimer.running = false; if (focusInterval) clearInterval(focusInterval); focusInterval = null;
  focusTimer.remaining = focusTimer.total || (focusTimer.mode === "focus" ? 25 : 5) * 60; updateFocusTimerUI();
}
function renderFocus() {
  activeView = "focus"; setActiveNav("focus"); setTitle("اتاق تمرکز");
  const todaySessions = appState.focusLog[dateISO(todayDate())] || 0;
  $("#view-container").innerHTML = `
    <div class="focus-layout"><section class="panel focus-panel"><span class="section-kicker">DEEP WORK STUDIO</span><h2>فقط روی قدم بعدی تمرکز کن.</h2><p class="focus-subtitle">یک بازه‌ی کوتاه و باکیفیت بهتر از ساعت‌ها مطالعه‌ی پراکنده است.</p>
      <div class="timer-ring ${focusTimer.mode === "break" ? "rest-mode" : ""}" id="focus-ring"><div class="timer-inner"><small id="focus-mode-label">${focusTimer.mode === "focus" ? "زمان تمرکز" : "زمان استراحت"}</small><strong id="focus-timer-value">${formatTimer(focusTimer.remaining)}</strong><span>EDUPILOT FOCUS</span></div></div>
      <div class="timer-modes"><button class="${focusTimer.mode === "focus" ? "selected" : ""}" data-focus-mode="focus">تمرکز · ۲۵ دقیقه</button><button class="${focusTimer.mode === "break" ? "selected" : ""}" data-focus-mode="break">استراحت · ۵ دقیقه</button></div>
      <div class="timer-actions"><button class="primary-btn" id="focus-start">${focusTimer.running ? "توقف موقت" : "شروع"}</button><button class="secondary-btn" id="focus-reset">از نو</button></div>
      <div class="focus-presets"><span>شروع سریع:</span><button data-focus-duration="25">۲۵ دقیقه</button><button data-focus-duration="50">۵۰ دقیقه</button></div>
    </section><aside class="focus-aside"><div class="focus-aside-card streak-card"><span>✦</span><strong>${todaySessions}</strong><small>جلسه تمرکز تکمیل‌شده امروز</small></div><div class="focus-aside-card"><span>نکته‌ی تمرکز</span><h3>قبل از شروع، فقط یک هدف مشخص کن.</h3><p>کتاب، دفتر و ابزار لازم را آماده کن و اعلان‌های غیرضروری را کنار بگذار. در زمان استراحت کمی حرکت کن و آب بنوش.</p></div><div class="focus-aside-card"><span>ریتم پیشنهادی</span><div class="rhythm-row"><b>۲۵ دقیقه</b><i></i><b>۵ دقیقه</b></div><p>بعد از چند نوبت تمرکز، یک استراحت طولانی‌تر داشته باش.</p></div></aside></div>`;
  updateFocusTimerUI();
}
function setFocusDuration(minutes) {
  focusTimer.mode = "focus"; focusTimer.running = false;
  focusTimer.remaining = minutes * 60; focusTimer.total = focusTimer.remaining;
  if (focusInterval) { clearInterval(focusInterval); focusInterval = null; }
  updateFocusTimerUI();
  const mode = $("#focus-mode-label"); if (mode) mode.textContent = `زمان تمرکز · ${minutes} دقیقه`;
}


const PREMIUM_PLANS = {
  weekly: { title: "هفتگی", duration: "۷ روز", price: 200000, priceLabel: "۲۰۰٬۰۰۰", note: "برای شروع کوتاه‌مدت" },
  monthly: { title: "ماهانه", duration: "۳۰ روز", price: 600000, priceLabel: "۶۰۰٬۰۰۰", note: "انتخاب منعطف" },
  quarterly: { title: "سه‌ماهه", duration: "۹۰ روز", price: 1500000, priceLabel: "۱٬۵۰۰٬۰۰۰", note: "صرفه‌جویی نسبت به تمدید ماهانه", popular: true },
  yearly: { title: "سالانه", duration: "۳۶۵ روز", price: 4000000, priceLabel: "۴٬۰۰۰٬۰۰۰", note: "به‌صرفه‌ترین طرح" }
};
let revealedFlashcards = new Set();

function hasPremiumAccess() {
  const sub = appState.subscription || {};
  if (sub.status !== "active") return false;
  if (!sub.expiresAt) return true;
  const expiry = new Date(sub.expiresAt);
  return Number.isFinite(expiry.getTime()) && expiry.getTime() > Date.now();
}
function premiumGate(view, title, description) {
  if (EDUPILOT_CODE_ONLY_MODE) {
    if (hasPremiumAccess()) {
      activeView = view;
      setActiveNav(view);
      setTitle(title);
      return false;
    }
    premiumReturnView = view;
    renderMembership({ requireCode: true, returnView: view });
    return true;
  }
  if (!currentUser) { renderMembership({ requireLogin: true, returnView: view }); return true; }
  activeView = view;
  setActiveNav(view);
  setTitle(title);
  if (hasPremiumAccess()) return false;
  const cards = [
    ["تحلیل پیشرفته", "analytics", "بررسی روند نمره‌ها، نقاط قوت و بخش‌های نیازمند تمرین", "↗"],
    ["فلش‌کارت هوشمند", "flashcards", "ساخت کارت‌های پرسش‌وپاسخ و مرور فاصله‌دار", "▤"],
    ["آزمون‌ساز شخصی", "quiz", "ساخت بانک سؤال چهارگزینه‌ای و سنجش خودت", "✎"],
    ["برنامه‌ریز پیشرفته امتحانات", "examplus", "تحلیل حجم مطالعه روزانه و بهینه‌سازی ظرفیت امتحانات", "▦"]
  ];
  $("#view-container").innerHTML = `
    <section class="premium-lock-hero">
      <div class="premium-lock-orb">✦</div>
      <span class="section-kicker">EDUPILOT PLUS</span>
      <h2>${escapeHTML(title)} با اشتراک ویژه فعال می‌شود.</h2>
      <p>${escapeHTML(description)} برای استفاده از این قابلیت، ابتدا طرح اشتراک موردنظرت را انتخاب کن.</p>
      <button class="premium-cta" data-view="membership">مشاهده طرح‌های اشتراک <span>←</span></button>
    </section>
    <div class="premium-preview-grid">${cards.map(([name, target, detail, icon]) => `<button class="premium-preview-card" data-view="${target}"><span>${icon}</span><strong>${name}</strong><small>${detail}</small><em>ویژه اعضا · قفل‌شده</em></button>`).join("")}</div>
    <p class="premium-small-note">در نسخه فعلی، این قفل صرفاً نمایشی و سمت مرورگر است. برای فروش واقعی باید اعتبار اشتراک در سرور بررسی شود.</p>`;
  return true;
}
function renderMembership(options = {}) {
  activeView = "membership"; setActiveNav("membership"); setTitle("اشتراک ویژه EDUPILOT PLUS");
  const active = hasPremiumAccess();
  const selected = PREMIUM_PLANS[appState.selectedPlan] || PREMIUM_PLANS.monthly;
  const plans = Object.entries(PREMIUM_PLANS).map(([id, plan]) => `
    <article class="plan-card ${appState.selectedPlan === id ? "selected" : ""} ${plan.popular ? "popular" : ""} ${id === "yearly" ? "best-value" : ""}">
      ${plan.popular ? `<span class="plan-ribbon">پیشنهاد ویژه</span>` : ""}
      <div class="plan-topline"><span>${plan.title}</span><small>${plan.duration}</small></div>
      <div class="plan-price"><strong>${plan.priceLabel}</strong><span>تومان</span></div>
      <p>${plan.note}</p>
      <button class="plan-select-btn" data-plan="${id}">${appState.selectedPlan === id ? "انتخاب‌شده ✓" : "انتخاب این طرح"}</button>
    </article>`).join("");
  const membershipFeaturePreview = [["تحلیل پیشرفته عملکرد", "نمودار نمره‌ها و نقاط قوت", "📊"], ["فلش‌کارت هوشمند", "مرور فاصله‌دار درس‌ها", "🧠"], ["آزمون‌ساز شخصی", "ساخت آزمون تمرینی", "✍️"], ["ابزارهای ویژه مطالعه", "امکانات تکمیلی پریمیوم پلاس", "✦"]];
  const activeInfo = active ? `<div class="notice-card premium-active-notice"><strong>اشتراک ویژه فعال است</strong><p>طرح ${escapeHTML(PREMIUM_PLANS[appState.subscription.plan]?.title || "ویژه")} · ${escapeHTML(appState.subscription.expiresAt || "دسترسی دائمی")}</p></div>` : "";
  const authPanel = EDUPILOT_CODE_ONLY_MODE ? `
    <section class="panel account-signed-in"><div><span class="section-kicker">NO ACCOUNT REQUIRED</span><h3>تمام امکانات عادی رایگان و آزاد هستند.</h3><p>${currentAccess?.kind === "guest" ? "مهمان ویژه · دسترسی دائمی پریمیوم پلاس فعال است." : currentAccess?.kind === "owner" ? "مالک سایت · دسترسی دائمی پریمیوم پلاس فعال است." : "برای بخش‌های عادی حساب کاربری لازم نیست؛ فقط برای پریمیوم پلاس کد معتبر وارد کن."}</p></div></section>` : (!currentUser ? `
    <section class="panel account-auth-panel">
      <div class="membership-section-head"><div><span class="section-kicker">PREMIUM PLUS MEMBERSHIP</span><h2>برای استفاده از پریمیوم پلاس حساب بساز.</h2><p>برای بخش‌های عادی EDUPILOT نیازی به حساب کاربری نیست.</p></div></div>
      ${options.requireLogin ? `<div class="notice-card">برای باز کردن این ابزار پریمیوم، ابتدا وارد حساب کاربری‌ات شو یا یک حساب بساز.</div>` : ""}
      <div class="account-auth-grid">
        <form id="register-form" class="premium-form account-form">
          <h3>ساخت حساب جدید</h3>
          <label>نام و نام خانوادگی *<input name="name" maxlength="80" required autocomplete="name" placeholder="نام شما"></label>
          <label>رمز عبور *<input name="password" type="password" minlength="8" required autocomplete="new-password" placeholder="حداقل ۸ نویسه"></label>
          <label>ایمیل (اختیاری)<input name="email" type="email" autocomplete="email" placeholder="name@example.com"></label>
          <label>شماره تلفن (اختیاری)<input name="phone" type="tel" autocomplete="tel" placeholder="09xxxxxxxxx"></label>
          <button class="premium-cta full-btn" type="submit">ثبت‌نام</button><p class="auth-status" id="register-status" role="status"></p>
        </form>
        <form id="login-form" class="premium-form account-form">
          <h3>ورود به حساب</h3>
          <label>نام کاربری یا ایمیل<input name="identity" required autocomplete="username" placeholder="نام یا ایمیل ثبت‌شده"></label>
          <label>رمز عبور<input name="password" type="password" required autocomplete="current-password" placeholder="رمز عبور"></label>
          <button class="secondary-btn full-btn" type="submit">ورود</button><p class="auth-status" id="login-status" role="status"></p>
        </form>
      </div>
    </section>` : `
    <section class="panel account-signed-in"><div><span class="section-kicker">SIGNED IN</span><h3>سلام، ${escapeHTML(currentUser.name)}</h3><p>حساب تو برای استفاده از امکانات پریمیوم آماده است.</p></div><button class="secondary-btn" id="logout-btn" type="button">خروج از حساب</button></section>`);
  if (!currentUser && !EDUPILOT_CODE_ONLY_MODE) {
    $("#view-container").innerHTML = `
      <section class="membership-hero"><div class="membership-hero-copy"><span class="section-kicker">A BETTER WAY TO STUDY</span><h2>با EDUPILOT PLUS،<br><em>هوشمندتر</em> پیش برو.</h2><p>ابزارهای پیشرفته برای برنامه‌ریزی دقیق‌تر، مرور مؤثرتر و شناخت بهتر عملکرد درسی.</p><div class="membership-trust-row"><span>✦ امکانات ویژه</span><span>◷ دسترسی مدت‌دار</span><span>↗ گزارش پیشرفته</span></div></div><div class="membership-hero-art"><div class="membership-orbit orbit-one"></div><div class="membership-orbit orbit-two"></div><div class="membership-crown">✦</div><strong>PLUS</strong><small>UNLOCK YOUR POTENTIAL</small></div></section>
      ${authPanel}
      <section class="premium-benefits-section"><div class="membership-section-head"><div><span class="section-kicker">PREMIUM TOOLKIT</span><h2>امکانات ویژه</h2><p>برای استفاده از ابزارهای زیر باید وارد حساب شوی.</p></div></div><div class="premium-benefit-grid">${membershipFeaturePreview.map(([name, detail, icon]) => `<article class="premium-benefit-card"><span class="benefit-icon">${icon}</span><strong>${escapeHTML(name)}</strong><small>${escapeHTML(detail)}</small></article>`).join("")}</div></section>`;
    bindAuthForms();
    return;
  }
  $("#view-container").innerHTML = `
    <section class="membership-hero"><div class="membership-hero-copy"><span class="section-kicker">A BETTER WAY TO STUDY</span><h2>با EDUPILOT PLUS،<br><em>هوشمندتر</em> پیش برو.</h2><p>ابزارهای پیشرفته برای برنامه‌ریزی دقیق‌تر، مرور مؤثرتر و شناخت بهتر عملکرد درسی.</p><div class="membership-trust-row"><span>✦ امکانات ویژه</span><span>◷ دسترسی مدت‌دار</span><span>↗ گزارش پیشرفته</span></div></div><div class="membership-hero-art"><div class="membership-orbit orbit-one"></div><div class="membership-orbit orbit-two"></div><div class="membership-crown">✦</div><strong>PLUS</strong><small>UNLOCK YOUR POTENTIAL</small></div></section>
    ${authPanel}${activeInfo}
    <section class="panel code-center-panel">
      <div class="membership-section-head"><div><span class="section-kicker">PROMO & INVITATION</span><h2>کد تخفیف یا دعوت داری؟</h2><p>کد HIedupilot-0 برای دسترسی به بخش طرح‌هاست؛ دو کد مهمان و کد مالک، پریمیوم پلاس دائمی را فعال می‌کنند.</p></div></div>
      <form id="premium-code-form" class="premium-code-form"><label for="premium-code-input">کد تخفیف / دعوت / دسترسی</label><div class="premium-code-row"><input id="premium-code-input" name="code" autocomplete="off" maxlength="80" placeholder="کد را وارد کن..." required><button class="premium-cta" type="submit">اعمال کد</button></div><p id="premium-code-status" class="auth-status" role="status"></p></form>
      <div class="premium-code-help"><span>✦ کدهای مهمان ویژه، پریمیوم پلاس دائمی می‌دهند.</span><span>♛ کد مالک، دسترسی دائمی مالک سایت را فعال می‌کند. کد عمومی خرید، پریمیوم را فعال نمی‌کند.</span></div>
    </section>
    <div class="membership-section-head"><div><span class="section-kicker">CHOOSE YOUR PLAN</span><h2>طرح مناسب خودت را انتخاب کن.</h2><p>تمام قیمت‌ها به تومان هستند.</p></div><span class="secure-placeholder">درگاه پرداخت هنوز متصل نشده</span></div>
    <div class="plan-grid">${plans}</div>
    <section class="checkout-panel"><div><span class="section-kicker">YOUR SELECTION</span><h3>اشتراک ${selected.title} · ${selected.duration}</h3><p>مبلغ قابل پرداخت: <strong>${selected.priceLabel} تومان</strong></p><small>درگاه پرداخت واقعی هنوز متصل نشده است.</small></div><button class="premium-cta" id="checkout-btn">ادامه <span>←</span></button><p id="checkout-status" class="checkout-status" role="status"></p></section>
    <section class="premium-benefits-section"><div class="membership-section-head"><div><span class="section-kicker">PREMIUM TOOLKIT</span><h2>امکانات ویژه</h2><p>ابزارهای پیشرفته EDUPILOT PLUS</p></div></div><div class="premium-benefit-grid">${membershipFeaturePreview.map(([name, detail, icon]) => `<article class="premium-benefit-card"><span class="benefit-icon">${icon}</span><strong>${escapeHTML(name)}</strong><small>${escapeHTML(detail)}</small></article>`).join("")}</div></section>
    <p class="premium-small-note">خرید آنلاین در این نسخه فعال نیست. انتخاب طرح به‌تنهایی پرداخت یا فعال‌سازی اشتراک انجام نمی‌دهد.</p>`;
  $("#premium-code-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = $("#premium-code-status");
    const code = new FormData(form).get("code");
    status.textContent = "در حال بررسی کد...";
    try {
      const result = EDUPILOT_CODE_ONLY_MODE ? await accessRequest("/api/access", { code }) : await authRequest("/api/redeem-code", { code });
      if (EDUPILOT_CODE_ONLY_MODE) {
        currentAccess = result.access;
        const isPremium = !!currentAccess.isPremium;
        appState.subscription = { status: isPremium ? "active" : "free", plan: currentAccess.kind === "owner" ? "owner" : (currentAccess.kind === "guest" ? "guest" : null), expiresAt: null };
        currentUser = null;
        saveState();
        if (isPremium && premiumReturnView) {
          const target = premiumReturnView;
          premiumReturnView = null;
          notify(result.message || "پریمیوم پلاس فعال شد.");
          navigate(target);
          return;
        }
      } else {
        currentUser = result.user || currentUser;
        if (currentUser?.subscription) { appState.subscription = currentUser.subscription; saveState(); }
      }
      renderMembership();
      notify(result.message || "کد با موفقیت اعمال شد.");
    } catch (error) { status.textContent = error.message; }
  });
  $("#checkout-btn")?.addEventListener("click", () => {
    const status = $("#checkout-status");
    status.textContent = "درگاه پرداخت هنوز به EDUPILOT متصل نشده است؛ هیچ مبلغی دریافت نمی‌شود.";
    status.classList.add("visible");
  });
  $("#logout-btn")?.addEventListener("click", async () => {
    try { await authRequest("/api/logout", {}); currentUser = null; renderMembership(); notify("از حساب خارج شدی."); }
    catch (error) { notify(error.message); }
  });
}

function bindAuthForms() {
  $("#register-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget, status = $("#register-status"), data = Object.fromEntries(new FormData(form).entries());
    status.textContent = "در حال ساخت حساب...";
    try { const result = await authRequest("/api/register", data); currentUser = result.user; if (currentUser.subscription) appState.subscription = currentUser.subscription; renderMembership(); notify("حساب کاربری ساخته شد."); }
    catch (error) { status.textContent = error.message; }
  });
  $("#login-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget, status = $("#login-status"), data = Object.fromEntries(new FormData(form).entries());
    status.textContent = "در حال ورود...";
    try { const result = await authRequest("/api/login", data); currentUser = result.user; if (currentUser.subscription) appState.subscription = currentUser.subscription; renderMembership(); notify("با موفقیت وارد شدی."); }
    catch (error) { status.textContent = error.message; }
  });
}
function selectPremiumPlan(id) {
  if (!PREMIUM_PLANS[id]) return;
  appState.selectedPlan = id; saveState(); renderMembership();
}
function renderPremiumExamPlanner() {
  if (premiumGate("examplus", "برنامه‌ریز پیشرفته امتحانات", "ظرفیت مطالعه، تراکم روزها و زمان باقی‌مانده تا امتحان‌ها را بررسی و برنامه را دوباره تنظیم کن.")) return;
  activeView = "examplus"; setTitle("برنامه‌ریز پیشرفته امتحانات");
  const today = todayDate();
  const upcoming = appState.exams.filter(exam => daysBetween(today, parseISO(exam.date)) >= 0).sort((a,b)=>a.date.localeCompare(b.date));
  const groups = new Map();
  appState.examTasks.forEach(task => { if (!groups.has(task.date)) groups.set(task.date, []); groups.get(task.date).push(task); });
  const daily = [...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,tasks]) => ({date,tasks,total:tasks.reduce((sum,t)=>sum+Number(t.duration||0),0)}));
  const maxLoad = daily.reduce((max,day)=>Math.max(max,day.total),0);
  const overload = daily.filter(day=>day.total>appState.examDailyMinutes);
  const dayCards = daily.map(day=>`<article class="examplus-day"><div class="examplus-day-head"><strong>${jalaliLabel(parseISO(day.date))}</strong><span>${day.total} / ${appState.examDailyMinutes} دقیقه</span></div><div class="examplus-track"><i style="width:${Math.min(100,Math.round(day.total*100/appState.examDailyMinutes))}%"></i></div><small>${day.tasks.length} جلسه · ${day.tasks.map(t=>escapeHTML(t.examSubject)).filter((v,i,a)=>a.indexOf(v)===i).join("، ")}</small></article>`).join("");
  const examRows = upcoming.map(exam=>`<div class="examplus-exam-row"><div><strong>${escapeHTML(exam.subject)}</strong><small>${escapeHTML(exam.date_label)} · ${Math.max(0,daysBetween(today,parseISO(exam.date)))} روز باقی‌مانده</small></div><span class="examplus-priority ${exam.importance}">${escapeHTML(importanceLabel(exam.importance))}</span></div>`).join("");
  const suggestion = !appState.exams.length ? "ابتدا در بخش برنامه امتحانات، امتحان‌ها و مباحث را وارد کن." : overload.length ? `در ${overload.length} روز، زمان برنامه از ظرفیت روزانه بیشتر است. ظرفیت را افزایش بده یا تعداد مباحث را بازبینی کن.` : appState.examUnscheduled ? `${appState.examUnscheduled} بخش هنوز در برنامه جا نشده است؛ ظرفیت روزانه یا بازه زمانی را بازبینی کن.` : "تقسیم زمان فعلی در محدوده ظرفیت روزانه قرار دارد. انجام جلسه‌ها را پیگیری کن و در صورت تغییر شرایط برنامه را بازسازی کن.";
  $("#view-container").innerHTML = `
    <div class="view-heading"><div><span class="section-kicker">ADVANCED EXAM OPTIMIZER</span><h2>فشار مطالعه را قبل از روز امتحان ببین.</h2><p>تراکم روزها و ظرفیت برنامه را بررسی کن و در صورت نیاز زمان‌بندی را دوباره بساز.</p></div><button class="secondary-btn" data-view="exams">بازگشت به برنامه امتحانات</button></div>
    <div class="premium-metric-grid"><div class="premium-metric"><small>امتحان‌های پیش‌رو</small><strong>${upcoming.length}</strong><span>ثبت‌شده در تقویم</span></div><div class="premium-metric"><small>جلسه‌های برنامه‌ریزی‌شده</small><strong>${appState.examTasks.length}</strong><span>${appState.examTasks.filter(t=>t.done).length} جلسه تکمیل‌شده</span></div><div class="premium-metric"><small>بیشترین بار روزانه</small><strong>${maxLoad}</strong><span>دقیقه مطالعه</span></div><div class="premium-metric"><small>بخش‌های جا‌نشده</small><strong>${appState.examUnscheduled || 0}</strong><span>نیازمند بازبینی</span></div></div>
    <div class="examplus-layout"><section class="panel examplus-panel"><div class="card-title"><strong>ظرفیت و بهینه‌سازی</strong><small>تنظیم زمان روزانه</small></div><form id="examplus-capacity-form" class="examplus-capacity-form"><label>حداکثر زمان مطالعه امتحانات در روز<input id="examplus-capacity" type="number" min="60" max="360" step="15" value="${escapeHTML(appState.examDailyMinutes)}"></label><button class="primary-btn" type="submit">اعمال ظرفیت و بازسازی</button></form><div class="examplus-suggestion"><b>پیشنهاد EDUPILOT</b><p>${escapeHTML(suggestion)}</p></div>${overload.length ? `<div class="notice-card warning"><strong>تراکم بالاتر از ظرفیت</strong><p>${overload.length} روز از ظرفیت تعیین‌شده عبور می‌کند.</p></div>` : ""}</section><section class="panel examplus-panel"><div class="card-title"><strong>امتحان‌های پیش‌رو</strong><small>${upcoming.length} امتحان</small></div>${examRows || `<div class="empty-state">هنوز امتحانی ثبت نشده است.</div>`}</section></div>
    <div class="examplus-days-head"><h3>توزیع حجم مطالعه در روزها</h3><small>حداکثر ${appState.examDailyMinutes} دقیقه در روز</small></div><div class="examplus-days-grid">${dayCards || `<div class="empty-state">بعد از ثبت امتحان، تحلیل تراکم روزانه اینجا نمایش داده می‌شود.</div>`}</div>`;
  $("#examplus-capacity-form")?.addEventListener("submit", event => {
    event.preventDefault(); const value = Number($("#examplus-capacity").value);
    if (!Number.isFinite(value) || value < 60 || value > 360) { notify("ظرفیت باید بین ۶۰ تا ۳۶۰ دقیقه باشد."); return; }
    appState.examDailyMinutes = value; buildExamSchedule(); saveState(); renderPremiumExamPlanner(); notify("ظرفیت جدید اعمال و برنامه امتحانات بازسازی شد.");
  });
}

function renderPremiumAnalytics() {
  if (premiumGate("analytics", "تحلیل پیشرفته عملکرد", "تحلیل جزئی‌تر روند مطالعه، نمره‌ها و نقاط قوت و ضعف.")) return;
  activeView = "analytics"; setTitle("تحلیل پیشرفته عملکرد");
  const taskTotal = appState.tasks.length;
  const taskDone = appState.tasks.filter(task => task.done).length;
  const examTotal = appState.examTasks.length;
  const examDone = appState.examTasks.filter(task => task.done).length;
  const scores = Object.entries(appState.scores || {}).map(([subject, score]) => ({ subject, score: Number(score) })).filter(item => Number.isFinite(item.score));
  const average = scores.length ? (scores.reduce((sum, item) => sum + item.score, 0) / scores.length).toFixed(2) : "—";
  const weak = scores.filter(item => item.score < 12).sort((a,b) => a.score-b.score);
  const strong = scores.filter(item => item.score >= 17).sort((a,b) => b.score-a.score);
  const focusMinutes = Object.entries(appState.focusLog || {}).reduce((sum, [date, count]) => { const age = daysBetween(parseISO(date), todayDate()); return age >= 0 && age <= 6 ? sum + Number(count || 0) * 25 : sum; }, 0);
  const insight = scores.length ? (weak.length ? `اولویت پیشنهادی: ${weak.map(item => item.subject).join("، ")}؛ برای این درس‌ها مرور کوتاه و تمرین منظم در نظر بگیر.` : "نمره‌های ثبت‌شده فعلاً نشانه‌ی درسِ زیر ۱۲ ندارند؛ برای تثبیت، مرور و حل نمونه‌سؤال را ادامه بده.") : "برای تحلیل دقیق‌تر، ابتدا نمره چند درس را در بخش گزارش پیشرفت ثبت کن.";
  $("#view-container").innerHTML = `
    <div class="view-heading"><div><span class="section-kicker">PERFORMANCE INTELLIGENCE</span><h2>تصویر دقیق‌تری از مسیر درسی‌ات.</h2><p>این تحلیل بر اساس داده‌هایی است که خودت در EDUPILOT ثبت کرده‌ای.</p></div><span class="date-pill">${jalaliLabel(todayDate())}</span></div>
    <div class="premium-metric-grid"><div class="premium-metric"><small>میانگین نمره‌های ثبت‌شده</small><strong>${average}</strong><span>از ۲۰</span></div><div class="premium-metric"><small>انجام برنامه هفتگی</small><strong>${taskTotal ? Math.round(taskDone*100/taskTotal) : 0}٪</strong><span>${taskDone} از ${taskTotal} وظیفه</span></div><div class="premium-metric"><small>پیشرفت برنامه امتحانات</small><strong>${examTotal ? Math.round(examDone*100/examTotal) : 0}٪</strong><span>${examDone} از ${examTotal} جلسه</span></div><div class="premium-metric"><small>زمان تمرکز ثبت‌شده</small><strong>${focusMinutes}</strong><span>دقیقه در ۷ روز اخیر</span></div></div>
    <div class="premium-analysis-grid"><section class="panel premium-analysis-panel"><div class="card-title"><strong>نقشه نمره‌ها</strong><small>${scores.length} درس</small></div>${scores.length ? scores.map(item => `<div class="subject-score-row"><div><strong>${escapeHTML(item.subject)}</strong><span>${item.score} از ۲۰</span></div><div class="subject-score-track"><i style="width:${Math.max(0,Math.min(100,item.score*5))}%"></i></div></div>`).join("") : `<div class="empty-state">هنوز نمره‌ای ثبت نشده است.</div>`}</section><section class="panel premium-analysis-panel"><div class="card-title"><strong>نقاط قوت و نیازمند تمرین</strong><small>بر اساس نمره‌ها</small></div><div class="insight-block strength"><b>نقاط قوت</b><p>${strong.length ? strong.map(item => `${escapeHTML(item.subject)} (${item.score})`).join("، ") : "هنوز داده کافی برای تعیین نقاط قوت وجود ندارد."}</p></div><div class="insight-block weakness"><b>نیازمند توجه</b><p>${weak.length ? weak.map(item => `${escapeHTML(item.subject)} (${item.score})`).join("، ") : "درس نیازمند توجه ویژه‌ای بر اساس آستانه نمره ۱۲ ثبت نشده است."}</p></div><div class="insight-recommendation">${escapeHTML(insight)}</div></section></div>
    <div class="premium-export-row"><div><strong>گزارش قابل ذخیره</strong><small>خروجی CSV برای صفحه‌گسترده یا چاپ و ذخیره به شکل PDF</small></div><div><button class="secondary-btn" id="export-report-btn">دانلود CSV</button><button class="primary-btn" id="print-report-btn">چاپ / ذخیره PDF</button></div></div>`;
  $("#export-report-btn")?.addEventListener("click", exportPremiumReport);
  $("#print-report-btn")?.addEventListener("click", () => window.print());
}
function exportPremiumReport() {
  const rows = [["بخش", "عنوان", "مقدار"], ["گزارش", "تاریخ", jalaliLabel(todayDate())]];
  Object.entries(appState.scores || {}).forEach(([subject, score]) => rows.push(["نمره", subject, score]));
  appState.tasks.forEach(task => rows.push(["برنامه هفتگی", task.title, task.done ? "انجام‌شده" : "انجام‌نشده"]));
  appState.examTasks.forEach(task => rows.push(["برنامه امتحانات", `${task.examSubject} - ${task.topic}`, task.done ? "انجام‌شده" : "انجام‌نشده"]));
  const csv = "\ufeff" + rows.map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a"); link.href = url; link.download = `edupilot-report-${dateISO(todayDate())}.csv`;
  document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
function renderFlashcards() {
  if (premiumGate("flashcards", "فلش‌کارت و مرور هوشمند", "کارت‌های پرسش‌وپاسخ بساز و مرورشان را در فاصله‌های زمانی پیگیری کن.")) return;
  activeView = "flashcards"; setTitle("فلش‌کارت و مرور هوشمند");
  const today = dateISO(todayDate());
  const due = appState.flashcards.filter(card => !card.dueDate || card.dueDate <= today);
  const future = appState.flashcards.length - due.length;
  const cards = due.map(card => `<article class="flashcard"><div class="flashcard-subject">${escapeHTML(card.subject)}</div><h3>${escapeHTML(card.front)}</h3>${revealedFlashcards.has(card.id) ? `<div class="flashcard-answer"><small>پاسخ</small><p>${escapeHTML(card.back)}</p><div class="flash-grade-row"><button data-flash-grade="again" data-flash-id="${escapeHTML(card.id)}">دوباره · ۱ روز</button><button data-flash-grade="hard" data-flash-id="${escapeHTML(card.id)}">سخت · ۳ روز</button><button data-flash-grade="good" data-flash-id="${escapeHTML(card.id)}">خوب · ۷ روز</button><button data-flash-grade="easy" data-flash-id="${escapeHTML(card.id)}">آسان · ۱۴ روز</button></div></div>` : `<button class="secondary-btn flash-reveal-btn" data-flash-reveal="${escapeHTML(card.id)}">نمایش پاسخ</button>`}</article>`).join("");
  $("#view-container").innerHTML = `
    <div class="view-heading"><div><span class="section-kicker">SPACED REPETITION</span><h2>یادگیری با مرورهای به‌موقع.</h2><p>برای هر مبحث یک پرسش و پاسخ بساز؛ پس از دیدن پاسخ، زمان مرور بعدی را انتخاب کن.</p></div><span class="date-pill">${jalaliLabel(todayDate())}</span></div>
    <div class="flashcard-stats"><div><strong>${appState.flashcards.length}</strong><small>کل کارت‌ها</small></div><div><strong>${due.length}</strong><small>آماده مرور</small></div><div><strong>${future}</strong><small>برای روزهای بعد</small></div></div>
    <div class="flashcard-layout"><section class="panel flashcard-form-panel"><div class="card-title"><strong>＋ ساخت فلش‌کارت</strong><small>بانک مرور شخصی</small></div><form id="flashcard-form" class="premium-form"><label>نام درس<input id="flash-subject" maxlength="60" placeholder="مثلاً فیزیک" required></label><label>پرسش / روی کارت<textarea id="flash-front" rows="3" maxlength="500" placeholder="مثلاً قانون دوم نیوتن چیست؟" required></textarea></label><label>پاسخ / پشت کارت<textarea id="flash-back" rows="3" maxlength="800" placeholder="پاسخ را بنویس..." required></textarea></label><button class="primary-btn full-btn" type="submit">افزودن به فلش‌کارت‌ها</button></form></section><section class="flashcard-review-panel"><div class="card-title"><strong>کارت‌های آماده مرور</strong><small>${due.length} کارت</small></div>${cards || `<div class="empty-state"><div class="empty-icon">▤</div><h3>${appState.flashcards.length ? "مرور امروز تمام شد!" : "هنوز کارتی نساخته‌ای"}</h3><p>${appState.flashcards.length ? `برای ${future} کارت بعدی، تاریخ مرور آینده ثبت شده است.` : "از فرم کناری اولین فلش‌کارتت را بساز."}</p></div>`}</section></div>`;
  $("#flashcard-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const subject = $("#flash-subject").value.trim(), front = $("#flash-front").value.trim(), back = $("#flash-back").value.trim();
    if (!subject || !front || !back) { notify("هر سه بخش فلش‌کارت را تکمیل کن."); return; }
    if (appState.flashcards.length >= 300) { notify("حداکثر ۳۰۰ کارت در این نسخه قابل ثبت است."); return; }
    appState.flashcards.push({ id: `flash_${Date.now()}`, subject, front, back, dueDate: today, reviews: 0 });
    saveState(); renderFlashcards(); notify("فلش‌کارت اضافه شد.");
  });
}
function reviewFlashcard(id, grade) {
  const card = appState.flashcards.find(item => item.id === id);
  const intervals = { again: 1, hard: 3, good: 7, easy: 14 };
  if (!card || !intervals[grade]) return;
  card.reviews = Number(card.reviews || 0) + 1;
  card.dueDate = dateISO(addDays(todayDate(), intervals[grade]));
  revealedFlashcards.delete(id); saveState(); renderFlashcards(); notify("زمان مرور بعدی ثبت شد.");
}
function renderQuizMaker() {
  if (premiumGate("quiz", "آزمون‌ساز شخصی", "سؤال‌های چهارگزینه‌ای خودت را وارد کن و از آن‌ها آزمون بساز.")) return;
  activeView = "quiz"; setTitle("آزمون‌ساز شخصی");
  if (appState.activeQuiz) { renderActiveQuiz(); return; }
  const questions = appState.quizQuestions || [];
  const last = appState.quizLastResult;
  $("#view-container").innerHTML = `
    <div class="view-heading"><div><span class="section-kicker">PERSONAL QUIZ STUDIO</span><h2>آزمون را از سؤال‌های خودت بساز.</h2><p>سؤال‌ها را ذخیره کن، بعد یک آزمون کوتاه از بانک خودت بگیر.</p></div><span class="date-pill">${questions.length} سؤال</span></div>
    ${last ? `<div class="quiz-result-banner"><strong>آخرین نتیجه: ${last.correct} از ${last.total} پاسخ درست (${last.percent}٪)</strong><small>${escapeHTML(last.date || "")}</small></div>` : ""}
    <div class="quiz-layout"><section class="panel quiz-form-panel"><div class="card-title"><strong>＋ افزودن سؤال</strong><small>چهارگزینه‌ای</small></div><form id="quiz-question-form" class="premium-form"><label>نام درس<input id="quiz-subject" maxlength="60" placeholder="مثلاً شیمی" required></label><label>متن سؤال<textarea id="quiz-prompt" rows="3" maxlength="500" placeholder="صورت سؤال را بنویس..." required></textarea></label><div class="quiz-option-fields"><label>گزینه ۱<input id="quiz-opt-0" maxlength="180" required></label><label>گزینه ۲<input id="quiz-opt-1" maxlength="180" required></label><label>گزینه ۳<input id="quiz-opt-2" maxlength="180" required></label><label>گزینه ۴<input id="quiz-opt-3" maxlength="180" required></label></div><label>پاسخ صحیح<select id="quiz-correct"><option value="0">گزینه ۱</option><option value="1">گزینه ۲</option><option value="2">گزینه ۳</option><option value="3">گزینه ۴</option></select></label><button class="primary-btn full-btn" type="submit">ذخیره سؤال</button></form></section>
    <section class="quiz-bank-panel"><div class="quiz-bank-head"><div class="card-title"><strong>بانک سؤال‌های من</strong><small>${questions.length} سؤال</small></div><button class="primary-btn" id="start-quiz-btn" ${questions.length ? "" : "disabled"}>شروع آزمون</button></div>${questions.length ? questions.map((q,index) => `<article class="quiz-bank-item"><span>${index+1}</span><div><strong>${escapeHTML(q.subject)} · ${escapeHTML(q.prompt)}</strong><small>${q.options.map((option,i)=>`${i+1}) ${escapeHTML(option)}`).join(" · ")}</small></div><button data-quiz-delete="${escapeHTML(q.id)}" aria-label="حذف سؤال">×</button></article>`).join("") : `<div class="empty-state"><div class="empty-icon">✎</div><h3>بانک سؤال خالی است</h3><p>برای شروع، چند سؤال چهارگزینه‌ای وارد کن.</p></div>`}</section></div>
    ${appState.quizHistory.length ? `<section class="panel quiz-history-panel"><div class="card-title"><strong>سوابق آزمون</strong><small>آخرین ۵ آزمون</small></div>${appState.quizHistory.slice(0,5).map(result=>`<div class="quiz-history-row"><span>${escapeHTML(result.date)}</span><strong>${result.correct}/${result.total}</strong><small>${result.percent}٪</small></div>`).join("")}</section>` : ""}`;
  $("#quiz-question-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const subject = $("#quiz-subject").value.trim(), prompt = $("#quiz-prompt").value.trim();
    const options = [0,1,2,3].map(i => $(`#quiz-opt-${i}`).value.trim());
    const correct = Number($("#quiz-correct").value);
    if (!subject || !prompt || options.some(option => !option)) { notify("متن سؤال و هر چهار گزینه را تکمیل کن."); return; }
    if (appState.quizQuestions.length >= 200) { notify("حداکثر ۲۰۰ سؤال در این نسخه قابل ثبت است."); return; }
    appState.quizQuestions.push({ id: `quiz_${Date.now()}`, subject, prompt, options, correct });
    saveState(); renderQuizMaker(); notify("سؤال به بانک شخصی اضافه شد.");
  });
  $("#start-quiz-btn")?.addEventListener("click", startPersonalQuiz);
}
function startPersonalQuiz() {
  const shuffled = [...appState.quizQuestions].sort(() => Math.random() - 0.5).slice(0, 10);
  if (!shuffled.length) { notify("ابتدا چند سؤال به بانک اضافه کن."); return; }
  appState.activeQuiz = { questionIds: shuffled.map(q => q.id), startedAt: new Date().toISOString() };
  saveState(); renderActiveQuiz();
}
function renderActiveQuiz() {
  activeView = "quiz"; setTitle("آزمون شخصی EDUPILOT");
  const questions = (appState.activeQuiz?.questionIds || []).map(id => appState.quizQuestions.find(q => q.id === id)).filter(Boolean);
  if (!questions.length) { appState.activeQuiz = null; saveState(); renderQuizMaker(); return; }
  $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">YOUR PERSONAL QUIZ</span><h2>با تمرکز پاسخ بده.</h2><p>${questions.length} سؤال · پاسخ‌ها پس از پایان آزمون بررسی می‌شوند.</p></div><span class="date-pill">آزمون فعال</span></div><form id="active-quiz-form" class="active-quiz-form">${questions.map((q,index)=>`<section class="panel active-quiz-question"><div class="quiz-question-head"><span>سؤال ${index+1}</span><small>${escapeHTML(q.subject)}</small></div><h3>${escapeHTML(q.prompt)}</h3><div class="active-quiz-options">${q.options.map((option,i)=>`<label><input type="radio" name="quiz-answer-${escapeHTML(q.id)}" value="${i}"><span>${i+1}. ${escapeHTML(option)}</span></label>`).join("")}</div></section>`).join("")}<div class="active-quiz-actions"><button class="primary-btn" type="submit">ثبت پاسخ‌ها و دیدن نتیجه</button><button class="secondary-btn" type="button" id="cancel-quiz-btn">لغو آزمون</button></div></form>`;
  $("#active-quiz-form")?.addEventListener("submit", submitPersonalQuiz);
  $("#cancel-quiz-btn")?.addEventListener("click", () => { appState.activeQuiz = null; saveState(); renderQuizMaker(); });
}
function submitPersonalQuiz(event) {
  event.preventDefault();
  const questions = (appState.activeQuiz?.questionIds || []).map(id => appState.quizQuestions.find(q => q.id === id)).filter(Boolean);
  let correct = 0, answered = 0;
  questions.forEach(q => {
    const selected = document.querySelector(`input[name="quiz-answer-${q.id}"]:checked`);
    if (selected) { answered++; if (Number(selected.value) === Number(q.correct)) correct++; }
  });
  const result = { correct, total: questions.length, answered, percent: questions.length ? Math.round(correct*100/questions.length) : 0, date: jalaliLabel(todayDate()) };
  appState.quizLastResult = result; appState.quizHistory.unshift(result); appState.quizHistory = appState.quizHistory.slice(0, 30);
  appState.activeQuiz = null; saveState(); renderQuizMaker();
  notify(`آزمون تمام شد؛ ${correct} پاسخ درست از ${questions.length} سؤال.`);
}
function deleteQuizQuestion(id) {
  appState.quizQuestions = appState.quizQuestions.filter(q => q.id !== id);
  if (appState.activeQuiz) appState.activeQuiz.questionIds = appState.activeQuiz.questionIds.filter(qid => qid !== id);
  saveState(); renderQuizMaker(); notify("سؤال حذف شد.");
}


const OLLAMA_API_BASE = "http://127.0.0.1:11434";
const AI_RECOMMENDED_MODEL = "edupilot-qwen3.5-4b-iq4xs";
let aiInstalledModels = [];
let aiChatHistory = [];
let aiSpeakResponses = true;
let aiBusy = false;
let aiCurrentModel = AI_RECOMMENDED_MODEL;
let voiceConversationMode = false;
let recognitionInstance = null;

function buildAIStudyContext() {
  let profile = [];
  try {
    getAdaptiveQuestions().forEach(q => {
      const value = appState.answers[String(q.id)];
      if (value !== undefined && String(value).trim()) profile.push({ question: q.text, answer: String(value).trim() });
    });
  } catch (_) {}
  const tasks = (Array.isArray(appState.tasks) ? appState.tasks : []).slice(0, 16).map(t => ({
    title: t.title, date: t.date, weekday: t.weekday, duration: t.duration, done: !!t.done
  }));
  const exams = (Array.isArray(appState.exams) ? appState.exams : []).slice(0, 8);
  return { profileComplete: !!appState.done, studentAnswers: profile, upcomingStudyTasks: tasks, exams };
}

function buildAIStudySystemPrompt() {
  const context = buildAIStudyContext();
  return `تو EDUPILOT، یک دستیار آموزشی دقیق، صبور و تشویق‌کننده برای دانش‌آموز هستی. همیشه به فارسی روان و قابل فهم پاسخ بده، مگر اینکه کاربر زبان دیگری بخواهد.
قواعد پاسخ‌گویی:
- برای آموزش، از توضیح مرحله‌به‌مرحله، مثال ساده و سپس مثال دشوارتر استفاده کن.
- در حل مسئله ابتدا داده‌ها و خواسته را مشخص کن، سپس فرمول یا روش، جایگذاری و محاسبه را نشان بده و در پایان جواب را بررسی کن.
- اگر متن درس یا جزوه‌ای دریافت کردی، همان متن را تحلیل کن؛ نکته‌های اصلی، تعریف‌ها، روابط، مثال‌ها و ابهام‌ها را جدا کن. چیزی را که در متن نیست به آن نسبت نده.
- اگر کاربر درخواست برنامه‌ریزی کرد، پاسخ‌های پروفایل، امتحان‌ها و وظایف ثبت‌شده را در نظر بگیر. برنامه واقع‌بینانه باشد، بین جلسه‌ها استراحت بگذارد و با مدرسه و خواب کافی تعارض نداشته باشد.
- اگر اطلاعات کافی نیست، یک سؤال روشن‌کننده بپرس و حدس قطعی نزن.
- پاسخ را متناسب با دانش‌آموز نوجوان، ایمن و محترمانه نگه دار. در موضوعات خارج از درس، پاسخ کوتاه و سن‌متناسب بده.
- ادعا نکن که به اینترنت، کتاب درسی یا فایل‌هایی که متنشان ارسال نشده دسترسی داری. اگر مطمئن نیستی، صادقانه بگو.
- پاسخ را منظم و خوانا بنویس؛ برای فرمول‌ها از نمادگذاری واضح استفاده کن.

زمینه تحصیلی ثبت‌شده کاربر (ممکن است ناقص باشد):
${JSON.stringify(context, null, 2)}`;
}

function setAIStatus(text, connected = false) {
  const el = $("#ai-status");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("connected", !!connected);
  el.classList.toggle("disconnected", !connected);
}

function showAISetup(kind) {
  const panel = $("#ai-setup");
  if (!panel) return;
  panel.hidden = false;
  if (kind === "offline") {
    panel.innerHTML = `<strong>برای فعال شدن هوش مصنوعی، Ollama باید روی همین رایانه نصب و باز باشد.</strong><p>Ollama رایگان است و مدل روی رایانه خودت اجرا می‌شود؛ نیازی به ساخت حساب یا وارد کردن کلید API نیست.</p><a class="primary-btn ai-download-link" href="https://ollama.com/download/windows" target="_blank" rel="noopener">دانلود رسمی Ollama برای ویندوز</a><small>پس از نصب، برنامه Ollama را باز نگه دار و دوباره «بررسی اتصال» را بزن.</small>`;
  } else if (kind === "model") {
    panel.innerHTML = `<strong>اتصال برقرار است؛ هنوز مدل پیشنهادی نصب نشده.</strong><p>مدل GGUF موردنظر باید ابتدا با Ollama وارد شده باشد. نام مدل تنظیم‌شده: <b>${AI_RECOMMENDED_MODEL}</b>.</p><small>برای نصب این مدل، دستورالعمل فایل README را دنبال کن؛ سایت آن را به‌صورت خودکار دانلود نمی‌کند.</small>`;
    $("#ai-pull-model")?.addEventListener("click", downloadRecommendedAIModel);
  } else {
    panel.hidden = true;
    panel.innerHTML = "";
  }
}

async function refreshAIStatus() {
  setAIStatus("در حال بررسی اتصال محلی…", false);
  try {
    const response = await fetch(`${OLLAMA_API_BASE}/api/tags`, { method: "GET" });
    if (!response.ok) throw new Error("Ollama API unavailable");
    const data = await response.json();
    aiInstalledModels = Array.isArray(data.models) ? data.models.map(m => m.name).filter(Boolean) : [];
    const select = $("#ai-model-select");
    if (select) {
      select.replaceChildren();
      aiInstalledModels.forEach(name => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
      });
      if (aiInstalledModels.includes(AI_RECOMMENDED_MODEL)) aiCurrentModel = AI_RECOMMENDED_MODEL;
      else if (!aiInstalledModels.includes(aiCurrentModel)) aiCurrentModel = aiInstalledModels[0] || AI_RECOMMENDED_MODEL;
      select.value = aiCurrentModel;
      select.disabled = aiInstalledModels.length === 0;
    }
    setAIStatus(aiInstalledModels.includes(AI_RECOMMENDED_MODEL) ? `متصل · مدل EDUPILOT آماده (${AI_RECOMMENDED_MODEL})` : `Ollama متصل · ${aiInstalledModels.length} مدل نصب‌شده · مدل EDUPILOT یافت نشد`, true);
    showAISetup(aiInstalledModels.includes(AI_RECOMMENDED_MODEL) ? "ready" : "model");
    return true;
  } catch (_) {
    aiInstalledModels = [];
    const select = $("#ai-model-select");
    if (select) { select.replaceChildren(); select.disabled = true; }
    setAIStatus("Ollama در دسترس نیست", false);
    showAISetup("offline");
    return false;
  }
}

async function downloadRecommendedAIModel() {
  const button = $("#ai-pull-model");
  const progress = $("#ai-pull-progress");
  if (button) { button.disabled = true; button.textContent = "در حال آماده‌سازی دانلود…"; }
  if (progress) progress.textContent = "در حال اتصال به سرویس محلی…";
  try {
    const response = await fetch(`${OLLAMA_API_BASE}/api/pull`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: AI_RECOMMENDED_MODEL, stream: true })
    });
    if (!response.ok || !response.body) throw new Error("دانلود مدل شروع نشد.");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let failed = "";
    const handleLine = line => {
      if (!line.trim()) return;
      try {
        const item = JSON.parse(line);
        if (item.error) { failed = item.error; return; }
        if (progress) {
          if (item.total && item.completed) {
            const percent = Math.min(100, Math.round(item.completed * 100 / item.total));
            const mbDone = (item.completed / 1048576).toFixed(0);
            const mbTotal = (item.total / 1048576).toFixed(0);
            progress.textContent = `${item.status || "در حال دانلود"} · ${percent}% (${mbDone} از ${mbTotal} مگابایت)`;
          } else if (item.status) progress.textContent = item.status;
        }
      } catch (_) {}
    };
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      lines.forEach(handleLine);
      if (failed) throw new Error(failed);
    }
    if (buffer.trim()) handleLine(buffer);
    if (failed) throw new Error(failed);
    if (progress) progress.textContent = "مدل با موفقیت دانلود شد؛ در حال بررسی…";
    await refreshAIStatus();
    if (progress) progress.textContent = "آماده است! حالا می‌توانی با EDUPILOT گفت‌وگو کنی.";
  } catch (error) {
    if (progress) progress.textContent = `دانلود کامل نشد: ${error.message || "خطای ارتباط"}. اتصال اینترنت و اجرای Ollama را بررسی کن.`;
    if (button) { button.disabled = false; button.textContent = "تلاش دوباره برای دانلود"; }
  }
}

async function sendAIMessage(text, addUserBubble = true) {
  const cleanText = String(text || "").trim();
  if (!cleanText || aiBusy) return;
  if (!aiInstalledModels.length) {
    addAIChatBubble("bot", "برای شروع، ابتدا Ollama را نصب و باز کن و سپس مدل Qwen3.5:4B را از همین صفحه دانلود کن.");
    return;
  }
  const input = $("#freechat-input");
  const sendButton = $("#freechat-send");
  const status = $("#voice-status");
  if (addUserBubble) addAIChatBubble("user", cleanText);
  if (input) input.value = "";
  aiBusy = true;
  if (sendButton) { sendButton.disabled = true; sendButton.textContent = "در حال پاسخ…"; }
  if (status) status.textContent = "هوش مصنوعی در حال فکر کردن است…";
  const pending = addAIChatBubble("bot", "در حال بررسی سؤال و آماده‌سازی پاسخ…");
  try {
    const messages = [
      { role: "system", content: buildAIStudySystemPrompt() },
      ...aiChatHistory.slice(-8),
      { role: "user", content: cleanText }
    ];
    const response = await fetch(`${OLLAMA_API_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: aiCurrentModel,
        messages,
        stream: false,
        think: false,
        options: { temperature: 0.35, num_ctx: 8192, num_predict: 1200 }
      })
    });
    if (!response.ok) throw new Error(`خطای مدل (${response.status})`);
    const data = await response.json();
    const reply = String(data.message?.content || "پاسخی دریافت نشد.").trim();
    pending.textContent = reply;
    aiChatHistory.push({ role: "user", content: cleanText }, { role: "assistant", content: reply });
    if (aiChatHistory.length > 16) aiChatHistory = aiChatHistory.slice(-16);
    if (aiSpeakResponses) {
      speakWithPiper(reply).then(() => { if (voiceConversationMode) startOfflineListening(); }).catch(() => {
        if (status) status.textContent = "پاسخ متنی آماده است؛ پخش Piper انجام نشد.";
        if (voiceConversationMode) startOfflineListening();
      });
    } else if (voiceConversationMode) startOfflineListening();
    if (status) status.textContent = voiceConversationMode ? "پاسخ آماده شد؛ ادامه گفت‌وگوی صوتی…" : `پاسخ با ${aiCurrentModel} تولید شد.`;
  } catch (error) {
    pending.textContent = `در دریافت پاسخ مشکلی پیش آمد: ${error.message || "اتصال به مدل برقرار نشد"}. وضعیت Ollama را بررسی کن و دوباره تلاش کن.`;
    if (status) status.textContent = "خطا در ارتباط با مدل";
  } finally {
    aiBusy = false;
    if (sendButton) { sendButton.disabled = false; sendButton.textContent = "ارسال پیام ↑"; }
    const log = $("#freechat-log");
    if (log) log.scrollTop = log.scrollHeight;
  }
}

function addAIChatBubble(who, text) {
  const log = $("#freechat-log");
  const bubble = document.createElement("div");
  bubble.className = `freechat-bubble ${who}`;
  bubble.textContent = text;
  if (log) { log.appendChild(bubble); log.scrollTop = log.scrollHeight; }
  return bubble;
}

function renderFreeChat() {
  activeView="freechat"; setActiveNav("freechat"); setTitle("گفت‌وگوی هوشمند با EDUPILOT");
  $("#view-container").innerHTML = `
  <div class="view-heading"><div><span class="section-kicker">EDUPILOT LOCAL AI</span><h2>دستیار هوشمند تحصیلی</h2><p>سؤال درسی بپرس، متن درس را تحلیل کن، خلاصه بساز یا برنامه‌ات را بررسی کن.</p></div></div>
  <section class="panel freechat-panel">
    <div class="freechat-head"><div class="bot-avatar">E</div><div><b>همراه تحصیلی EDUPILOT</b><small>مدل محلی Qwen3.5-4B IQ4_XS · بدون کلید API</small></div><span class="live-label">هوش مصنوعی محلی</span></div>
    <div class="ai-connection-bar"><span id="ai-status" class="ai-status disconnected">در حال بررسی اتصال محلی…</span><div class="ai-connection-actions"><select id="ai-model-select" aria-label="انتخاب مدل نصب‌شده" disabled><option>مدلی نصب نشده</option></select><button class="secondary-btn" id="ai-refresh" type="button">بررسی اتصال</button></div></div>
    <div id="ai-setup" class="ai-setup-card" hidden></div>
    <div class="ai-shortcuts"><button class="secondary-btn" data-ai-template="با توجه به پاسخ‌های پروفایل و برنامه ثبت‌شده‌ام، برنامه مطالعه‌ام را تحلیل کن. نقاط قوت، مشکلات احتمالی و سه پیشنهاد عملی بده.">تحلیل برنامه من</button><button class="secondary-btn" data-ai-template="می‌خواهم یک متن درس را برایت بفرستم. آن را به زبان ساده آموزش بده، نکته‌های مهم و تعریف‌ها را استخراج کن و در پایان چند سؤال مفهومی بساز.\n\nمتن درس:\n">آموزش و تحلیل متن درس</button><button class="secondary-btn" data-ai-template="از متنی که در پیام بعدی می‌فرستم، یک آزمون استاندارد با سؤال‌های متنوع و پاسخ تشریحی بساز.\n\nمتن درس:\n">ساخت آزمون از متن</button></div>
    <div id="freechat-log" class="freechat-log"><div class="freechat-bubble bot">سلام! من دستیار هوشمند EDUPILOT هستم. پس از نصب Ollama و دانلود مدل، می‌توانم به فارسی درس‌ها را توضیح بدهم، تمرین‌ها را مرحله‌به‌مرحله حل کنم، متن درس را خلاصه کنم و با توجه به پروفایل تحصیلی‌ات پیشنهاد بدهم. پردازش روی همین رایانه انجام می‌شود.</div></div>
    <div class="freechat-tools"><button class="secondary-btn" id="voice-start" type="button">🎙 شروع گفت‌وگوی صوتی</button><button class="secondary-btn" id="voice-stop" type="button">⏹ پایان مکالمه</button><button class="secondary-btn" id="speak-toggle" type="button">🔊 خواندن پاسخ‌ها</button><label class="ai-file-btn">📄 افزودن فایل متنی<input type="file" id="ai-text-file" accept=".txt,.md,text/plain,text/markdown" hidden></label><span id="voice-status">میکروفون آماده است</span></div>
    <form id="freechat-form" class="freechat-form"><textarea id="freechat-input" rows="3" maxlength="12000" placeholder="سؤالت را بنویس یا متن درس را اینجا جای‌گذاری کن…" required></textarea><button class="primary-btn" id="freechat-send" type="submit">ارسال پیام ↑</button></form>
    <p class="freechat-note">مدل پس از دانلود روی رایانه اجرا می‌شود و برای پاسخ‌گویی به اینترنت نیاز ندارد. فعلاً فایل‌های TXT و MD قابل خواندن‌اند؛ برای PDF، Word و عکس باید قابلیت استخراج متن/OCR جداگانه اضافه شود. پاسخ‌های مدل را برای نکات حساس درسی با کتاب یا معلمت بررسی کن.</p>
  </section>`;

  const input=$("#freechat-input"), status=$("#voice-status");
  $("#freechat-form").addEventListener("submit", e => { e.preventDefault(); sendAIMessage(input.value); });
  $("#ai-refresh").addEventListener("click", refreshAIStatus);
  $("#ai-model-select").addEventListener("change", e => { aiCurrentModel = e.target.value; status.textContent = `مدل انتخاب‌شده: ${aiCurrentModel}`; });
  $("#speak-toggle").addEventListener("click", () => {
    aiSpeakResponses = !aiSpeakResponses;
    $("#speak-toggle").textContent = aiSpeakResponses ? "🔊 خواندن پاسخ‌ها" : "🔇 صدای پاسخ خاموش";
    if (!aiSpeakResponses && "speechSynthesis" in window) speechSynthesis.cancel();
  });
  $$('[data-ai-template]').forEach(button => button.addEventListener("click", () => { input.value = button.dataset.aiTemplate; input.focus(); input.setSelectionRange(input.value.length, input.value.length); }));
  $("#ai-text-file").addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || "").slice(0, 10000);
      input.value = `لطفاً متن فایل «${file.name}» را تحلیل و آموزش بده:\n\n${content}`;
      status.textContent = content.length >= 10000 ? "بخشی از فایل (تا ۱۰ هزار نویسه) بارگذاری شد." : "متن فایل آماده ارسال است.";
      input.focus();
    };
    reader.onerror = () => { status.textContent = "خواندن فایل ممکن نشد."; };
    reader.readAsText(file, "UTF-8");
    event.target.value = "";
  });
  offlineMicButtonSetup();
  refreshAIStatus();
}


const JALALI_MONTHS = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
let calendarCursor = (() => { const [y,m] = gregorianToJalali(todayDate()); return {year:y, month:m}; })();
function jalaliMonthLength(year, month) {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  const next = jalaliToGregorian(year + 1, 1, 1);
  const last = jalaliToGregorian(year, 12, 30);
  return last ? 30 : 29;
}
function renderCalendar() {
  activeView = "calendar"; setActiveNav("calendar"); setTitle("تقویم");
  const {year, month} = calendarCursor;
  const first = jalaliToGregorian(year, month, 1);
  const offset = (first.getDay() + 1) % 7; // شنبه‌محور
  const days = jalaliMonthLength(year, month);
  const todayJ = gregorianToJalali(todayDate());
  const marks = appState.calendarMarks || {};
  const cells = [];
  for (let i=0; i<offset; i++) cells.push(`<span class="calendar-blank"></span>`);
  for (let day=1; day<=days; day++) {
    const date = jalaliToGregorian(year, month, day);
    const iso = dateISO(date);
    const isToday = todayJ[0]===year && todayJ[1]===month && todayJ[2]===day;
    const marked = Boolean(marks[iso]);
    cells.push(`<button type="button" class="calendar-day ${isToday?"is-today":""} ${marked?"is-marked":""}" data-calendar-date="${iso}" aria-pressed="${marked}" title="${jalaliLabel(date)} / ${iso}"><span>${day}</span>${marked?'<i></i>':""}</button>`);
  }
  const selected = Object.keys(marks).filter(key=>marks[key]).sort();
  $("#view-container").innerHTML = `
    <div class="view-heading"><div><span class="section-kicker">CALENDAR</span><h2>تقویم برنامه‌ریزی</h2><p>روی هر روز بزن تا آن را نشانه‌گذاری کنی؛ با انتخاب دوباره، نشان حذف می‌شود.</p></div></div>
    <section class="panel calendar-panel">
      <div class="calendar-toolbar">
        <button class="secondary-btn" id="calendar-prev" type="button">ماه قبل</button>
        <div class="calendar-month-title"><strong>${JALALI_MONTHS[month-1]} ${year}</strong><small>معادل میلادی: ${new Intl.DateTimeFormat("en-US",{month:"long",year:"numeric"}).format(first)}</small></div>
        <button class="secondary-btn" id="calendar-next" type="button">ماه بعد</button>
      </div>
      <div class="calendar-weekdays">${["شنبه","یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه"].map(x=>`<span>${x}</span>`).join("")}</div>
      <div class="calendar-grid">${cells.join("")}</div>
      <div class="calendar-legend"><span><i class="today-dot"></i> امروز</span><span><i class="marked-dot"></i> روز نشانه‌گذاری‌شده</span></div>
    </section>
    <section class="panel calendar-marked-list"><div class="card-title"><strong>روزهای نشانه‌گذاری‌شده</strong><small>${selected.length} روز</small></div>
      ${selected.length ? `<div class="calendar-marked-items">${selected.map(iso=>`<button type="button" class="calendar-marked-item" data-calendar-jump="${iso}"><b>${jalaliLabel(parseISO(iso))}</b><small>${weekdayName(parseISO(iso))} · ${iso}</small></button>`).join("")}</div>` : `<p class="metric-note">هنوز روزی را علامت نزده‌ای.</p>`}
    </section>`;
  $("#calendar-prev").addEventListener("click",()=>{ calendarCursor.month--; if(calendarCursor.month<1){calendarCursor.month=12;calendarCursor.year--;} renderCalendar(); });
  $("#calendar-next").addEventListener("click",()=>{ calendarCursor.month++; if(calendarCursor.month>12){calendarCursor.month=1;calendarCursor.year++;} renderCalendar(); });
  $$("[data-calendar-date]").forEach(btn=>btn.addEventListener("click",()=>{
    const key=btn.dataset.calendarDate; appState.calendarMarks ||= {};
    if(appState.calendarMarks[key]) delete appState.calendarMarks[key]; else appState.calendarMarks[key]=true;
    saveState(); renderCalendar();
  }));
  $$("[data-calendar-jump]").forEach(btn=>btn.addEventListener("click",()=>{
    const [y,m]=gregorianToJalali(parseISO(btn.dataset.calendarJump)); calendarCursor={year:y,month:m}; renderCalendar();
  }));
}

function renderAbout(){ activeView="about"; setActiveNav("about"); setTitle("درباره ما"); $("#view-container").innerHTML=`<div class="view-heading"><div><span class="section-kicker">EDUPILOT</span><h2>درباره ما</h2></div></div><section class="panel" style="min-height:420px"></section>`; }

function navigate(view) {
  if (view === "freechat") renderFreeChat();
  else if (view === "calendar") renderCalendar();
  else if (view === "about") renderAbout();
  else if (view === "today") renderToday();
  else if (view === "week") renderWeek();
  else if (view === "exams") renderExamPlanner();
  else if (view === "focus") renderFocus();
  else if (view === "habits") renderHabits();
  else if (view === "report") renderReport();
  else if (view === "membership") renderMembership();
  else if (view === "analytics") renderPremiumAnalytics();
  else if (view === "examplus") renderPremiumExamPlanner();
  else if (view === "flashcards") renderFlashcards();
  else if (view === "quiz") renderQuizMaker();
  else renderChat();
}
document.addEventListener("click", event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) { event.preventDefault(); navigate(viewButton.dataset.view); return; }
  const planButton = event.target.closest("[data-plan]");
  if (planButton) { selectPremiumPlan(planButton.dataset.plan); return; }
  const flashReveal = event.target.closest("[data-flash-reveal]");
  if (flashReveal) { revealedFlashcards.add(flashReveal.dataset.flashReveal); renderFlashcards(); return; }
  const flashGrade = event.target.closest("[data-flash-grade]");
  if (flashGrade) { reviewFlashcard(flashGrade.dataset.flashId, flashGrade.dataset.flashGrade); return; }
  const quizDelete = event.target.closest("[data-quiz-delete]");
  if (quizDelete) { deleteQuizQuestion(quizDelete.dataset.quizDelete); return; }
  const examDelete = event.target.closest("[data-exam-delete]");
  if (examDelete) { removeExam(examDelete.dataset.examDelete); return; }
  const examDone = event.target.closest("[data-exam-task-done]");
  if (examDone) { toggleExamTask(examDone.dataset.examTaskDone); return; }
  const habitToggle = event.target.closest("[data-habit-toggle]");
  if (habitToggle) { toggleHabit(habitToggle.dataset.habitToggle, habitToggle.dataset.habitDate); return; }
  const habitRemove = event.target.closest("[data-habit-remove]");
  if (habitRemove) { removeHabit(habitRemove.dataset.habitRemove); return; }
  const focusMode = event.target.closest("[data-focus-mode]");
  if (focusMode) { setFocusMode(focusMode.dataset.focusMode); renderFocus(); return; }
  const focusDuration = event.target.closest("[data-focus-duration]");
  if (focusDuration) { setFocusDuration(Number(focusDuration.dataset.focusDuration)); return; }
  if (event.target.closest("#focus-start")) { startFocusTimer(); return; }
  if (event.target.closest("#focus-reset")) { resetFocusTimer(); return; }
});

if (EDUPILOT_CODE_ONLY_MODE) refreshCodeAccess().finally(() => renderChat());
else refreshCurrentUser().finally(() => renderChat());

// Offline Whisper + Piper integration (served by local Python bridge)
let offlineAudioContext=null, offlineStream=null, offlineProcessor=null, offlineSource=null, offlineChunks=[], offlineListening=false, offlineBusy=false, offlineSpeechStarted=false, offlineSilenceFrames=0;
function offlineMicButtonSetup(){
  const statusEl=document.getElementById("voice-status");
  document.getElementById("voice-start")?.addEventListener("click",()=>{voiceConversationMode=true;startOfflineListening();});
  document.getElementById("voice-stop")?.addEventListener("click",()=>{voiceConversationMode=false;if(offlineListening)discardOfflineRecording();if(statusEl)statusEl.textContent="گفت‌وگوی صوتی متوقف شد.";});
}
async function startOfflineListening(){
  const statusEl=document.getElementById("voice-status"); if(!voiceConversationMode||offlineListening||offlineBusy)return;
  try{
    offlineStream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    offlineAudioContext=new AudioContext(); offlineSource=offlineAudioContext.createMediaStreamSource(offlineStream);
    offlineProcessor=offlineAudioContext.createScriptProcessor(4096,1,1);offlineChunks=[];offlineListening=true;offlineSpeechStarted=false;offlineSilenceFrames=0;
    offlineSource.connect(offlineProcessor);offlineProcessor.connect(offlineAudioContext.destination);
    offlineProcessor.onaudioprocess=e=>{if(!offlineListening)return;const frame=new Float32Array(e.inputBuffer.getChannelData(0));offlineChunks.push(frame);let rms=0;for(let i=0;i<frame.length;i++)rms+=frame[i]*frame[i];rms=Math.sqrt(rms/frame.length);if(rms>0.018){offlineSpeechStarted=true;offlineSilenceFrames=0;}else if(offlineSpeechStarted){offlineSilenceFrames++;}if(offlineSpeechStarted&&offlineSilenceFrames>=Math.ceil((1.35*offlineAudioContext.sampleRate)/4096)){stopOfflineListening();}};
    if(statusEl)statusEl.textContent="🎙 گوش می‌دهد… صحبت کن؛ پس از مکث، خودکار ارسال می‌شود. برای پایان، دکمه پایان مکالمه را بزن.";
  }catch(e){voiceConversationMode=false;if(statusEl)statusEl.textContent="دسترسی به میکروفون ممکن نشد: "+e.message;}
}
function discardOfflineRecording(){offlineListening=false;try{if(offlineSource)offlineSource.disconnect();if(offlineProcessor)offlineProcessor.disconnect();if(offlineStream)offlineStream.getTracks().forEach(t=>t.stop());offlineAudioContext?.close();}catch(_){}offlineChunks=[];offlineStream=null;offlineSource=null;offlineProcessor=null;offlineAudioContext=null;offlineBusy=false;}
async function stopOfflineListening(){
  if(!offlineListening)return;offlineListening=false;offlineBusy=true;const statusEl=document.getElementById("voice-status");
  try{
    if(offlineSource)offlineSource.disconnect();if(offlineProcessor)offlineProcessor.disconnect();if(offlineStream)offlineStream.getTracks().forEach(t=>t.stop());
    const rate=offlineAudioContext?.sampleRate||44100;await offlineAudioContext?.close();
    const count=offlineChunks.reduce((n,c)=>n+c.length,0);if(!count||!offlineSpeechStarted)throw new Error("صدایی تشخیص داده نشد");
    const joined=new Float32Array(count);let off=0;offlineChunks.forEach(c=>{joined.set(c,off);off+=c.length;});
    const pcm=resampleTo16k(joined,rate),wav=makeWav(pcm,16000);
    if(statusEl)statusEl.textContent="Whisper در حال تبدیل گفتار به متن است…";
    const r=await fetch("/transcribe",{method:"POST",headers:{"Content-Type":"audio/wav"},body:wav});const j=await r.json();if(!r.ok)throw new Error(j.error||"Whisper خطا داد");
    const heard=String(j.text||"").trim();if(heard){sendAIMessage(heard);}else if(statusEl)statusEl.textContent="گفتاری تشخیص داده نشد.";
  }catch(e){if(statusEl)statusEl.textContent="خطای صوتی: "+e.message;}
  finally{offlineBusy=false;offlineChunks=[];offlineStream=null;offlineSource=null;offlineProcessor=null;offlineAudioContext=null;}
}
function resampleTo16k(input,rate){if(rate===16000)return input;const ratio=rate/16000,len=Math.floor(input.length/ratio),out=new Float32Array(len);for(let i=0;i<len;i++){const pos=i*ratio,a=Math.floor(pos),b=Math.min(a+1,input.length-1),f=pos-a;out[i]=input[a]*(1-f)+input[b]*f;}return out;}
function makeWav(samples,rate){const buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf);function tag(o,s){for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));}tag(0,"RIFF");v.setUint32(4,36+samples.length*2,true);tag(8,"WAVE");tag(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,"data");v.setUint32(40,samples.length*2,true);for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true);}return buf;}
async function speakWithPiper(text){const statusEl=document.getElementById("voice-status");if(statusEl)statusEl.textContent="Piper در حال تولید پاسخ صوتی…";const r=await fetch("/speak",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});if(!r.ok){let j={};try{j=await r.json();}catch(_){}throw new Error(j.error||"Piper اجرا نشد");}const blob=await r.blob(),url=URL.createObjectURL(blob);const audio=new Audio(url);return new Promise((resolve,reject)=>{audio.onended=()=>{URL.revokeObjectURL(url);resolve();};audio.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("پخش فایل صوتی ناموفق بود"));};audio.play().catch(reject);});}
