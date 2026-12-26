/* EDUPILOT v4.2 — 30 themes, questionnaire reset and voice assistant */
(() => {

  const EXTENDED_FONT_CHOICES = false;
  const FONT_PREF_KEY = "edupilot-font-choice";
  const FONT_OPTIONS = [];
  function getFontChoice() {
    try {
      const saved = localStorage.getItem(FONT_PREF_KEY) || "current";
      if (saved === "current" || saved === "doran") return saved;
      return EXTENDED_FONT_CHOICES && FONT_OPTIONS.some(item => item.id === saved) ? saved : "current";
    } catch (_) { return "current"; }
  }
  function applyFontChoice(choice) {
    const isBuiltIn = choice === "current" || choice === "doran";
    const selectedFont = FONT_OPTIONS.find(item => item.id === choice);
    const selected = isBuiltIn ? choice : (EXTENDED_FONT_CHOICES && selectedFont ? selectedFont.id : "current");
    document.body.dataset.edupilotFont = selected === "current" ? "current" : (selected === "doran" ? "doran" : "custom");
    const styleId = "edupilot-selected-font-style";
    let style = document.getElementById(styleId);
    if (selectedFont && selected === selectedFont.id) {
      if (!style) { style = document.createElement("style"); style.id = styleId; document.head.appendChild(style); }
      const weight = selectedFont.variable ? "100 900" : "400";
      const url = `https://cdn.jsdelivr.net/npm/next-persian-fonts@1.5.0/${selectedFont.dir}/${selectedFont.file}`;
      style.textContent = `@font-face{font-family:"EDU-Selected-Font";src:url("${url}") format("woff2");font-style:normal;font-weight:${weight};font-display:swap;}`;
    } else if (style) {
      style.remove();
    }
    try { localStorage.setItem(FONT_PREF_KEY, selected); } catch (_) {}
    return selected;
  }

  // Extend the existing local state without losing earlier saved data.
  appState.theme = appState.theme || "midnight";
  appState.weekBuilderBlocks = Array.isArray(appState.weekBuilderBlocks) ? appState.weekBuilderBlocks : [];
  appState.weekBuilderTasks = Array.isArray(appState.weekBuilderTasks) ? appState.weekBuilderTasks : [];
  appState.weekBuilderSettings = appState.weekBuilderSettings || { startTime: "16:00", dailyMinutes: 90, sessionMinutes: 45 };
  appState.planVariant = Number(appState.planVariant || 0);
  appState.longTermGoals = Array.isArray(appState.longTermGoals) ? appState.longTermGoals : [];
  appState.mistakes = Array.isArray(appState.mistakes) ? appState.mistakes : [];
  appState.resources = Array.isArray(appState.resources) ? appState.resources : [];
  appState.conceptMaps = Array.isArray(appState.conceptMaps) ? appState.conceptMaps : [];
  appState.challenge = appState.challenge || { days: 7, target: 30, startedAt: null };
  appState.challengeLog = appState.challengeLog || {};
  appState.reflections = Array.isArray(appState.reflections) ? appState.reflections : [];
  appState.noteAttachment = appState.noteAttachment || "";
  appState.subscription = appState.subscription || { status: "free", plan: null, expiresAt: null };

  // Updated Premium Plus pricing.
  Object.assign(PREMIUM_PLANS, {
    weekly: { title: "هفتگی", duration: "۷ روز", price: 150000, priceLabel: "۱۵۰٬۰۰۰", note: "برای شروع کوتاه‌مدت" },
    monthly: { title: "ماهانه", duration: "۳۰ روز", price: 500000, priceLabel: "۵۰۰٬۰۰۰", note: "انتخاب محبوب برای یک ماه", popular: true },
    quarterly: { title: "سه‌ماهه", duration: "۹۰ روز", price: 1300000, priceLabel: "۱٬۳۰۰٬۰۰۰", note: "صرفه‌جویی برای یک فصل" },
    yearly: { title: "سالانه", duration: "۳۶۵ روز", price: 4000000, priceLabel: "۴٬۰۰۰٬۰۰۰", note: "برای یک سال کامل", bestValue: true },
    lifetime: { title: "بی‌نهایت", duration: "دسترسی مادام‌العمر", price: 8000000, priceLabel: "۸٬۰۰۰٬۰۰۰", note: "یک‌بار پرداخت؛ دسترسی همیشگی", lifetime: true }
  });
  if (!PREMIUM_PLANS[appState.selectedPlan]) appState.selectedPlan = "monthly";

  const THEMES = [
    { id: "midnight", name: "نیمه‌شب آرام", desc: "داشبورد تیره با نوارهای ظریف و عمق لایه‌ای", colors: ["#101827", "#7795d8", "#7ed8d0"], skin: "night" },
    { id: "aurora", name: "شفق قطبی", desc: "هاله‌های شناور و پنل‌های محو", colors: ["#17162b", "#9a82e8", "#65d6c7"], skin: "aurora" },
    { id: "sakura", name: "باغ شکوفه", desc: "کارت‌های نرم با قاب‌های گلبرگی", colors: ["#fff5f8", "#d779a5", "#8b75bc"], skin: "petal" },
    { id: "emerald", name: "دفتر زمردی", desc: "حاشیه‌های سبز و ردیف‌های منظم", colors: ["#eff8f1", "#2b8b68", "#b1c98a"], skin: "ledger" },
    { id: "sunset", name: "غروب کاغذی", desc: "سطوح گرم با نوارهای افقی", colors: ["#fff4e9", "#d77c51", "#e6b75e"], skin: "sunset" },
    { id: "ocean", name: "اطلس اقیانوس", desc: "شبکه موجی و پنل‌های افقی", colors: ["#edf7fb", "#397eaa", "#4abeb3"], skin: "waves" },
    { id: "lavender", name: "اتاق اسطوخودوس", desc: "کارت‌های قاب‌دار با سایه نرم", colors: ["#f6f2ff", "#8d78c6", "#86a6d8"], skin: "lavender" },
    { id: "forest", name: "جنگل مطالعه", desc: "بافت برگ‌مانند و پنل‌های طبیعی", colors: ["#f0f5ec", "#527c58", "#c1a86d"], skin: "forest" },
    { id: "galaxy", name: "اطلس ستاره‌ای", desc: "نقاط مداری و پس‌زمینه عمیق", colors: ["#11162a", "#8b79d9", "#79b6d7"], skin: "stars" },
    { id: "cherry", name: "کتابخانه گیلاس", desc: "قاب‌های کلاسیک و حاشیه دوخطی", colors: ["#fff4f4", "#b95770", "#dca2a7"], skin: "classic" },
    { id: "sand", name: "کاغذ صحرایی", desc: "سطوح کاغذی و گوشه‌های نامتقارن", colors: ["#f7f0e3", "#b58a50", "#d5b77a"], skin: "paper" },
    { id: "ice", name: "آزمایشگاه قطبی", desc: "پنل‌های تمیز و خطوط اندازه‌گیری", colors: ["#eff8fc", "#6096b8", "#a8d8e8"], skin: "lab" },
    { id: "mint", name: "دفتر نعنایی", desc: "کارت‌های برجسته و جداکننده‌های روشن", colors: ["#effaf6", "#4d9e8a", "#9bcf9c"], skin: "mint" },
    { id: "mono", name: "مینیمال خالص", desc: "فضای سفید و مرزبندی تایپوگرافیک", colors: ["#f4f5f6", "#505c6b", "#9da7b2"], skin: "minimal" },
    { id: "ruby", name: "جلد یاقوتی", desc: "پنل‌های عمیق با نوار عنوان برجسته", colors: ["#fff2f4", "#bd405d", "#e89aa9"], skin: "ruby" },
    { id: "neon-forest", name: "گیاه‌شناسی مدرن", desc: "شبکه برگ و کارت‌های سبز لایه‌ای", colors: ["#101d19", "#79c48a", "#d0d96b"], skin: "botanical" },
    { id: "candy", name: "استودیو رنگی", desc: "کارت‌های مدور و بلوک‌های شناور", colors: ["#fff4fb", "#d77ac4", "#9c8ce0"], skin: "playful" },
    { id: "volcano", name: "آتلیه آجر", desc: "سطوح آجری و تیترهای پرقدرت", colors: ["#271b1a", "#d66b51", "#d7a15c"], skin: "brick" },
    { id: "sapphire", name: "دفتر سلطنتی", desc: "قاب‌های رسمی و خط طلایی", colors: ["#f1f5fc", "#4169a7", "#c5a85c"], skin: "royal" },
    { id: "plum", name: "دفتر بنفش", desc: "پنل‌های لایه‌لایه و تیترهای برجسته", colors: ["#f7f1fa", "#885c9f", "#c08cae"], skin: "plum" },
    { id: "arctic-glow", name: "یخچال طبیعی", desc: "بافت بلوری و پنل‌های شفاف", colors: ["#eaf7fa", "#4c9da8", "#a7dbe4"], skin: "crystal" },
    { id: "desert", name: "کویر آرام", desc: "کاغذهای خاکی با لبه‌های نرم", colors: ["#f6eee2", "#ad7548", "#d3b17c"], skin: "desert" },
    { id: "tropical", name: "باغ گرمسیری", desc: "اشکال ارگانیک و بلوک‌های رنگی", colors: ["#eef9f3", "#278f85", "#a9c95e"], skin: "tropical" },
    { id: "honey", name: "دفتر عسل", desc: "نوارهای طلایی و کارت‌های کاغذی", colors: ["#fff8e8", "#b9892d", "#e4c36d"], skin: "honey" },
    { id: "rosewood", name: "چرم و کاغذ", desc: "سطوح چرمی و حاشیه‌های کلاسیک", colors: ["#f8f0ef", "#98616e", "#c89c83"], skin: "leather" },
    { id: "ultraviolet", name: "استودیو بنفش", desc: "گرادیان مورب و قاب‌های نامتقارن", colors: ["#17132b", "#8a65d5", "#c47fbd"], skin: "diagonal" },
    { id: "steel", name: "میز مهندسی", desc: "خطوط فنی و تقسیم‌بندی سخت‌گیرانه", colors: ["#edf2f6", "#5d7e9d", "#aabac8"], skin: "technical" },
    { id: "coral-reef", name: "مرجان روشن", desc: "طبقات منحنی و خطوط موجی", colors: ["#fff3ef", "#d97968", "#69bdb2"], skin: "coral" },
    { id: "hologram", name: "طیف منشوری", desc: "لایه‌های چندسطحی و قاب‌های رنگ‌پریده", colors: ["#f4f2fb", "#687ed0", "#ce80b9"], skin: "prism" },
    { id: "glass", name: "Glass شیشه‌ای", desc: "پنل‌های شفاف، محوشدگی واقعی و لایه‌های شناور", colors: ["#eaf1fa", "#6686b9", "#80c6c5"], skin: "glass" },
    { id: "glass-dark", name: "Glass شبانه", desc: "شیشه دودی، انعکاس نور و عمق چندلایه", colors: ["#101827", "#7196cb", "#8e79c8"], skin: "glassdark" },
    { id: "editorial", name: "مجله برنامه‌ریزی", desc: "ستون‌بندی تحریریه و تیترهای بزرگ", colors: ["#faf7f0", "#252d39", "#b66e4d"], skin: "editorial" },
    { id: "notebook", name: "دفتر خط‌دار", desc: "خطوط دفتر، حاشیه قرمز و کارت یادداشت", colors: ["#fffdf5", "#577da4", "#d47c75"], skin: "notebook" },
    { id: "swiss-grid", name: "سوئیس گرید", desc: "شبکه هندسی دقیق و تایپوگرافی درشت", colors: ["#f4f4f1", "#20252b", "#e05a45"], skin: "swiss" },
    { id: "blueprint", name: "نقشه مهندسی", desc: "شبکه نقشه، خطوط اندازه و بلوک‌های نقشه‌کشی", colors: ["#122a42", "#77b8d8", "#e0b968"], skin: "blueprint" },
    { id: "library", name: "کتابخانه کلاسیک", desc: "قاب‌های چوبی، ستون‌های کتاب و برچسب دسته‌بندی", colors: ["#f4eee3", "#805d3e", "#b99a68"], skin: "library" },
    { id: "linen", name: "کتان طبیعی", desc: "بافت پارچه‌ای و کارت‌های کم‌ارتفاع", colors: ["#f4f0e7", "#8c8a73", "#c2aa84"], skin: "linen" },
    { id: "zen", name: "ذن و تمرکز", desc: "فضای خلوت، دایره‌های آرام و حداقل خطوط", colors: ["#f2f4ef", "#778c78", "#c5b99b"], skin: "zen" },
    { id: "architect", name: "استودیو معماری", desc: "گرید مدولار، خطوط ضخیم و سطوح بتنی", colors: ["#e9e8e4", "#606a70", "#bd8e62"], skin: "architect" },
    { id: "calendar", name: "تقویم آکادمیک", desc: "خانه‌بندی جدولی، ستون روزها و نشانه‌های زمان", colors: ["#f1f5f8", "#477b9e", "#d19a55"], skin: "calendar" }
 ,

    { id: "bauhaus", name: "باوهاوس", desc: "هندسه‌های جسور، بلوک‌های رنگی و ترکیب‌بندی نامتقارن", colors: ["#f4f0e7", "#d94b36", "#244b78"], skin: "bauhaus" },
    { id: "academic", name: "آکادمیک", desc: "فضای دانشگاهی با سربرگ رسمی، ستون‌های منظم و نشان‌های درسی", colors: ["#f2f5f3", "#355b50", "#b28a52"], skin: "academic" },
    { id: "newspaper", name: "روزنامه‌ای", desc: "ستون‌بندی تحریریه، تیترهای درشت و خطوط چاپی", colors: ["#f5f1e8", "#252525", "#9d392e"], skin: "newspaper" },
    { id: "origami", name: "اوریگامی", desc: "سطوح تاخورده، گوشه‌های مورب و لایه‌های کاغذی", colors: ["#f4f1ea", "#647d9a", "#d48d62"], skin: "origami" },
    { id: "atelier", name: "آتلیه طراحی", desc: "صفحه‌بندی خلاق، برچسب‌های شناور و کارت‌های پوسترمانند", colors: ["#f5f0eb", "#8e5a70", "#d19a58"], skin: "atelier" },
    { id: "chalkboard", name: "تخته‌سیاه", desc: "بافت گچی، قاب تخته‌ای و یادداشت‌های دست‌نویس", colors: ["#202b29", "#d9dfd2", "#c5a66a"], skin: "chalkboard" },
    { id: "terracotta", name: "سفال و سفالینه", desc: "بافت خاک رس، قاب‌های ارگانیک و خطوط گرم", colors: ["#f2e7dc", "#a65d45", "#d4a477"], skin: "terracotta" },
    { id: "monochrome", name: "تک‌رنگ حرفه‌ای", desc: "سیاه‌وسفید، کنتراست بالا و شبکه‌بندی سخت", colors: ["#f1f1ef", "#202326", "#777d82"], skin: "monochrome" },
    { id: "pastel-study", name: "پاستلی مطالعه", desc: "کارت‌های شناور، نوارهای رنگی نرم و فرم‌های گرد", colors: ["#f7f3f8", "#9a86bd", "#7bb9b1"], skin: "pastel" },
    { id: "cobalt", name: "کوبالت", desc: "پنل‌های عمیق، خطوط برجسته و بلوک‌های رنگی", colors: ["#101e36", "#6da4e8", "#e3b95e"], skin: "cobalt" },
    { id: "cafe", name: "کافه مطالعه", desc: "کاغذ کرم، قهوه‌ای چوبی و کارت‌های شبیه منو", colors: ["#f4eee4", "#795b43", "#b68a59"], skin: "cafe" },
    { id: "museum", name: "موزه هنر", desc: "حاشیه‌های قاب‌مانند، فضای سفید و چیدمان گالری", colors: ["#f3f0e9", "#565f69", "#ad8a5b"], skin: "museum" },
    { id: "grid-paper", name: "کاغذ شطرنجی", desc: "شبکه دفتر ریاضی، خطوط راهنما و کادرهای دقیق", colors: ["#f4f7f8", "#527b9d", "#d16e5c"], skin: "gridpaper" },
    { id: "neoclassic", name: "نئوکلاسیک", desc: "قاب‌های ظریف، سرستون‌های تزئینی و تناسب رسمی", colors: ["#f4efe5", "#80664b", "#b99a65"], skin: "neoclassic" },
    { id: "nordic", name: "اسکاندیناوی", desc: "فضای خلوت، چوب روشن و سطوح ساده و کاربردی", colors: ["#f1f2ed", "#718477", "#c6b99d"], skin: "nordic" },
    { id: "mosaic", name: "موزاییک", desc: "قطعات هندسی رنگی و بلوک‌های چندبخشی", colors: ["#f4f0e9", "#427e83", "#d77c5e"], skin: "mosaic" },
    { id: "topographic", name: "توپوگرافی", desc: "خطوط منحنی نقشه، حلقه‌های ارتفاعی و لایه‌های زمین", colors: ["#edf1e9", "#667d63", "#c39a61"], skin: "topographic" },
    { id: "vintage", name: "وینتیج", desc: "کاغذ قدیمی، مهرها، حاشیه‌های چاپی و حس دفتر قدیمی", colors: ["#eee5d5", "#795e4b", "#a76e55"], skin: "vintage" },
    { id: "clinical", name: "آزمایشگاهی", desc: "چیدمان داده‌محور، برچسب‌های دقیق و خطوط تمیز", colors: ["#edf4f5", "#477d8b", "#79aaa5"], skin: "clinical" },
    { id: "sunlit", name: "نور صبح", desc: "سطوح روشن، سایه‌های بلند و لکه‌های نور طبیعی", colors: ["#fbf5e9", "#c28a4e", "#779a91"], skin: "sunlit" },

    { id: "doran-studio", name: "استودیو دوران", desc: "تایپوگرافی دقیق و چیدمان استودیویی", colors: ["#f4f0e9", "#384d63", "#c58d61"], skin: "doranstudio" },
    { id: "monument", name: "مونومنت", desc: "پنل‌های سنگی، حاشیه‌های معماری و تیترهای یادمانی", colors: ["#e9e6df", "#62666b", "#b58c62"], skin: "monument" },
    { id: "terrace", name: "تراس روشن", desc: "سطوح باز، سایه‌های آفتابی و ستون‌های هواخورده", colors: ["#f5f4ed", "#6e8b80", "#d7a56f"], skin: "terrace" },
    { id: "metro", name: "متروپلن", desc: "نقشه مسیرها، ایستگاه‌ها و تقسیم‌بندی خطی برنامه", colors: ["#f1f3f5", "#286c9a", "#e1a044"], skin: "metro" },
    { id: "ceramic-grid", name: "سرامیک هندسی", desc: "کاشی‌های شبکه‌ای، بندکشی و کارت‌های قطعه‌ای", colors: ["#f3eee7", "#527b80", "#c87b5b"], skin: "ceramic" },
    { id: "night-school", name: "کلاس شبانه", desc: "تخته تیره، نور موضعی و کاغذهای یادداشت روشن", colors: ["#18242b", "#d2b77b", "#8ab4a8"], skin: "nightschool" },
    { id: "atlas", name: "اطلس مطالعاتی", desc: "نقشه‌های لایه‌ای، نشانه‌های مسیر و خطوط راهنما", colors: ["#eef1e9", "#557b70", "#c08b5c"], skin: "atlas" },
    { id: "inkwell", name: "مرکبدان", desc: "جوهر تیره، حاشیه‌های قلمی و سطوح کاغذی", colors: ["#f5f0e7", "#293b4c", "#a35f4c"], skin: "inkwell" },
    { id: "garden-plan", name: "نقشه باغ", desc: "بخش‌بندی ارگانیک، مسیرهای منحنی و نشانه‌های گیاهی", colors: ["#f0f4eb", "#5d8664", "#c5a16b"], skin: "gardenplan" },
    { id: "linen-rose", name: "کتان رزگلد", desc: "بافت پارچه، قاب‌های دوخته‌شده و برچسب‌های ظریف", colors: ["#f7f0ec", "#a97875", "#c5a17f"], skin: "linenrose" },
    { id: "signal", name: "سیگنال", desc: "نوارهای وضعیت، نشانگرهای واضح و ساختار اطلاعاتی", colors: ["#eef2f4", "#2c6f83", "#d49a43"], skin: "signal" },
    { id: "soft-brutal", name: "بروتالیسم نرم", desc: "بلوک‌های بزرگ، قاب‌های پررنگ و چیدمان نامتقارن", colors: ["#f2eee6", "#343a40", "#d56b4c"], skin: "softbrutal" },
    { id: "sunroom", name: "اتاق آفتاب", desc: "نور گرم پنجره، پنل‌های روشن و سایه‌های کشیده", colors: ["#fff8e9", "#c18a4d", "#7c9b8a"], skin: "sunroom" },
    { id: "astronomy", name: "رصدخانه", desc: "نمودارهای مداری، حلقه‌های ستاره‌ای و زمینه عمیق", colors: ["#151d32", "#8aa5d5", "#d3b36e"], skin: "astronomy" },
    { id: "chalk-notes", name: "یادداشت گچی", desc: "کاغذهای یادداشت روی زمینه تخته‌ای و خطوط دست‌نویس", colors: ["#24302e", "#d9dfd1", "#d2ad6d"], skin: "chalknotes" },
    { id: "marble", name: "مرمر", desc: "رگه‌های سنگی، پنل‌های صیقلی و قاب‌های لوکس", colors: ["#f1f0ed", "#747d86", "#b49a7b"], skin: "marble" },
    { id: "circuit", name: "مدار", desc: "مسیرهای الکترونیکی، گره‌های اتصال و خطوط فنی", colors: ["#101f2a", "#55b8ae", "#d0a45c"], skin: "circuit" },
    { id: "paper-fold", name: "کاغذ تاخورده", desc: "لایه‌های کاغذی، سایه تا و سطوح زاویه‌دار", colors: ["#f6f1e9", "#778ba2", "#d48b67"], skin: "paperfold" },
    { id: "quiet-luxe", name: "لوکس آرام", desc: "فضای خلوت، قاب‌های طلایی باریک و تناسبات ظریف", colors: ["#f4f0e8", "#71665a", "#b79a68"], skin: "quietluxe" },
    { id: "field-notes", name: "دفتر میدانی", desc: "برچسب‌های طبقه‌بندی، کاغذ یادداشت و نشانه‌های پژوهشی", colors: ["#eff0e5", "#66775d", "#b28b5b"], skin: "fieldnotes" },
    { id: "study-terrace", name: "تراس مطالعاتی", desc: "پنل‌های عریض، نوارهای افقی و حس فضای باز", colors: ["#f3f0e8", "#597d78", "#d1a46d"], skin: "terrace2" },
    { id: "deep-ocean", name: "اقیانوس عمیق", desc: "لایه‌های موجی تیره و کارت‌های شناور", colors: ["#101f32", "#5aa6c8", "#e0b86a"], skin: "deepocean" },
    { id: "copper-lab", name: "آزمایشگاه مسی", desc: "خطوط فنی و قاب‌های فلزی گرم", colors: ["#202a30", "#c47d54", "#83b5b2"], skin: "copperlab" },
    { id: "rose-editorial", name: "تحریریه رز", desc: "ستون‌بندی مجله‌ای با حاشیه‌های رزگلد", colors: ["#f7eeec", "#a76d78", "#c49a79"], skin: "roseeditorial" },
    { id: "graphite", name: "گرافیت", desc: "سطوح ذغالی، تیترهای برجسته و کادرهای سخت", colors: ["#202326", "#9ba6ad", "#e0a35d"], skin: "graphite" },
    { id: "citrus", name: "مرکبات", desc: "بلوک‌های رنگی زرد و سبز با چیدمان پویا", colors: ["#f7f5df", "#76934a", "#e1a93d"], skin: "citrus" },
    { id: "blue-hour", name: "ساعت آبی", desc: "پس‌زمینه شبانه با هاله‌های آبی و بنفش", colors: ["#131b35", "#6488d8", "#a78bfa"], skin: "bluehour" },
    { id: "clay-studio", name: "استودیوی سفال", desc: "کارت‌های برجسته با لبه‌های نرم و بافت گرم", colors: ["#f1e4d8", "#a9654d", "#d5a16d"], skin: "claystudio" },
    { id: "forest-library", name: "کتابخانه جنگلی", desc: "قاب‌های کتابخانه‌ای با سبزهای عمیق", colors: ["#eaf0e6", "#476b50", "#b69a67"], skin: "forestlibrary" },
    { id: "violet-grid", name: "شبکه بنفش", desc: "گرید هندسی، پنل‌های نامتقارن و رنگ بنفش", colors: ["#f2eff9", "#7762ad", "#d18bbd"], skin: "violetgrid" },
    { id: "sandstone", name: "ماسه‌سنگ", desc: "بافت سنگی و کارت‌های لایه‌ای خاکی", colors: ["#f2eadc", "#9a7854", "#c5a06c"], skin: "sandstone" },
    { id: "mint-forms", name: "فرم‌های نعنایی", desc: "فرم‌های گرد، خطوط نرم و فضای روشن", colors: ["#eaf5ef", "#4f9680", "#a7c98c"], skin: "mintforms" },
    { id: "precision", name: "دقت مهندسی", desc: "جدول‌بندی منظم، خط‌کش‌ها و کادرهای دقیق", colors: ["#edf1f4", "#476c8c", "#d19b4b"], skin: "precision" },
    { id: "ink-noir", name: "جوهر نوآر", desc: "کاغذ روشن روی زمینه تیره با خطوط قلمی", colors: ["#20232b", "#d6c7a8", "#9c7c65"], skin: "inknoir" },
    { id: "sunset-arc", name: "قوس غروب", desc: "قوس‌های رنگی و پنل‌های مورب", colors: ["#fff0e6", "#cf765a", "#8c78bd"], skin: "sunsetarc" },
    { id: "porcelain", name: "چینی مینیمال", desc: "سطوح صیقلی، فاصله‌های زیاد و قاب‌های نازک", colors: ["#f4f5f4", "#7d9296", "#c3a88b"], skin: "porcelain" },
    { id: "amber-study", name: "مطالعه کهربایی", desc: "نوارهای طلایی و بلوک‌های شبیه دفتر", colors: ["#f7f0df", "#a87932", "#c4a45f"], skin: "amberstudy" },
    { id: "neon-circuit", name: "مدار نئونی", desc: "مسیرهای نورانی و کارت‌های تکنولوژیک", colors: ["#101d27", "#40b8b1", "#b18bfa"], skin: "neoncircuit" },
    { id: "paper-atelier", name: "آتلیه کاغذ", desc: "لایه‌های کاغذی، سایه‌های تاخورده و فرم‌های آزاد", colors: ["#f5f0e8", "#8b6b8e", "#c88c65"], skin: "paperatelier" },
    { id: "quiet-garden", name: "باغ آرام", desc: "سطوح سبز روشن، خطوط گیاهی و چیدمان خلوت", colors: ["#edf2e8", "#68866a", "#c1a06e"], skin: "quietgarden" }
  ];
  const THEME_CATEGORIES = {"شیشه‌ای و مدرن":["glass","glass-dark","aurora","arctic-glow","hologram","lavender","crystal","prism","doran-studio","quiet-luxe","midnight","deep-ocean","blue-hour"],"مهندسی و علمی":["ice","steel","technical","architect","calendar","blueprint","clinical","grid-paper","cobalt","signal","circuit","metro","copper-lab","precision","neon-circuit"],"تحریریه و نوشتاری":["editorial","newspaper","notebook","library","linen","cafe","vintage","inkwell","field-notes","chalkboard","chalk-notes","rose-editorial","ink-noir"],"مینیمال و منظم":["mono","monochrome","zen","swiss-grid","nordic","minimal","neoclassic","monument","soft-brutal","graphite","porcelain"],"هنری و خلاق":["bauhaus","origami","atelier","mosaic","museum","pastel-study","candy","terracotta","ceramic-grid","paper-fold","marble","clay-studio","violet-grid","paper-atelier"],"طبیعت و آرامش":["forest","neon-forest","ocean","tropical","coral-reef","topographic","sunlit","mint","garden-plan","terrace","sunroom","atlas","study-terrace","sandstone","quiet-garden"],"کلاسیک و آکادمیک":["academic","cherry","sand","ruby","sapphire","honey","rosewood","desert","forest-library","amber-study"],"رنگی و الهام‌بخش":["sakura","sunset","emerald","plum","volcano","ultraviolet","linen-rose","astronomy","night-school","galaxy","citrus","mint-forms","sunset-arc"]};
  const themeCategory = new Map();
  Object.entries(THEME_CATEGORIES).forEach(([category, ids]) => ids.forEach(id => themeCategory.set(id, category)));
  THEMES.forEach(theme => theme.category = themeCategory.get(theme.id) || "سایر فضاها");
  // Font selection UI is removed; EDUPILOT always uses Sahel by default.
  appState.font = "sahel";
  document.body.dataset.font = "sahel";
  applyFontChoice(getFontChoice());


  const QUESTION_SUGGESTIONS = {
    5: ["۱۳:۰۰", "۱۴:۰۰", "۱۴:۳۰", "۱۵:۰۰", "۱۶:۰۰"],
    11: ["افزایش معدل", "تقویت درس‌های ضعیف", "آمادگی برای امتحانات", "قبولی در آزمون هدفم"],
    14: ["۱۸", "۱۹", "۱۹٫۵", "۲۰"],
    15: ["ریاضی", "علوم", "فارسی", "زبان انگلیسی", "فیزیک"],
    21: ["ریاضی", "علوم", "فارسی", "زبان انگلیسی", "مطالعات اجتماعی"],
    22: ["ریاضی", "علوم", "فارسی", "زبان انگلیسی", "درس دیگری"],
    25: ["ریاضی", "علوم", "فارسی", "زبان انگلیسی", "در همه درس‌ها تقریباً یکسان"],
    33: ["۱", "۲", "۳", "۴", "۵"],
    35: ["۱", "۲", "۳", "۴", "۵", "۶"],
    36: ["صبح ۸ تا ۱۱", "بعدازظهر ۱۵ تا ۱۸", "عصر ۱۷ تا ۲۰", "شب ۱۹ تا ۲۱"],
    51: ["۲۰", "۲۵", "۳۰", "۴۰", "۴۵", "۵۰"],
    58: ["۲۵", "۳۰", "۴۵", "۵۰", "۶۰"],
    61: ["فعلاً مشخص نیست", "این هفته", "هفته آینده", "۱۴۰۵/۰۹/۲۰"],
    63: ["هیچ‌کدام", "ریاضی: فصل جاری", "علوم: فصل جاری", "چند مبحث از درس‌های مختلف"],
    71: ["هیچ‌کدام", "کتاب کار مدرسه", "کتاب تست", "جزوه معلم"],
    73: ["هیچ‌کدام", "کلاس آنلاین", "آموزشگاه حضوری", "مدرسه" ]
  };

  const PREMIUM_FEATURES = [
    ["تحلیل پیشرفته عملکرد", "analytics", "نمودار نمره‌ها، نقاط قوت و درس‌های نیازمند توجه", "📊"],
    ["فلش‌کارت و مرور فاصله‌دار", "flashcards", "ساخت کارت و مرور در فاصله‌های هوشمند", "🧠"],
    ["آزمون‌ساز شخصی", "quiz", "بانک سؤال اختصاصی و آزمون چهارگزینه‌ای", "✍️"],
    ["بهینه‌ساز پیشرفته امتحانات", "examplus", "تحلیل فشار مطالعه و ظرفیت روزانه", "🗓️"],
    ["گزارش حرفه‌ای", "analytics", "گزارش جزئی، خروجی CSV و چاپ PDF", "📈"],
    ["نمونه‌ساز سؤال از جزوه", "notequestions", "ساخت سؤال از متن تایپی یا متن استخراج‌شده از جزوه", "📚"],
    ["خلاصه‌ساز جزوه", "summarizer", "استخراج نکته‌های مهم از متن درس", "✨"],
    ["دفترچه اشتباهات", "mistakes", "ثبت اشتباه، علت و راه‌حل برای مرور دوباره", "🧩"],
    ["آزمون شبیه‌ساز زمان‌دار", "simulator", "تمرین آزمون با زمان محدود و نتیجه فوری", "⏱️"],
    ["برنامه‌ریز ماهانه و سالانه", "longterm", "هدف‌گذاری بلندمدت و تقسیم آن به قدم‌های کوچک", "🗺️"],
    ["کتابخانه منابع", "resources", "مرتب‌سازی لینک‌ها، جزوه‌ها و منابع درسی", "🗂️"],
    ["نقشه مفهومی درس", "conceptmap", "ساخت نقشه مفهومی از موضوع و زیرموضوع‌ها", "🕸️"],
    ["چالش مطالعه و نشان‌ها", "challenge", "چالش‌های ۷، ۱۴ و ۳۰ روزه با نشان پیشرفت", "🏆"],
    ["دفتر بازتاب هفتگی", "reflection", "ثبت موفقیت‌ها، چالش‌ها و قدم بعدی", "📓"],
    ["مربی هوشمند مطالعه", "smartcoach", "پیشنهادهای قاعده‌محور بر اساس عملکرد ثبت‌شده", "🤖"]
  ];


  function applyTheme(themeId) {
    const chosen = THEMES.find(t => t.id === themeId) || THEMES[0];
    document.body.dataset.theme = chosen.id;
    appState.theme = chosen.id;
    saveState();
  }

  // Every question has both suggested answers and a free-text field.
  renderAnswerArea = function(question) {
    if (!question) return `<div class="answer-caption">در حال آماده‌سازی...</div>`;
    const suggestions = question.options || QUESTION_SUGGESTIONS[question.id] || [];
    const isNumber = question.kind === "number";
    const inputLabel = question.kind === "choice" ? "یا اگر گزینه مناسب خودت را پیدا نکردی، پاسخ دلخواهت را بنویس:" : (isNumber ? "یا مقدار دلخواهت را وارد کن:" : "اگر پیشنهادها مناسب نیستند، پاسخ خودت را بنویس:");
    const chips = suggestions.length ? `<div class="answer-caption">${question.kind === "choice" ? "یکی از پیشنهادها را انتخاب کن؛ یا پاسخ دلخواهت را بنویس:" : "چند پیشنهاد برای پاسخ سریع:"}</div><div class="option-grid question-suggestion-grid">${suggestions.map(option => `<button type="button" class="option-btn" data-answer="${escapeHTML(option)}">${escapeHTML(option)}</button>`).join("")}</div>` : "";
    return `${chips}<div class="custom-answer-caption">${inputLabel}</div><form class="answer-form" id="answer-custom-form"><input class="answer-input" id="answer-input" ${isNumber ? 'inputmode="decimal"' : ""} maxlength="500" autocomplete="off" placeholder="${isNumber ? "مثلاً ۳ یا ۲٫۵" : "پاسخت را اینجا بنویس..."}" required><button class="send-btn" type="submit">ارسال پاسخ</button></form><div class="answer-bottom"><span class="helper-note">هر گزینه‌ای را خواستی انتخاب کن؛ پاسخ آزاد هم پذیرفته می‌شود.</span><button class="skip-btn" id="skip-question">رد کردن سؤال ←</button></div>`;
  };
  bindAnswerControls = function() {
    $$('[data-answer]').forEach(btn => btn.addEventListener("click", () => submitAnswer(btn.dataset.answer)));
    const form = $("#answer-custom-form");
    if (form) form.addEventListener("submit", event => { event.preventDefault(); const value = $("#answer-input").value.trim(); if (value) submitAnswer(value); });
    const skip = $("#skip-question");
    if (skip) skip.addEventListener("click", skipQuestion);
  };

  // Premium status is only a local preview until a secure server verifies it.
  hasPremiumAccess = function() {
    const sub = appState.subscription || {};
    if (sub.source === "owner" || sub.source === "promo" || sub.plan === "lifetime") return sub.status === "active";
    if (sub.status !== "active") return false;
    if (!sub.expiresAt) return true;
    const expiry = new Date(sub.expiresAt);
    return Number.isFinite(expiry.getTime()) && expiry.getTime() > Date.now();
  };

  premiumGate = function(view, title, description) {
    if (!currentUser) { renderMembership({ requireLogin: true, returnView: view }); return true; }
    activeView = view; setActiveNav(view); setTitle(title);
    if (hasPremiumAccess()) return false;
    const previews = PREMIUM_FEATURES.map(([name, target, detail, icon]) => `<button class="premium-preview-card" data-view="${target}"><span>${icon}</span><strong>${escapeHTML(name)}</strong><small>${escapeHTML(detail)}</small><em>قفل‌شده · ویژه پریمیوم پلاس</em></button>`).join("");
    $("#view-container").innerHTML = `<section class="premium-lock-hero"><div class="premium-lock-orb">✦</div><span class="section-kicker">EDUPILOT · PREMIUM PLUS</span><h2>${escapeHTML(title)} با اشتراک پریمیوم پلاس فعال می‌شود.</h2><p>${escapeHTML(description)} برای دسترسی، طرح پریمیوم پلاس را انتخاب کن.</p><button class="premium-cta" data-view="membership">مشاهده اشتراک <span>←</span></button></section><div class="premium-preview-grid">${previews}</div><p class="premium-small-note">این نسخه پیش‌نمایش آفلاین است؛ اعتبارسنجی امن اشتراک باید در سرور انجام شود.</p>`;
    return true;
  };

  function renderDashboard() {
    activeView = "dashboard"; setActiveNav("dashboard"); setTitle("داشبورد EDUPILOT");
    const today = todayDate();
    const todayISO = dateISO(today);
    const stats = weeklyStats();
    const allDone = (appState.tasks || []).filter(t => t.done).length;
    const focusSessions = Object.values(appState.focusLog || {}).reduce((sum, value) => sum + Number(value || 0), 0);
    const activeDays = Object.values(appState.focusLog || {}).filter(value => Number(value || 0) > 0).length;
    const todayTasks = (appState.tasks || []).filter(t => t.date === todayISO).sort((a,b) => String(a.time).localeCompare(String(b.time)));
    const upcomingExams = (appState.exams || []).filter(exam => {
      try { return daysBetween(today, parseISO(exam.date)) >= 0; } catch { return false; }
    }).sort((a,b) => a.date.localeCompare(b.date));
    const nextExam = upcomingExams[0];
    const displayName = "دوست من";
    const todayText = jalaliLabel(today);
    const weekStart = addDays(today, -((today.getDay() + 1) % 7));
    const weekDays = Array.from({length:7}, (_,i) => addDays(weekStart, i));
    const weekStrip = weekDays.map(day => {
      const isToday = dateISO(day) === todayISO;
      const count = (appState.tasks || []).filter(t => t.date === dateISO(day)).length;
      return `<button class="dash-week-day ${isToday ? "is-today" : ""}" type="button" data-view="today"><small>${weekdayName(day).slice(0,2)}</small><strong>${jalaliLabel(day).split("/")[2]}</strong><i class="${count ? "has-plan" : ""}"></i></button>`;
    }).join("");
    const tasksMarkup = todayTasks.length ? todayTasks.slice(0,4).map((task, i) => `<div class="dash-task-row"><span class="dash-task-bullet bullet-${i%4}"></span><div class="dash-task-copy"><strong>${escapeHTML(task.title)}</strong><small>${escapeHTML(task.time || "—")} · ${Number(task.duration)||0} دقیقه</small></div><span class="dash-task-state ${task.done ? "is-done" : ""}">${task.done ? "✓" : "•"}</span></div>`).join("") : `<div class="dash-empty-task"><span>✦</span><strong>برای امروز هنوز وظیفه‌ای ثبت نشده</strong><small>با ساخت برنامه، قدم‌های امروزت اینجا نمایش داده می‌شوند.</small><button class="dash-inline-link" data-view="chat">ساخت برنامه با دستیار ←</button></div>`;
    const quickTools = [
      ["🗓️","برنامه امتحانات","مدیریت امتحان‌ها و فصل‌ها","exams","violet"],
      ["📋","برنامه هفتگی","نقشه راه هفت روز آینده","week","blue"],
      ["🤖","مربی هوشمند","پیشنهادهای مطالعه","smartcoach","pink"],
      ["⏱️","اتاق تمرکز","جلسه مطالعه عمیق","focus","orange"],
      ["📈","تحلیل پیشرفته","نمودار و نقاط قوت","analytics","cyan"],
      ["✍️","آزمون‌ساز شخصی","بانک سؤال اختصاصی","quiz","magenta"],
      ["🧠","فلش‌کارت هوشمند","مرور فاصله‌دار","flashcards","green"],
      ["✨","خلاصه‌ساز جزوه","نکته‌های کلیدی درس","summarizer","gold"],
      ["🔁","مرور هوشمند","مرور مطالب در زمان مناسب","flashcards","blue"],
      ["📒","دفترچه اشتباهات","ثبت و اصلاح اشتباه‌ها","mistakes","orange"]
    ];
    const toolCards = quickTools.map(([icon,title,desc,target,color]) => `<button class="dash-tool-card tone-${color}" data-view="${target}" type="button"><span class="dash-tool-icon">${icon}</span><strong>${title}</strong><small>${desc}</small><i>↗</i></button>`).join("");
    const themePills = THEMES.slice(0, 15).map(theme => `<button type="button" class="dash-theme-dot ${appState.theme === theme.id ? "selected" : ""}" data-theme-pick="${theme.id}" title="${escapeHTML(theme.name)}" aria-label="تم ${escapeHTML(theme.name)}" style="--swatch-bg:${theme.colors[0]};--swatch-a:${theme.colors[1]};--swatch-b:${theme.colors[2]}"></button>`).join("");
    const examLine = nextExam ? `<div class="dash-exam-mini"><span>🎓</span><div><strong>${escapeHTML(nextExam.subject)}</strong><small>${escapeHTML(nextExam.date_label || jalaliLabel(parseISO(nextExam.date)))} · ${Math.max(0,daysBetween(today,parseISO(nextExam.date)))} روز باقی‌مانده</small></div><button data-view="exams" aria-label="مشاهده امتحانات">←</button></div>` : `<div class="dash-exam-empty"><span>🎓</span><div><strong>امتحان بعدی‌ات را ثبت کن</strong><small>برنامه‌ریزی امتحانات را از همین‌جا شروع کن.</small></div><button data-view="exams">افزودن +</button></div>`;
    const premiumStatus = hasPremiumAccess() ? "دسترسی فعال" : "۱۵ ابزار ویژه";
    const progress = Math.max(0, Math.min(100, stats.percent));
    const monthNames = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
    const [, jalaliMonth] = todayText.split("/");
    const monthLabel = monthNames[Math.max(0, Number(jalaliMonth)-1)] || "تقویم";
    const calendarNumbers = weekDays.map(day => `<span class="dash-calendar-number ${dateISO(day)===todayISO?"current":""}">${jalaliLabel(day).split("/")[2]}</span>`).join("");
    const userLabel = "فضای مطالعه شخصی";
    $("#view-container").innerHTML = `
      <section class="dashboard-hero">
        <div class="dashboard-hero-art" role="img" aria-label="دانش‌آموز در فضای مطالعه شبانه"></div>
        <div class="dashboard-hero-copy">
          <span class="dash-kicker">YOUR FUTURE STARTS HERE</span>
          <h2>سلام ${escapeHTML(displayName)}!<br><em>آینده‌ات را هوشمندانه بساز.</em></h2>
          <p>با برنامه‌ریزی هوشمند EDUPILOT، هر روز یک قدم به هدف‌هایت نزدیک‌تر شو.</p>
          <button class="dash-start-btn" data-view="chat">شروع برنامه‌ریزی <span>➜</span></button>
        </div>
        <div class="dashboard-hero-stats">
          <article class="dash-stat-card stat-gold"><span>🏆</span><small>وظایف تکمیل‌شده</small><strong>${allDone}</strong><em>قدم‌های ثبت‌شده</em></article>
          <article class="dash-stat-card stat-fire"><span>🔥</span><small>جلسه‌های تمرکز</small><strong>${focusSessions}</strong><em>${activeDays} روز فعال</em></article>
          <article class="dash-stat-card stat-check"><span>✓</span><small>پیشرفت ۷ روز اخیر</small><strong>${stats.percent}٪</strong><em>${stats.completed} از ${stats.total} وظیفه</em></article>
        </div>
      </section>

      <div class="dashboard-main-grid">
        <section class="dashboard-primary-column">
          <section class="dash-tools-section">
            <div class="dash-section-head"><div><span class="dash-kicker">YOUR SMART TOOLBOX</span><h3>ابزارهای سریع <b>⚡</b></h3></div><button class="dash-see-all" data-view="membership">مشاهده همه امکانات ←</button></div>
            <div class="dash-tools-grid">${toolCards}</div>
          </section>
          <div class="dash-lower-grid">
            <section class="dash-panel dash-calendar-panel">
              <div class="dash-section-head"><div><span class="dash-kicker">STUDY CALENDAR</span><h3>تقویم و برنامه‌ها <b>▦</b></h3></div><button class="dash-see-all" data-view="week">مشاهده کامل ←</button></div>
              <div class="dash-calendar-month"><button data-view="week" aria-label="هفته قبل">‹</button><strong>${monthLabel} ${todayText.split("/")[0]}</strong><button data-view="week" aria-label="هفته بعد">›</button></div>
              <div class="dash-week-strip">${weekStrip}</div>
              <div class="dash-calendar-foot"><span>امروز</span><strong>${todayText}</strong></div>
              ${examLine}
            </section>
            <section class="dash-panel dash-progress-panel">
              <div class="dash-section-head"><div><span class="dash-kicker">YOUR PROGRESS</span><h3>پیشرفت مطالعه <b>▥</b></h3></div></div>
              <div class="dash-progress-ring" style="--dash-progress:${progress}%"><div><strong>${stats.percent}٪</strong><small>پیشرفت هفتگی</small></div></div>
              <p>${stats.total ? `${stats.completed} وظیفه از ${stats.total} وظیفه انجام شده است.` : "با ثبت و انجام وظایف، نمودار پیشرفتت کامل می‌شود."}</p>
              <div class="dash-progress-meta"><span>هدف هفتگی</span><strong>${stats.completed}/${stats.total}</strong></div>
              <button class="dash-outline-btn" data-view="report">مشاهده جزئیات <b>←</b></button>
            </section>
          </div>
        </section>

        <aside class="dashboard-side-column">
          <section class="dash-premium-card">
            <div class="dash-premium-copy"><span>👑</span><small>EDUPILOT EXCLUSIVE</small><h3>اشتراک پریمیوم پلاس</h3><p>دسترسی به ابزارهای ویژه و حرفه‌ای برای مطالعه هوشمندتر.</p><button data-view="membership">${premiumStatus} <b>←</b></button></div>
            <img src="static/hero-robot.png" alt="ربات همراه EDUPILOT" loading="lazy">
            <div class="dash-premium-spark">✦</div>
          </section>
          <section class="dash-panel dash-today-panel">
            <div class="dash-section-head"><div><span class="dash-kicker">TODAY'S MISSION</span><h3>وظایف امروز <b>▣</b></h3></div><button class="dash-see-all" data-view="today">همه ←</button></div>
            <div class="dash-tasks-list">${tasksMarkup}</div>
          </section>
          <section class="dash-panel dash-chat-preview">
            <div class="dash-chat-head"><div><span class="dash-kicker">YOUR AI COMPANION</span><h3>گفت‌وگو با دستیار</h3></div><span class="dash-bot-online">● آنلاین</span></div>
            <div class="dash-chat-message"><img src="static/hero-robot.png" alt="ربات EDUPILOT"><p>سلام! من دستیار هوشمند EDUPILOT هستم؛ چه کمکی از دستم برمی‌آید؟</p></div>
            <button class="dash-chat-open" data-view="chat">رفتن به گفت‌وگو <b>➜</b></button>
          </section>
        </aside>
      </div>

      <section class="dash-theme-strip"><div><span>🎨</span><strong>۸۰ فضای طراحی مستقل</strong><small>ظاهر دلخواهت را انتخاب کن</small></div><div class="dash-theme-dots">${themePills}</div><button data-view="themes">دیدن همه تم‌ها ←</button></section>
      <div class="dash-dashboard-foot"><span>EDUPILOT · SMALL STEPS, BIG DREAMS</span><span>${todayText} · ${userLabel}</span></div>
    `;
  }

  function renderThemes() {
    activeView = "themes"; setActiveNav("themes"); setTitle("تم‌های EDUPILOT");
    const categoryOrder = Object.keys(THEME_CATEGORIES);
    const sections = categoryOrder.map(category => {
      const items = THEMES.filter(theme => theme.category === category);
      if (!items.length) return "";
      const cards = items.map(theme => `<button class="theme-card skin-card skin-${theme.skin} ${appState.theme === theme.id ? "selected" : ""}" data-theme-pick="${theme.id}">
        <span class="theme-preview skin-preview skin-${theme.skin}" style="--swatch-bg:${theme.colors[0]};--swatch-a:${theme.colors[1]};--swatch-b:${theme.colors[2]}"><i></i><i></i><i></i><b>EDU</b><span class="preview-lines"></span><span class="preview-chip"></span></span>
        <strong>${escapeHTML(theme.name)}</strong><small>${escapeHTML(theme.desc)}</small><em>${appState.theme === theme.id ? "تم فعلی ✓" : "انتخاب این تم"}</em></button>`).join("");
      return `<section class="theme-category-section"><div class="theme-category-heading"><div><span class="section-kicker">DESIGN COLLECTION</span><h3>${escapeHTML(category)}</h3></div><span class="date-pill">${items.length} تم</span></div><div class="theme-grid">${cards}</div></section>`;
    }).join("");
    const extras = THEMES.filter(theme => theme.category === "سایر فضاها");
    const extraSection = extras.length ? `<section class="theme-category-section"><div class="theme-category-heading"><h3>سایر فضاها</h3><span class="date-pill">${extras.length} تم</span></div><div class="theme-grid">${extras.map(theme => `<button class="theme-card skin-card skin-${theme.skin} ${appState.theme === theme.id ? "selected" : ""}" data-theme-pick="${theme.id}"><span class="theme-preview skin-preview skin-${theme.skin}" style="--swatch-bg:${theme.colors[0]};--swatch-a:${theme.colors[1]};--swatch-b:${theme.colors[2]}"><i></i><i></i><i></i><b>EDU</b><span class="preview-lines"></span><span class="preview-chip"></span></span><strong>${escapeHTML(theme.name)}</strong><small>${escapeHTML(theme.desc)}</small><em>${appState.theme === theme.id ? "تم فعلی ✓" : "انتخاب این تم"}</em></button>`).join("")}</div></section>` : "";
    const fontChoice = getFontChoice();
    const fontItems = [
      { id: "current", name: "فونت فعلی EDUPILOT", desc: "فونت پیش‌فرض فعلی برنامه", sample: "برنامه‌ریزی بهتر، قدم‌به‌قدم" },
      { id: "doran", name: "Doran", desc: "تیتر ExtraBold · متن Light · رابط Regular · وزن‌های کامل", sample: "برنامه‌ریزی بهتر، قدم‌به‌قدم" },
      ...(EXTENDED_FONT_CHOICES ? FONT_OPTIONS.map(font => ({ id: font.id, name: font.name, desc: "فونت فارسی مستقل · بارگذاری آنلاین", sample: "برنامه‌ریزی بهتر، قدم‌به‌قدم" })) : [])
    ];
    const fontCards = fontItems.map(font => `<button type="button" class="font-option-card ${fontChoice === font.id ? "selected" : ""}" data-font-choice="${font.id}" aria-pressed="${fontChoice === font.id}">
      <strong>${escapeHTML(font.name)}</strong>
      <span class="font-option-sample">${escapeHTML(font.sample)}</span>
      <small>${escapeHTML(font.desc)}</small>
      <span class="font-option-status">${fontChoice === font.id ? "فونت فعال ✓" : "انتخاب فونت"}</span>
    </button>`).join("");
    const fontPanel = `<section class="font-settings-panel"><div class="card-title"><strong>فونت برنامه</strong><small>انتخاب فونت برای سایت و اپلیکیشن</small></div>
      <p class="font-settings-note">فونت انتخابی روی تمام بخش‌های برنامه اعمال می‌شود و انتخابت در همین دستگاه ذخیره می‌ماند. فونت‌های اضافی برای بارگیری به اینترنت نیاز دارند.</p>
      <div class="font-settings-grid ${EXTENDED_FONT_CHOICES ? "font-settings-grid-extended" : ""}">${fontCards}</div>
    </section>`;
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">DESIGN YOUR STUDY SPACE</span><h2>۸۰ فضای طراحی متفاوت برای برنامه‌ریزی تو.</h2><p>تم‌ها بر اساس سبک طراحی دسته‌بندی شده‌اند؛ هر مجموعه ظاهر و ساختار ویژه خودش را دارد.</p></div><span class="date-pill">${THEMES.length} تم</span></div>${fontPanel}${sections}${extraSection}`;
  }

  const WEEKDAYS = [
    { value: 6, label: "شنبه" }, { value: 0, label: "یکشنبه" }, { value: 1, label: "دوشنبه" },
    { value: 2, label: "سه‌شنبه" }, { value: 3, label: "چهارشنبه" }, { value: 4, label: "پنجشنبه" }, { value: 5, label: "جمعه" }
  ];
  function renderWeeklyBuilder() {
    activeView = "weeklybuilder"; setActiveNav("weeklybuilder"); setTitle("سازنده برنامه هفتگی");
    const blocks = appState.weekBuilderBlocks.map(block => `<div class="commitment-row"><span class="commitment-day">${WEEKDAYS.find(d => d.value === Number(block.day))?.label || "روز"}</span><div><strong>${escapeHTML(block.title)}</strong><small>${escapeHTML(block.start)} تا ${escapeHTML(block.end)}</small></div><button data-wb-remove="${escapeHTML(block.id)}" aria-label="حذف">×</button></div>`).join("");
    const grouped = new Map();
    appState.weekBuilderTasks.forEach(task => { if (!grouped.has(task.date)) grouped.set(task.date, []); grouped.get(task.date).push(task); });
    const plans = [...grouped.values()].map(tasks => `<section class="day-card"><div class="day-card-head"><strong>${escapeHTML(tasks[0].weekday)}</strong><span>${escapeHTML(tasks[0].date_label)}</span></div>${tasks.map(task => `<div class="day-task"><i></i><div><strong>${escapeHTML(task.title)}</strong><small>${escapeHTML(task.time)} · ${task.duration} دقیقه</small></div></div>`).join("")}</section>`).join("");
    const settings = appState.weekBuilderSettings;
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">YOUR OWN WEEK</span><h2>برنامه ثابت هفته‌ات را وارد کن.</h2><p>کلاس‌ها، مدرسه، ورزش یا زمان‌های غیرقابل‌تغییر را بنویس تا EDUPILOT زمان‌های آزاد را برای مطالعه پر کند.</p></div><span class="date-pill">جدا از گفت‌وگو با دستیار</span></div><div class="weekly-builder-layout"><section class="panel builder-panel"><div class="card-title"><strong>＋ افزودن برنامه ثابت</strong><small>کلاس، مدرسه، ورزش و...</small></div><form id="wb-block-form" class="premium-form"><label>روز هفته<select id="wb-day">${WEEKDAYS.map(d => `<option value="${d.value}">${d.label}</option>`).join("")}</select></label><label>عنوان فعالیت<input id="wb-title" maxlength="70" placeholder="مثلاً کلاس زبان یا مدرسه" required></label><div class="builder-time-row"><label>شروع<input id="wb-start" type="time" value="08:00" required></label><label>پایان<input id="wb-end" type="time" value="14:00" required></label></div><button class="primary-btn full-btn" type="submit">افزودن به برنامه ثابت</button></form><div class="commitment-list">${blocks || `<div class="empty-state compact-empty">هنوز برنامه ثابتی ثبت نکرده‌ای.</div>`}</div></section><section class="panel builder-panel"><div class="card-title"><strong>تنظیمات مطالعه</strong><small>زمان آزاد روزانه</small></div><form id="wb-settings-form" class="premium-form"><label>شروع بازه مطالعه<input id="wb-study-start" type="time" value="${escapeHTML(settings.startTime || "16:00")}"></label><label>زمان مطالعه روزانه (دقیقه)<input id="wb-daily-minutes" type="number" min="30" max="300" step="15" value="${escapeHTML(settings.dailyMinutes || 90)}"></label><label>مدت هر جلسه (دقیقه)<select id="wb-session-minutes"><option value="25" ${Number(settings.sessionMinutes)===25?"selected":""}>۲۵ دقیقه</option><option value="35" ${Number(settings.sessionMinutes)===35?"selected":""}>۳۵ دقیقه</option><option value="45" ${Number(settings.sessionMinutes)===45?"selected":""}>۴۵ دقیقه</option><option value="50" ${Number(settings.sessionMinutes)===50?"selected":""}>۵۰ دقیقه</option></select></label><button class="premium-cta full-btn" type="submit">ساخت برنامه از زمان‌های آزاد ✨</button></form><p class="builder-hint">برنامه ساخته‌شده در این بخش مستقل از برنامه‌ای است که گفت‌وگوی دستیار می‌سازد.</p></section></div><div class="builder-output-head"><div><h3>برنامه پیشنهادی تو</h3><small>${appState.weekBuilderTasks.length ? `${appState.weekBuilderTasks.length} جلسه مطالعه` : "هنوز برنامه‌ای ساخته نشده"}</small></div><button class="secondary-btn" id="wb-clear">پاک‌کردن برنامه ساخته‌شده</button></div><div class="week-grid">${plans || `<div class="empty-state"><div class="empty-icon">🗓</div><h3>زمان‌های آزادت را به برنامه تبدیل کن</h3><p>ابتدا برنامه ثابت را ثبت کن و بعد دکمه ساخت برنامه را بزن.</p></div>`}</div>`;
    $("#wb-block-form")?.addEventListener("submit", event => {
      event.preventDefault();
      const day = Number($("#wb-day").value), title = $("#wb-title").value.trim(), start = $("#wb-start").value, end = $("#wb-end").value;
      const a = parseClock(start), b = parseClock(end);
      if (!title || a === null || b === null || b <= a) { notify("عنوان و ساعت شروع و پایان معتبر وارد کن."); return; }
      appState.weekBuilderBlocks.push({ id: `wb_${Date.now()}`, day, title, start, end }); saveState(); renderWeeklyBuilder(); notify("برنامه ثابت اضافه شد.");
    });
    $("#wb-settings-form")?.addEventListener("submit", event => {
      event.preventDefault();
      appState.weekBuilderSettings = { startTime: $("#wb-study-start").value || "16:00", dailyMinutes: Math.max(30, Math.min(300, Number($("#wb-daily-minutes").value) || 90)), sessionMinutes: Number($("#wb-session-minutes").value) || 45 };
      buildWeeklyBuilderPlan(); saveState(); renderWeeklyBuilder(); notify("برنامه مطالعه هفتگی ساخته شد.");
    });
    $("#wb-clear")?.addEventListener("click", () => { appState.weekBuilderTasks = []; saveState(); renderWeeklyBuilder(); notify("برنامه ساخته‌شده پاک شد."); });
  }

  function buildWeeklyBuilderPlan() {
    const cfg = appState.weekBuilderSettings;
    const tasks = [];
    const studyStart = parseClock(cfg.startTime) ?? 16 * 60;
    const duration = Math.max(25, Math.min(60, Number(cfg.sessionMinutes) || 45));
    const daily = Math.max(30, Math.min(300, Number(cfg.dailyMinutes) || 90));
    const subjects = [...new Set(appState.exams.map(e => e.subject).filter(Boolean))];
    if (!subjects.length) subjects.push(answer(22, "درس اولویت‌دار") || "درس اولویت‌دار", answer(15, "درس دوم") || "درس دوم");
    for (let offset = 0; offset < 7; offset++) {
      const date = addDays(todayDate(), offset), day = date.getDay();
      const busy = appState.weekBuilderBlocks.filter(b => Number(b.day) === day).map(b => ({ start: parseClock(b.start), end: parseClock(b.end) })).filter(b => b.start !== null && b.end !== null);
      let cursor = studyStart, spent = 0, subjectIndex = offset % subjects.length, guard = 0;
      while (spent < daily && guard++ < 18) {
        const collision = busy.find(b => cursor < b.end && cursor + duration > b.start);
        if (collision) { cursor = collision.end + 10; continue; }
        if (cursor + duration > 22 * 60) break;
        const subject = subjects[subjectIndex++ % subjects.length];
        tasks.push({ id: `wbtask_${dateISO(date)}_${tasks.length}`, date: dateISO(date), date_label: jalaliLabel(date), weekday: weekdayName(date), time: clockLabel(cursor), duration, title: `مطالعه و تمرین ${subject}`, done: false });
        cursor += duration + 10; spent += duration;
      }
    }
    appState.weekBuilderTasks = tasks;
    return tasks;
  }

  // Regenerate a genuinely different weekly plan, optionally honoring a short preference.
  replanPlan = function() {
    const oldDone = new Set((appState.tasks || []).filter(t => t.done).map(t => `${t.date}|${t.title}`));
    const built = buildWeekPlan();
    const variant = appState.planVariant = (Number(appState.planVariant || 0) + 1);
    const feedback = $("#replan-feedback")?.value?.trim().toLowerCase() || "";
    const groups = new Map();
    built.tasks.forEach(task => { if (!groups.has(task.date)) groups.set(task.date, []); groups.get(task.date).push(task); });
    const next = [];
    for (const [date, dayTasks] of groups) {
      let items = [...dayTasks];
      if (items.length > 1) {
        const shift = variant % items.length;
        items = items.slice(shift).concat(items.slice(0, shift));
      }
      if (feedback.includes("کمتر") || feedback.includes("سبک") || feedback.includes("خسته") || feedback.includes("استراحت")) items = items.slice(0, Math.max(1, items.length - 1));
      if (feedback.includes("بیشتر") && !feedback.includes("استراحت") && items.length < 5 && items.length) { const last = items[items.length - 1]; items.push({ ...last, id: `${last.id}_extra${variant}`, title: feedback.includes("مرور") ? `مرور تکمیلی: ${answer(22, "درس اولویت‌دار")}` : `تمرین تکمیلی: ${answer(15, "درس اولویت‌دار")}`, done: false }); }
      const timeShift = feedback.includes("صبح") ? -45 : feedback.includes("عصر") ? 45 : (variant % 3) * 10;
      items.forEach((task, index) => {
        let minute = (parseClock(task.time) ?? 16 * 60) + timeShift + index * 5;
        minute = Math.max(7 * 60, Math.min(21 * 60, minute));
        let title = task.title;
        if (feedback.includes("تمرین")) title = title.replace(/مطالعه|یادگیری/g, "تمرین و حل سؤال");
        else if (feedback.includes("مرور")) title = title.replace(/تمرین/g, "مرور و جمع‌بندی");
        else if (variant % 2 === 0) title = title.replace("مطالعه", "یادگیری فعال");
        const id = `${task.id}_v${variant}`;
        next.push({ ...task, id, title, time: clockLabel(minute), done: oldDone.has(`${date}|${task.title}`) });
      });
    }
    appState.tasks = next; saveState();
    if (activeView === "today") renderToday(); else renderWeek();
    notify(`نسخه جایگزین شماره ${variant} ساخته شد.`);
  };

  const originalRenderWeek = renderWeek;
  renderWeek = function() {
    originalRenderWeek();
    const heading = $("#view-container .view-heading");
    if (!heading) return;
    const panel = document.createElement("section");
    panel.className = "week-alternate-panel";
    panel.innerHTML = `<div><strong>این برنامه باب میلت نیست؟</strong><small>بگو چه چیزی را تغییر بدهم تا یک نسخه متفاوت بسازم.</small></div><input id="replan-feedback" maxlength="100" placeholder="مثلاً زمان کمتر، تمرین بیشتر، شروع صبح..." /><button class="premium-cta" id="alternate-plan-btn">ساخت برنامه جدید ↻</button>`;
    heading.insertAdjacentElement("afterend", panel);
    $("#alternate-plan-btn")?.addEventListener("click", replanPlan);
    const oldBtn = $("#replan-btn"); if (oldBtn) oldBtn.textContent = "بازسازی سریع";
  };

  function renderLongTermPlanner() {
    if (premiumGate("longterm", "برنامه‌ریز ماهانه و سالانه", "هدف‌های بزرگ را به هدف‌های ماهانه، مرحله‌ها و کارهای قابل‌اندازه‌گیری تبدیل کن.")) return;
    activeView = "longterm"; setTitle("برنامه‌ریز ماهانه و سالانه");
    const goals = appState.longTermGoals.map(goal => `<article class="goal-card ${goal.done ? "done" : ""}"><div class="goal-card-top"><span>${goal.type === "yearly" ? "هدف سالانه" : "هدف ماهانه"}</span><small>${escapeHTML(goal.deadline || "بدون تاریخ")}</small></div><h3>${escapeHTML(goal.title)}</h3><p>${escapeHTML(goal.subject || "هدف عمومی")} · ${escapeHTML(goal.details || "بدون توضیح")}</p><div class="goal-progress"><i style="width:${goal.done ? 100 : Number(goal.progress || 0)}%"></i></div><div class="goal-card-foot"><span>${goal.done ? "تکمیل‌شده" : `${Number(goal.progress || 0)}٪ پیشرفت`}</span><div><button data-goal-progress="${escapeHTML(goal.id)}">+۲۰٪</button><button data-goal-done="${escapeHTML(goal.id)}">${goal.done ? "بازگشایی" : "تکمیل"}</button><button data-goal-remove="${escapeHTML(goal.id)}">حذف</button></div></div></article>`).join("");
    const yearly = appState.longTermGoals.filter(g => g.type === "yearly").length, monthly = appState.longTermGoals.filter(g => g.type === "monthly").length;
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">LONG-TERM ROADMAP</span><h2>از هدف‌های بزرگ تا قدم‌های روزانه.</h2><p>برای ماه جاری یا کل سال هدف ثبت کن و پیشرفتش را مرحله‌به‌مرحله دنبال کن.</p></div><span class="date-pill">پریمیوم پلاس</span></div><div class="premium-metric-grid"><div class="premium-metric"><small>هدف‌های ماهانه</small><strong>${monthly}</strong><span>قابل پیگیری</span></div><div class="premium-metric"><small>هدف‌های سالانه</small><strong>${yearly}</strong><span>نقشه راه بلندمدت</span></div></div><div class="longterm-layout"><section class="panel builder-panel"><div class="card-title"><strong>＋ تعریف هدف جدید</strong><small>ماهانه یا سالانه</small></div><form id="longterm-form" class="premium-form"><label>نوع برنامه<select id="goal-type"><option value="monthly">ماهانه</option><option value="yearly">سالانه</option></select></label><label>عنوان هدف<input id="goal-title" maxlength="90" placeholder="مثلاً تسلط بر فصل‌های هندسه" required></label><label>درس یا حوزه<input id="goal-subject" maxlength="60" placeholder="مثلاً ریاضی"></label><label>تاریخ هدف<input id="goal-deadline" type="date"></label><label>قدم‌ها یا توضیح<textarea id="goal-details" rows="3" maxlength="500" placeholder="برای رسیدن به هدف چه کارهایی باید انجام شود؟"></textarea></label><button class="premium-cta full-btn" type="submit">افزودن به نقشه راه</button></form></section><section class="goal-list-panel"><div class="card-title"><strong>نقشه راه من</strong><small>${goals ? appState.longTermGoals.length + " هدف" : "هنوز خالی"}</small></div>${goals || `<div class="empty-state"><div class="empty-icon">🗺️</div><h3>اولین هدف را ثبت کن</h3><p>هدف را واضح بنویس و بعد با هر قدم، درصد پیشرفت را بالا ببر.</p></div>`}</section></div>`;
    $("#longterm-form")?.addEventListener("submit", event => { event.preventDefault(); const title = $("#goal-title").value.trim(); if (!title) return; appState.longTermGoals.unshift({ id: `goal_${Date.now()}`, type: $("#goal-type").value, title, subject: $("#goal-subject").value.trim(), deadline: $("#goal-deadline").value, details: $("#goal-details").value.trim(), progress: 0, done: false }); saveState(); renderLongTermPlanner(); notify("هدف جدید به نقشه راه اضافه شد."); });
  }

  function sentenceList(text) { return String(text || "").split(/(?<=[.!؟?؛])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 18); }
  function renderNoteQuestionMaker() {
    if (premiumGate("notequestions", "نمونه‌ساز سؤال از جزوه", "از متن جزوه سؤال‌های تمرینی بساز و آن‌ها را به بانک آزمون شخصی اضافه کن.")) return;
    activeView = "notequestions"; setTitle("نمونه‌ساز سؤال از جزوه");
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">NOTES TO QUESTIONS</span><h2>جزوه‌ات را به سؤال تبدیل کن.</h2><p>متن تایپی یا متن استخراج‌شده از جزوه را وارد کن؛ سؤال‌های پیشنهادی به بانک آزمونت اضافه می‌شوند.</p></div><span class="date-pill">ابزار پریمیوم</span></div><div class="notes-maker-layout"><section class="panel builder-panel"><form id="note-question-form" class="premium-form"><label>نام درس<input id="note-subject" maxlength="60" placeholder="مثلاً علوم" required></label><label>بارگذاری جزوه (TXT / MD / PDF / عکس / DOCX)<input id="note-file" type="file" accept=".txt,.md,.pdf,.png,.jpg,.jpeg,.webp,.docx"></label><small class="field-hint" id="note-file-status">برای فایل‌های PDF، Word و تصویر دست‌نویس، در این نسخه باید متن را کپی یا تایپ کنی؛ OCR فارسی به سرویس هوشمند آنلاین نیاز دارد.</small><div id="note-file-preview" class="note-file-preview"></div><label>متن جزوه<textarea id="note-text" rows="10" maxlength="12000" placeholder="متن جزوه را اینجا وارد یا از فایل متنی بارگذاری کن..." required></textarea></label><label>تعداد سؤال<select id="note-count"><option value="3">۳ سؤال</option><option value="5" selected>۵ سؤال</option><option value="10">۱۰ سؤال</option></select></label><button class="premium-cta full-btn" type="submit">ساخت نمونه سؤال ✨</button></form></section><section class="notes-result-panel"><div class="card-title"><strong>روش کار</strong><small>سؤال‌های قابل بازبینی</small></div><div class="insight-block"><b>۱. متن را وارد کن</b><p>می‌توانی متن تایپی یا متن استخراج‌شده از تصویر/جزوه را وارد کنی.</p></div><div class="insight-block"><b>۲. سؤال‌ها ساخته می‌شوند</b><p>نسخه فعلی از جمله‌ها و واژه‌های متن سؤال تمرینی می‌سازد؛ سؤال‌ها را قبل از استفاده بررسی کن.</p></div><div class="insight-block"><b>۳. به بانک آزمون اضافه کن</b><p>سؤال‌های ساخته‌شده در آزمون‌ساز شخصی ذخیره می‌شوند.</p></div><button class="secondary-btn" data-view="quiz">رفتن به بانک آزمون ←</button></section></div>`;
    $("#note-file")?.addEventListener("change", async event => { const file = event.target.files?.[0]; if (!file) return; appState.noteAttachment = file.name; saveState(); const status = $("#note-file-status"); status.textContent = `فایل «${file.name}» انتخاب شد.`; const preview = $("#note-file-preview"); if (preview) preview.innerHTML = file.type.startsWith("image/") ? `<img src="${URL.createObjectURL(file)}" alt="پیش‌نمایش جزوه دست‌نویس">` : ""; if (/\.(txt|md)$/i.test(file.name)) { try { $("#note-text").value = await file.text(); status.textContent += " متن فایل در کادر وارد شد."; } catch { status.textContent += " لطفاً متن را دستی کپی کن."; } } else { status.textContent += " برای خواندن محتوای PDF یا تصویر، متن را در کادر پایین کپی کن؛ OCR در این نسخه فعال نیست."; } });
    $("#note-question-form")?.addEventListener("submit", event => {
      event.preventDefault();
      const subject = $("#note-subject").value.trim(), text = $("#note-text").value.trim(), count = Number($("#note-count").value) || 5;
      if (!subject || text.length < 35) { notify("نام درس و دست‌کم چند جمله از جزوه را وارد کن."); return; }
      const sentences = sentenceList(text);
      const words = [...new Set((text.match(/[\p{L}\p{N}]{4,}/gu) || []).filter(w => !["برای","باشد","هستند","استفاده","میکند","می‌شود","اینکه"].includes(w)))];
      if (!sentences.length || words.length < 3) { notify("متن کمی کوتاه است؛ چند جمله کامل‌تر وارد کن."); return; }
      const made = [];
      for (let i = 0; i < Math.min(count, sentences.length); i++) {
        const sentence = sentences[(i * 2) % sentences.length];
        const candidates = (sentence.match(/[\p{L}\p{N}]{4,}/gu) || []).filter(w => !["برای","باشد","هستند","استفاده","میکند","می‌شود"].includes(w));
        const answerWord = candidates.sort((a,b) => b.length - a.length)[i % Math.max(1, candidates.length)] || words[i % words.length];
        const distractors = words.filter(w => w !== answerWord && Math.abs(w.length - answerWord.length) <= 4).sort(() => Math.random() - .5).slice(0, 3);
        while (distractors.length < 3) distractors.push(["مفهوم دیگر", "گزینه نامرتبط", "واژه جایگزین"][distractors.length]);
        const options = [answerWord, ...distractors].sort(() => Math.random() - .5);
        const masked = sentence.replace(answerWord, "……");
        made.push({ id: `notequiz_${Date.now()}_${i}`, subject, prompt: `جای خالی را بر اساس جزوه کامل کن: ${masked}`, options, correct: options.indexOf(answerWord), source: "notes" });
      }
      appState.quizQuestions = [...(appState.quizQuestions || []), ...made].slice(-200); saveState();
      $("#view-container").insertAdjacentHTML("beforeend", `<div class="notice-card premium-active-notice"><strong>${made.length} سؤال ساخته شد!</strong><p>سؤال‌ها به بانک آزمون شخصی اضافه شدند. قبل از آزمون، پاسخ درست و گزینه‌ها را بررسی کن.</p><button class="primary-btn" data-view="quiz">باز کردن بانک سؤال</button></div>`);
      notify(`${made.length} سؤال به بانک آزمون اضافه شد.`);
    });
  }

  function renderSummarizer() {
    if (premiumGate("summarizer", "خلاصه‌ساز جزوه", "نکته‌های مهم متن را به یک خلاصه کوتاه و قابل مرور تبدیل کن.")) return;
    activeView = "summarizer"; setTitle("خلاصه‌ساز جزوه");
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">SMART SUMMARY</span><h2>متن طولانی را به نکته‌های کلیدی تبدیل کن.</h2><p>خلاصه‌ساز این نسخه قاعده‌محور است و جمله‌های مهم را از متن انتخاب می‌کند.</p></div><span class="date-pill">پریمیوم پلاس</span></div><section class="panel builder-panel"><form id="summary-form" class="premium-form"><label>عنوان درس / مبحث<input id="summary-title" maxlength="80" placeholder="مثلاً فصل انرژی" /></label><label>متن درس<textarea id="summary-source" rows="12" maxlength="15000" placeholder="متن جزوه یا درسنامه را اینجا قرار بده..." required></textarea></label><button class="premium-cta" type="submit">ساخت خلاصه نکته‌ای ✨</button></form></section><section id="summary-output" class="summary-output" hidden></section>`;
    $("#summary-form")?.addEventListener("submit", event => { event.preventDefault(); const source = $("#summary-source").value.trim(); const sentences = sentenceList(source); if (sentences.length < 2) { notify("برای خلاصه‌سازی، متن طولانی‌تری وارد کن."); return; } const words = (source.match(/[\p{L}]{3,}/gu) || []).map(w => w.toLowerCase()); const freq = {}; words.forEach(w => freq[w] = (freq[w] || 0) + 1); const ranked = sentences.map((sentence,index) => ({ sentence,index,score:(sentence.match(/[\p{L}]{3,}/gu)||[]).reduce((sum,w)=>sum+(freq[w.toLowerCase()]||0),0) / Math.max(1,sentence.length) })).sort((a,b)=>b.score-a.score).slice(0,Math.min(5,Math.max(2,Math.ceil(sentences.length*.3)))).sort((a,b)=>a.index-b.index); const output = ranked.map((x,i)=>`<li>${escapeHTML(x.sentence)}</li>`).join(""); const title = $("#summary-title").value.trim() || "خلاصه نکته‌ای"; $("#summary-output").hidden = false; $("#summary-output").innerHTML = `<div class="panel summary-result"><div class="card-title"><strong>${escapeHTML(title)}</strong><small>${ranked.length} نکته منتخب</small></div><ol>${output}</ol><button class="secondary-btn" id="copy-summary">کپی خلاصه</button></div>`; $("#copy-summary")?.addEventListener("click", () => { const text = ranked.map(x=>"• "+x.sentence).join("\n"); navigator.clipboard?.writeText(text).then(()=>notify("خلاصه کپی شد."),()=>notify("کپی خودکار در این مرورگر در دسترس نیست.")); }); });
  }

  function renderMistakeBook() {
    if (premiumGate("mistakes", "دفترچه اشتباهات", "اشتباه‌ها را ثبت کن، علتشان را بشناس و راه‌حل درست را مرور کن.")) return;
    activeView = "mistakes"; setTitle("دفترچه اشتباهات");
    const rows = appState.mistakes.map(m => `<article class="mistake-card ${m.done ? "resolved" : ""}"><div class="mistake-card-head"><strong>${escapeHTML(m.subject)}</strong><small>${escapeHTML(m.date)}</small></div><p><b>اشتباه:</b> ${escapeHTML(m.error)}</p><p><b>علت:</b> ${escapeHTML(m.reason || "ثبت نشده")}</p><p><b>راه‌حل:</b> ${escapeHTML(m.fix)}</p><div class="mistake-actions"><button data-mistake-done="${escapeHTML(m.id)}">${m.done ? "بازگشایی" : "حل شد ✓"}</button><button data-mistake-remove="${escapeHTML(m.id)}">حذف</button></div></article>`).join("");
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">LEARN FROM ERRORS</span><h2>هر اشتباه، یک سرنخ برای پیشرفت.</h2><p>اشتباهات آزمون و تمرین را همراه با علت و راه‌حل ثبت کن.</p></div><span class="date-pill">${appState.mistakes.length} مورد</span></div><div class="longterm-layout"><section class="panel builder-panel"><form id="mistake-form" class="premium-form"><label>درس<input id="mistake-subject" maxlength="60" required placeholder="مثلاً ریاضی"></label><label>اشتباه چه بود؟<textarea id="mistake-error" rows="3" required maxlength="500"></textarea></label><label>علت اشتباه<input id="mistake-reason" maxlength="180" placeholder="مثلاً عجله یا فراموشی فرمول"></label><label>راه‌حل یا نکته درست<textarea id="mistake-fix" rows="3" required maxlength="500"></textarea></label><button class="premium-cta full-btn" type="submit">ثبت در دفترچه</button></form></section><section class="goal-list-panel"><div class="card-title"><strong>دفترچه من</strong><small>${appState.mistakes.length} اشتباه ثبت‌شده</small></div>${rows || `<div class="empty-state"><div class="empty-icon">🧩</div><h3>هنوز موردی ثبت نشده</h3><p>اولین نکته‌ای را که می‌خواهی دوباره مرور کنی، ثبت کن.</p></div>`}</section></div>`;
    $("#mistake-form")?.addEventListener("submit", event => { event.preventDefault(); appState.mistakes.unshift({ id:`mistake_${Date.now()}`, subject:$("#mistake-subject").value.trim(), error:$("#mistake-error").value.trim(), reason:$("#mistake-reason").value.trim(), fix:$("#mistake-fix").value.trim(), date:jalaliLabel(todayDate()), done:false }); saveState(); renderMistakeBook(); notify("اشتباه برای مرور بعدی ثبت شد."); });
  }

  let simulatorInterval = null;
  const originalRenderActiveQuiz = renderActiveQuiz;
  renderActiveQuiz = function() {
    originalRenderActiveQuiz();
    if (!appState.activeQuiz?.endsAt) return;
    const host = $("#view-container .view-heading");
    if (host && !$("#simulator-clock")) host.insertAdjacentHTML("beforeend", `<span class="simulator-clock" id="simulator-clock">⏱️ در حال محاسبه...</span>`);
    if (simulatorInterval) clearInterval(simulatorInterval);
    const tick = () => { const remaining = Math.max(0, Math.ceil((new Date(appState.activeQuiz.endsAt).getTime() - Date.now()) / 1000)); const el = $("#simulator-clock"); if (el) el.textContent = `⏱️ ${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`; if (activeView !== "quiz") { clearInterval(simulatorInterval); simulatorInterval = null; return; } if (remaining <= 0) { clearInterval(simulatorInterval); simulatorInterval = null; submitPersonalQuiz({ preventDefault(){} }); notify("زمان آزمون تمام شد؛ پاسخ‌های ثبت‌شده بررسی شدند."); } };
    tick(); simulatorInterval = setInterval(tick, 1000);
    $("#cancel-quiz-btn")?.addEventListener("click", () => { if (simulatorInterval) { clearInterval(simulatorInterval); simulatorInterval = null; } });
  };
  const originalSubmitPersonalQuiz = submitPersonalQuiz;
  submitPersonalQuiz = function(event) { if (simulatorInterval) { clearInterval(simulatorInterval); simulatorInterval = null; } originalSubmitPersonalQuiz(event); };

  function renderSimulator() {
    if (premiumGate("simulator", "آزمون شبیه‌ساز زمان‌دار", "از بانک سؤال خودت آزمون بگیر و در زمان محدود به آن پاسخ بده.")) return;
    activeView = "simulator"; setTitle("آزمون شبیه‌ساز زمان‌دار");
    const count = appState.quizQuestions.length;
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">TIMED EXAM MODE</span><h2>شرایط آزمون را شبیه‌سازی کن.</h2><p>از سؤال‌هایی که در آزمون‌ساز ذخیره کرده‌ای، یک آزمون زمان‌دار بساز.</p></div><span class="date-pill">${count} سؤال در بانک</span></div><section class="panel simulator-panel"><div class="simulator-art">⏱️</div><h3>آماده‌ای رکورد خودت را بسنجی؟</h3><p>پاسخ‌ها در پایان بررسی می‌شوند. اگر زمان تمام شود، آزمون به‌صورت خودکار ثبت می‌شود.</p><form id="simulator-form" class="simulator-form"><label>تعداد سؤال<select id="sim-count"><option value="5">۵ سؤال</option><option value="10" selected>۱۰ سؤال</option><option value="20">۲۰ سؤال</option></select></label><label>زمان آزمون<select id="sim-duration"><option value="5">۵ دقیقه</option><option value="10" selected>۱۰ دقیقه</option><option value="15">۱۵ دقیقه</option><option value="30">۳۰ دقیقه</option></select></label><button class="premium-cta" type="submit" ${count ? "" : "disabled"}>شروع آزمون زمان‌دار</button></form>${count ? `<small>${count} سؤال در بانک موجود است.</small>` : `<div class="notice-card warning"><strong>بانک سؤال خالی است</strong><p>ابتدا در آزمون‌ساز شخصی سؤال اضافه کن.</p><button class="secondary-btn" data-view="quiz">رفتن به آزمون‌ساز</button></div>`}</section>`;
    $("#simulator-form")?.addEventListener("submit", event => { event.preventDefault(); const n = Math.min(Number($("#sim-count").value) || 10, appState.quizQuestions.length); const duration = Number($("#sim-duration").value) || 10; const selected = [...appState.quizQuestions].sort(() => Math.random()-.5).slice(0,n); appState.activeQuiz = { questionIds:selected.map(q=>q.id), startedAt:new Date().toISOString(), durationMinutes:duration, endsAt:new Date(Date.now()+duration*60000).toISOString() }; saveState(); renderActiveQuiz(); });
  }

  function renderResources() {
    if (premiumGate("resources", "کتابخانه منابع", "لینک‌ها، فایل‌ها و یادداشت‌های آموزشی را یک‌جا مرتب کن.")) return;
    activeView = "resources"; setTitle("کتابخانه منابع");
    const cards = appState.resources.map(r => `<article class="resource-card"><div><span>${escapeHTML(r.subject)}</span><h3>${escapeHTML(r.title)}</h3><p>${escapeHTML(r.note || "بدون توضیح")}</p></div><div class="resource-actions"><a href="${escapeHTML(r.url)}" target="_blank" rel="noopener">باز کردن منبع ↗</a><button data-resource-remove="${escapeHTML(r.id)}">حذف</button></div></article>`).join("");
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">MY STUDY LIBRARY</span><h2>همه منابع درسی، مرتب و دم‌دست.</h2><p>لینک و توضیح منابع آموزشی را بر اساس درس ذخیره کن.</p></div><span class="date-pill">${appState.resources.length} منبع</span></div><div class="longterm-layout"><section class="panel builder-panel"><form id="resource-form" class="premium-form"><label>نام منبع<input id="resource-title" maxlength="90" required placeholder="مثلاً ویدئوی فصل اول"></label><label>درس<input id="resource-subject" maxlength="60" placeholder="ریاضی"></label><label>لینک منبع<input id="resource-url" type="url" required placeholder="https://..."></label><label>توضیح<textarea id="resource-note" rows="3" maxlength="350"></textarea></label><button class="premium-cta full-btn" type="submit">ذخیره منبع</button></form></section><section class="goal-list-panel"><div class="card-title"><strong>کتابخانه من</strong><small>${appState.resources.length} مورد</small></div>${cards || `<div class="empty-state"><div class="empty-icon">🗂️</div><h3>کتابخانه هنوز خالی است</h3><p>اولین منبع آموزشی را ذخیره کن.</p></div>`}</section></div>`;
    $("#resource-form")?.addEventListener("submit", event => { event.preventDefault(); const url = $("#resource-url").value.trim(); if (!/^https?:\/\//i.test(url)) { notify("لینک باید با http یا https شروع شود."); return; } appState.resources.unshift({ id:`resource_${Date.now()}`, title:$("#resource-title").value.trim(), subject:$("#resource-subject").value.trim() || "عمومی", url, note:$("#resource-note").value.trim() }); saveState(); renderResources(); notify("منبع ذخیره شد."); });
  }

  function renderConceptMap() {
    if (premiumGate("conceptmap", "نقشه مفهومی درس", "موضوع اصلی و زیرموضوع‌ها را وارد کن تا یک نقشه مفهومی قابل مرور بسازی.")) return;
    activeView = "conceptmap"; setTitle("نقشه مفهومی درس");
    const maps = appState.conceptMaps.map(m => `<article class="concept-map-card"><h3>${escapeHTML(m.topic)}</h3><div class="concept-nodes">${m.nodes.map(n=>`<span>${escapeHTML(n)}</span>`).join("")}</div><button data-map-remove="${escapeHTML(m.id)}">حذف نقشه</button></article>`).join("");
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">VISUAL THINKING</span><h2>موضوع‌ها را به یک نقشه تبدیل کن.</h2><p>عنوان مرکزی و چند مفهوم مرتبط را بنویس؛ هر مفهوم به شکل یک گره نمایش داده می‌شود.</p></div><span class="date-pill">نقشه‌ساز</span></div><section class="panel builder-panel"><form id="concept-form" class="premium-form"><label>موضوع اصلی<input id="concept-topic" maxlength="80" required placeholder="مثلاً دستگاه گردش خون"></label><label>مفهوم‌های مرتبط<textarea id="concept-nodes" rows="3" required placeholder="هر مفهوم را با ویرگول جدا کن؛ مثلاً قلب، رگ‌ها، خون، سرخرگ"></textarea></label><button class="premium-cta" type="submit">ساخت نقشه مفهومی</button></form></section><div class="concept-map-grid">${maps || `<div class="empty-state">هنوز نقشه‌ای نساخته‌ای.</div>`}</div>`;
    $("#concept-form")?.addEventListener("submit", event => { event.preventDefault(); const topic = $("#concept-topic").value.trim(), nodes = $("#concept-nodes").value.split(/[،,\n]+/).map(s=>s.trim()).filter(Boolean).slice(0,20); if (!topic || !nodes.length) return; appState.conceptMaps.unshift({ id:`map_${Date.now()}`, topic, nodes }); saveState(); renderConceptMap(); notify("نقشه مفهومی ساخته شد."); });
  }

  function renderChallenge() {
    if (premiumGate("challenge", "چالش مطالعه و نشان‌ها", "یک چالش ۷، ۱۴ یا ۳۰ روزه انتخاب کن و پیشرفت روزانه‌ات را ثبت کن.")) return;
    activeView = "challenge"; setTitle("چالش مطالعه و نشان‌ها");
    const c = appState.challenge, today = dateISO(todayDate()), done = Boolean(appState.challengeLog[today]);
    const completed = Object.keys(appState.challengeLog).filter(d => appState.challengeLog[d]).length;
    const pct = Math.min(100, Math.round(completed * 100 / Math.max(1, Number(c.days) || 7)));
    const badge = completed >= 30 ? "🏆 نشان قهرمان ۳۰ روزه" : completed >= 14 ? "🥇 نشان پیگیر ۱۴ روزه" : completed >= 7 ? "🥈 نشان منظم ۷ روزه" : completed >= 1 ? "🌱 نشان شروع قدرتمند" : "هنوز نشانی نگرفته‌ای؛ اولین روز را ثبت کن.";
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">STUDY QUEST</span><h2>مطالعه را به یک بازی پیشرفت تبدیل کن.</h2><p>هدف روزانه‌ات را تعیین کن و هر روز که به آن رسیدی، یک نشان به دست بیاور.</p></div><span class="date-pill">${completed} روز ثبت‌شده</span></div><section class="panel challenge-panel"><div class="challenge-trophy">🏆</div><h3>چالش شخصی من</h3><form id="challenge-form" class="simulator-form"><label>مدت چالش<select id="challenge-days"><option value="7" ${Number(c.days)===7?"selected":""}>۷ روز</option><option value="14" ${Number(c.days)===14?"selected":""}>۱۴ روز</option><option value="30" ${Number(c.days)===30?"selected":""}>۳۰ روز</option></select></label><label>هدف روزانه (دقیقه)<select id="challenge-target"><option value="20" ${Number(c.target)===20?"selected":""}>۲۰ دقیقه</option><option value="30" ${Number(c.target)===30?"selected":""}>۳۰ دقیقه</option><option value="45" ${Number(c.target)===45?"selected":""}>۴۵ دقیقه</option><option value="60" ${Number(c.target)===60?"selected":""}>۶۰ دقیقه</option></select></label><button class="secondary-btn" type="submit">ذخیره هدف</button></form><div class="challenge-badge">${badge}</div><div class="challenge-progress"><div><strong>${pct}٪</strong><small>پیشرفت چالش</small></div><i><b style="width:${pct}%"></b></i></div><p>هدف امروز: ${c.target} دقیقه مطالعه ${done ? "· ثبت شده ✓" : ""}</p><button class="premium-cta" id="challenge-checkin" ${done?"disabled":""}>${done ? "امروز ثبت شده ✓" : "امروز به هدفم رسیدم!"}</button></section>`;
    $("#challenge-form")?.addEventListener("submit", event => { event.preventDefault(); const nextDays=Number($("#challenge-days").value), nextTarget=Number($("#challenge-target").value); if(nextDays!==Number(appState.challenge.days)||nextTarget!==Number(appState.challenge.target)){appState.challengeLog={};} appState.challenge = { ...appState.challenge, days:nextDays, target:nextTarget, startedAt:today }; saveState(); renderChallenge(); notify("هدف چالش ذخیره شد."); });
    $("#challenge-checkin")?.addEventListener("click", () => { appState.challengeLog[today] = true; saveState(); renderChallenge(); notify("آفرین! یک قدم دیگر به نشان چالش نزدیک شدی."); });
  }

  function renderReflection() {
    if (premiumGate("reflection", "دفتر بازتاب هفتگی", "دستاوردها و چالش‌های هفته را ثبت کن تا قدم بعدی روشن‌تر شود.")) return;
    activeView = "reflection"; setTitle("دفتر بازتاب هفتگی");
    const rows = appState.reflections.slice(0,8).map(r => `<article class="reflection-card"><small>${escapeHTML(r.date)}</small><h3>این هفته چه چیزی خوب پیش رفت؟</h3><p>${escapeHTML(r.win)}</p><h3>چه چیزی سخت بود؟</h3><p>${escapeHTML(r.hard)}</p><h3>قدم بعدی من</h3><p>${escapeHTML(r.next)}</p></article>`).join("");
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">WEEKLY REFLECTION</span><h2>هفته‌ات را مرور کن؛ نه برای قضاوت، برای بهترشدن.</h2><p>چند خط درباره تجربه‌ات بنویس تا هدف هفته بعد را واضح‌تر ببینی.</p></div><span class="date-pill">دفتر شخصی</span></div><div class="longterm-layout"><section class="panel builder-panel"><form id="reflection-form" class="premium-form"><label>این هفته چه چیزی خوب پیش رفت؟<textarea id="reflection-win" rows="3" required maxlength="500"></textarea></label><label>چه چیزی سخت یا زمان‌بر بود؟<textarea id="reflection-hard" rows="3" maxlength="500"></textarea></label><label>قدم بعدی من چیست؟<textarea id="reflection-next" rows="3" required maxlength="500"></textarea></label><button class="premium-cta full-btn" type="submit">ثبت بازتاب هفته</button></form></section><section class="goal-list-panel"><div class="card-title"><strong>یادداشت‌های قبلی</strong><small>${appState.reflections.length} مورد</small></div>${rows || `<div class="empty-state">هنوز یادداشتی ثبت نشده است.</div>`}</section></div>`;
    $("#reflection-form")?.addEventListener("submit", event => { event.preventDefault(); appState.reflections.unshift({ id:`reflection_${Date.now()}`, date:jalaliLabel(todayDate()), win:$("#reflection-win").value.trim(), hard:$("#reflection-hard").value.trim(), next:$("#reflection-next").value.trim() }); appState.reflections = appState.reflections.slice(0,40); saveState(); renderReflection(); notify("بازتاب هفته ذخیره شد."); });
  }

  function renderSmartCoach() {
    if (premiumGate("smartcoach", "مربی هوشمند مطالعه", "بر اساس نمره‌ها، برنامه و تمرکز ثبت‌شده پیشنهادهای قابل اجرا دریافت کن.")) return;
    activeView = "smartcoach"; setTitle("مربی هوشمند مطالعه");
    const stats = weeklyStats(), scores = Object.entries(appState.scores || {}).map(([subject,score])=>({subject,score:Number(score)})).filter(x=>Number.isFinite(x.score)).sort((a,b)=>a.score-b.score);
    const weak = scores[0], strong = scores[scores.length-1];
    const tips = [];
    if (weak) tips.push(["اولویت این هفته", `برای ${weak.subject} زمان بیشتری کنار بگذار؛ آخرین نمره ثبت‌شده ${weak.score} از ۲۰ است.`]);
    if (strong) tips.push(["نقطه قوت", `${strong.subject} با نمره ${strong.score} از ۲۰ یکی از نقاط قوت ثبت‌شده توست؛ مرور سبک آن را حفظ کن.`]);
    if (stats.total && stats.percent < 60) tips.push(["تعادل برنامه", `فعلاً ${stats.percent}٪ از وظایف هفت روز اخیر انجام شده؛ تعداد کارهای روزانه را کمی سبک‌تر و واقع‌بینانه‌تر کن.`]);
    else if (stats.total) tips.push(["ریتم مطالعه", `در هفت روز اخیر ${stats.percent}٪ وظایف را انجام داده‌ای؛ همین ریتم قابل‌حفظ را ادامه بده.`]);
    if (!stats.total) tips.push(["شروع ساده", "یک جلسه ۲۵ دقیقه‌ای برای مهم‌ترین درس امروز انتخاب کن و پس از پایان، آن را ثبت کن."]);
    tips.push(["مرور فعال", "بعد از هر مبحث، کتاب را ببند و سه نکته اصلی را از حافظه توضیح بده."]);
    tips.push(["قدم بعدی", "اگر برنامه فعلی مناسب نیست، از دکمه ساخت برنامه جایگزین استفاده کن و دلیل تغییر را بنویس."]);
    $("#view-container").innerHTML = `<div class="view-heading"><div><span class="section-kicker">STUDY COACH</span><h2>پیشنهادهایی بر اساس داده‌های خودت.</h2><p>این مربی در نسخه فعلی قاعده‌محور است و فقط اطلاعاتی را تحلیل می‌کند که در سایت ثبت کرده‌ای.</p></div><span class="date-pill">${tips.length} پیشنهاد</span></div><div class="coach-grid">${tips.map((tip,i)=>`<article class="coach-card"><span>${["🎯","🌟","⚖️","🧠","🚀"][i%5]}</span><strong>${escapeHTML(tip[0])}</strong><p>${escapeHTML(tip[1])}</p></article>`).join("")}</div><div class="coach-actions"><button class="primary-btn" data-view="week">دیدن برنامه هفتگی</button><button class="secondary-btn" data-view="report">گزارش عملکرد</button></div>`;
  }

  function routePlusView(view) {
    if (view === "dashboard") renderDashboard();
    else if (view === "themes") renderThemes();
    else if (view === "weeklybuilder") renderWeeklyBuilder();
    else if (view === "longterm") renderLongTermPlanner();
    else if (view === "notequestions") renderNoteQuestionMaker();
    else if (view === "summarizer") renderSummarizer();
    else if (view === "mistakes") renderMistakeBook();
    else if (view === "simulator") renderSimulator();
    else if (view === "resources") renderResources();
    else if (view === "conceptmap") renderConceptMap();
    else if (view === "challenge") renderChallenge();
    else if (view === "reflection") renderReflection();
    else if (view === "smartcoach") renderSmartCoach();
    else return false;
    return true;
  }

  const originalNavigate = navigate;
  navigate = function(view) { if (routePlusView(view)) return; originalNavigate(view); };

  // Add all fifteen Premium Plus tools to the membership page.
  const originalRenderMembership = renderMembership;
  renderMembership = function(options = {}) {
    originalRenderMembership(options);
    if (!currentUser) return;
    setTitle("اشتراک پریمیوم پلاس EDUPILOT");
    const heroTitle = $("#view-container .membership-hero h2"); if (heroTitle) heroTitle.innerHTML = "با EDUPILOT،<br><em>PREMIUM PLUS</em> را تجربه کن.";
    const heroLabel = $("#view-container .membership-hero-art strong"); if (heroLabel) heroLabel.textContent = "PREMIUM+";
    const oldGrid = $("#view-container .premium-benefit-grid");
    if (oldGrid) oldGrid.outerHTML = `<div class="premium-benefit-grid premium-benefit-grid-15">${PREMIUM_FEATURES.map(([name, target, detail, icon], i) => `<button class="premium-benefit-card premium-feature-${i+1}" data-view="${target}"><span class="benefit-icon">${icon}</span><strong>${escapeHTML(name)}</strong><small>${escapeHTML(detail)}</small><em>ویژه اعضای پریمیوم پلاس ←</em></button>`).join("")}</div>`;

  };

  // Quick navigation search in the redesigned top bar.
  const searchRoutes = [
    ["داشبورد", "dashboard"], ["خانه", "dashboard"], ["دستیار", "chat"], ["گفتگو", "chat"], ["گفت و گو", "chat"],
    ["امروز", "today"], ["برنامه هفتگی من", "weeklybuilder"], ["هفتگی", "week"], ["امتحان", "exams"], ["تمرکز", "focus"],
    ["عادت", "habits"], ["گزارش", "report"], ["تم", "themes"], ["اشتراک", "membership"], ["پریمیوم", "membership"],
    ["تحلیل", "analytics"], ["فلش کارت", "flashcards"], ["فلش‌کارت", "flashcards"], ["آزمون ساز", "quiz"], ["آزمون‌ساز", "quiz"],
    ["جزوه", "notequestions"], ["خلاصه", "summarizer"], ["اشتباه", "mistakes"], ["ماهانه", "longterm"], ["سالانه", "longterm"]
  ];
  $("#site-search-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const query = $("#site-search-input")?.value.trim().toLowerCase();
    if (!query) return;
    const match = searchRoutes.find(([label]) => query.includes(label.toLowerCase()) || label.toLowerCase().includes(query));
    if (match) navigate(match[1]); else notify("بخشی با این عنوان پیدا نشد؛ نام کوتاه‌تری را امتحان کن.");
  });

  // Route theme selection and feature actions.
  document.addEventListener("click", event => {
    const fontBtn = event.target.closest("[data-font-choice]");
    if (fontBtn) {
      const chosen = applyFontChoice(fontBtn.dataset.fontChoice);
      renderThemes();
      const chosenLabel = chosen === "current" ? "فونت فعلی EDUPILOT" : chosen === "doran" ? "Doran" : (FONT_OPTIONS.find(item => item.id === chosen)?.name || "فونت جدید");
      notify(`فونت ${chosenLabel} فعال شد.`);
      return;
    }
    const themeBtn = event.target.closest("[data-theme-pick]");
    if (themeBtn) { applyTheme(themeBtn.dataset.themePick); if (activeView === "dashboard") renderDashboard(); else renderThemes(); notify("تم جدید اعمال شد."); return; }
    const wbRemove = event.target.closest("[data-wb-remove]");
    if (wbRemove) { appState.weekBuilderBlocks = appState.weekBuilderBlocks.filter(b=>b.id!==wbRemove.dataset.wbRemove); saveState(); renderWeeklyBuilder(); return; }
    const goalProgress = event.target.closest("[data-goal-progress]");
    if (goalProgress) { const g=appState.longTermGoals.find(x=>x.id===goalProgress.dataset.goalProgress); if(g){g.progress=Math.min(100,Number(g.progress||0)+20);if(g.progress>=100)g.done=true;saveState();renderLongTermPlanner();} return; }
    const goalDone = event.target.closest("[data-goal-done]");
    if (goalDone) { const g=appState.longTermGoals.find(x=>x.id===goalDone.dataset.goalDone); if(g){g.done=!g.done;g.progress=g.done?100:Math.min(80,Number(g.progress||0));saveState();renderLongTermPlanner();} return; }
    const goalRemove = event.target.closest("[data-goal-remove]");
    if (goalRemove) { appState.longTermGoals=appState.longTermGoals.filter(g=>g.id!==goalRemove.dataset.goalRemove);saveState();renderLongTermPlanner();return; }
    const mistakeDone = event.target.closest("[data-mistake-done]");
    if (mistakeDone) { const m=appState.mistakes.find(x=>x.id===mistakeDone.dataset.mistakeDone);if(m){m.done=!m.done;saveState();renderMistakeBook();}return; }
    const mistakeRemove = event.target.closest("[data-mistake-remove]");
    if (mistakeRemove) { appState.mistakes=appState.mistakes.filter(m=>m.id!==mistakeRemove.dataset.mistakeRemove);saveState();renderMistakeBook();return; }
    const resourceRemove = event.target.closest("[data-resource-remove]");
    if (resourceRemove) { appState.resources=appState.resources.filter(r=>r.id!==resourceRemove.dataset.resourceRemove);saveState();renderResources();return; }
    const mapRemove = event.target.closest("[data-map-remove]");
    if (mapRemove) { appState.conceptMaps=appState.conceptMaps.filter(m=>m.id!==mapRemove.dataset.mapRemove);saveState();renderConceptMap();return; }
  });

  // Voice controls and the corrected plus action: delete the assistant plan and restart the questionnaire.
  let activeVoiceRecognition = null;
  function stopVoiceRecognition() {
    if (activeVoiceRecognition) {
      try { activeVoiceRecognition.stop(); } catch (_) {}
      activeVoiceRecognition = null;
    }
  }
  function startVoiceAnswer() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      notify("تشخیص گفتار در این مرورگر فعال نیست؛ از Chrome یا Edge به‌روز استفاده کن یا پاسخ را تایپ کن.");
      return;
    }
    const input = $("#answer-input");
    if (!input) {
      notify("برای پاسخ صوتی، پرسش‌نامه را شروع کن تا کادر پاسخ نمایش داده شود.");
      return;
    }
    if (activeVoiceRecognition) { stopVoiceRecognition(); notify("ضبط صدا متوقف شد."); return; }
    const recognition = new Recognition();
    activeVoiceRecognition = recognition;
    recognition.lang = "fa-IR";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      const button = $("#chat-voice-input-btn");
      if (button) { button.classList.add("is-listening"); button.innerHTML = "<span>■</span><b>توقف ضبط</b>"; }
      notify("در حال شنیدن پاسخ تو... صحبت کن.");
    };
    recognition.onresult = event => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      const currentInput = $("#answer-input");
      if (transcript && currentInput) {
        currentInput.value = [currentInput.value.trim(), transcript].filter(Boolean).join(" ");
        currentInput.focus();
        notify("پاسخ صوتی به متن تبدیل شد؛ قبل از ارسال می‌توانی ویرایشش کنی.");
      }
    };
    recognition.onerror = event => {
      const messages = { "not-allowed": "اجازه استفاده از میکروفون داده نشد.", "no-speech": "صدایی دریافت نشد؛ دوباره امتحان کن.", "network": "تشخیص گفتار به اتصال اینترنت نیاز دارد." };
      notify(messages[event.error] || "تشخیص گفتار با مشکل روبه‌رو شد.");
    };
    recognition.onend = () => {
      activeVoiceRecognition = null;
      const button = $("#chat-voice-input-btn");
      if (button) { button.classList.remove("is-listening"); button.innerHTML = "<span>🎙️</span><b>پاسخ صوتی</b>"; }
    };
    try { recognition.start(); }
    catch (_) { activeVoiceRecognition = null; notify("میکروفون آماده شروع نیست؛ چند لحظه بعد دوباره امتحان کن."); }
  }
  function speakCurrentAssistantText() {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      notify("خواندن متن با صدا در این مرورگر پشتیبانی نمی‌شود."); return;
    }
    const q = !appState.done ? QUESTIONS[appState.currentIndex] : null;
    const textToRead = q ? q.text : "پروفایل تحصیلی آماده است. می‌توانی برنامه هفتگی، برنامه امتحانات و ابزارهای مطالعه را باز کنی.";
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "fa-IR";
    utterance.rate = 0.92;
    utterance.pitch = 1.03;
    window.speechSynthesis.speak(utterance);
  }
  const baseRenderChatWithPlanAction = renderChat;
  renderChat = function() {
    baseRenderChatWithPlanAction();
    const header = $("#view-container .chat-panel .panel-head");
    if (!header) return;
    const oldActions = $(".chat-header-actions", header);
    if (oldActions) oldActions.remove();
    const live = $(".live-label", header);
    const actions = document.createElement("div");
    actions.className = "chat-header-actions";
    actions.innerHTML = `
      <button type="button" class="chat-voice-btn" id="chat-read-aloud-btn" title="خواندن سؤال با صدای فارسی"><span>🔊</span><b>شنیدن سؤال</b></button>
      <button type="button" class="chat-voice-btn" id="chat-voice-input-btn" title="گفتن پاسخ با میکروفون" ${appState.done ? "disabled" : ""}><span>🎙️</span><b>پاسخ صوتی</b></button>
      <button type="button" class="chat-new-plan-btn" id="chat-new-plan-btn" title="حذف برنامه فعلی و شروع دوباره پرسش‌ها" aria-label="حذف برنامه فعلی و شروع دوباره پرسش‌ها">
        <span class="chat-new-plan-plus" aria-hidden="true">＋</span><span class="chat-new-plan-label">شروع دوباره</span>
      </button>
      <div class="live-label"><span class="status-pulse"></span> آماده</div>`;
    if (live) live.replaceWith(actions); else header.appendChild(actions);

    $("#chat-read-aloud-btn", header)?.addEventListener("click", speakCurrentAssistantText);
    $("#chat-voice-input-btn", header)?.addEventListener("click", startVoiceAnswer);
    $("#chat-new-plan-btn", header)?.addEventListener("click", () => {
      const accepted = window.confirm("برنامه هفتگی ساخته‌شده توسط دستیار و همه پاسخ‌های پرسش‌نامه پاک می‌شوند. سپس پرسش‌ها از سؤال اول شروع می‌شوند. می‌خواهی ادامه بدهی؟");
      if (!accepted) return;
      stopVoiceRecognition();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      appState.tasks = [];
      appState.answers = {};
      appState.currentIndex = 0;
      appState.done = false;
      appState.planVariant = 0;
      saveState();
      renderChat();
      notify("برنامه قبلی حذف شد؛ از سؤال اول شروع کنیم!");
    });
  };

  // Keep theme and the latest plan selection on every page refresh.
  applyTheme(appState.theme);
  if (appState.subscription?.plan === "lifetime" && appState.subscription.status === "active") appState.selectedPlan = "lifetime";
  saveState();
  renderDashboard();


  document.body.dataset.font = "sahel";
})();
