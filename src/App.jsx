import React, { useState, useRef, useEffect, useCallback } from "react";
import Hls from "hls.js";
import "./App.css";

// شعارات صغيرة للحرمين
const KaabaIcon = () => (
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    <path d="M6 11 L16 7 L26 11 L26 25 L16 29 L6 25 Z" fill="#111" stroke="#d4af37" strokeWidth="0.8" />
    <path d="M6 11 L16 15 L26 11" fill="none" stroke="#333" strokeWidth="0.8" />
    <path d="M16 15 L16 29" stroke="#2a2a2a" strokeWidth="0.8" />
    <path d="M6 14.5 L16 18.5 L26 14.5" fill="none" stroke="#d4af37" strokeWidth="1.6" />
    <rect x="9.5" y="20" width="3" height="5" rx="0.5" fill="#d4af37" transform="skewY(22) translate(0,-3.8)" />
  </svg>
);

const MadinahIcon = () => (
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    {/* المئذنة */}
    <rect x="24" y="9" width="3" height="20" fill="#e8e1cf" />
    <path d="M23.5 9 L25.5 4 L27.5 9 Z" fill="#cbbf9f" />
    <rect x="23.4" y="14" width="4.2" height="1.2" fill="#cbbf9f" />
    {/* المبنى */}
    <rect x="3" y="20" width="21" height="9" fill="#e8e1cf" />
    <rect x="6" y="23" width="2.5" height="6" rx="1.2" fill="#9c8f70" />
    <rect x="12.2" y="23" width="2.5" height="6" rx="1.2" fill="#9c8f70" />
    <rect x="18.4" y="23" width="2.5" height="6" rx="1.2" fill="#9c8f70" />
    {/* القبة الخضراء */}
    <rect x="9" y="17" width="9" height="3.2" fill="#1f8a4c" />
    <path d="M8.5 17.2 C8.5 11, 18.5 11, 18.5 17.2 Z" fill="#22a05a" />
    <path d="M13.5 12.3 L13.5 9.5" stroke="#d4af37" strokeWidth="0.9" />
    <circle cx="13.5" cy="8.8" r="1" fill="#d4af37" />
  </svg>
);

// ===================== قائمة المحطات =====================
// الإذاعات والحرمين: بث مباشر. القرّاء: ملفات السور من mp3quran تتشغّل ورا بعض زي الإذاعة
// (ملفات السور بتتحمّل دقايق قدّام، فمبتقطّعش على نت الموبايل زي البث المباشر)
const GROUPS = [
  {
    id: "radios",
    title: "📻 إذاعات القرآن الكريم",
    badge: "بث مباشر",
    stations: [
      { id: "saudi", name: "إذاعة القرآن - السعودية", url: "https://stream.radiojar.com/4wqre23fytzuv" },
      { id: "egypt", name: "إذاعة القرآن - مصر", url: "https://stream.radiojar.com/8s5u5tpdtwzuv" },
      { id: "majd", name: "إذاعة المجد للقرآن الكريم", url: "https://r1.tarat.com:8196/stream?type=http&nocache=384" },
    ],
  },
  {
    id: "haramain",
    title: "🕋 الحرمين الشريفين",
    badge: "بث مباشر",
    stations: [
      { id: "makkah", name: "الحرم المكي", icon: KaabaIcon, url: "https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8", hls: true },
      { id: "madinah", name: "المسجد النبوي", icon: MadinahIcon, url: "https://cdn-globecast.akamaized.net/live/eds/saudi_sunnah/hls_roku/index.m3u8", hls: true },
    ],
  },
  {
    id: "special",
    title: "📖 إذاعات خاصة",
    badge: "على مدار الساعة",
    stations: [
      { id: "baqarah", name: "إذاعة سورة البقرة", url: "https://qurango.net/radio/albaqarah" },
      { id: "roqiah", name: "إذاعة الرقية الشرعية", url: "https://qurango.net/radio/roqiah" },
    ],
  },
  {
    id: "reciters",
    title: "🎙️ إذاعات القرّاء",
    badge: "القرآن كاملاً سورة بعد سورة",
    stations: [
      { id: "minshawi_mj", name: "محمد صديق المنشاوي - مجوّد", server: "muhammad-minshawi/r2" },
      { id: "minshawi", name: "محمد صديق المنشاوي - مرتّل", server: "muhammad-minshawi/r1" },
      { id: "basit_mj", name: "عبد الباسط عبد الصمد - مجوّد", server: "abdulbasit-abdulsamad/r1" },
      { id: "basit", name: "عبد الباسط عبد الصمد - مرتّل", server: "abdulbasit-abdulsamad/r3" },
      { id: "hussary", name: "محمود خليل الحصري", server: "mahmoud-husary/r1" },
      { id: "tablawi", name: "محمد محمود الطبلاوي", server: "muhammad-tablawi/r2" },
      { id: "banna", name: "محمود علي البنا - مجوّد", server: "mahmoud-banna/r2" },
      { id: "mustafa", name: "مصطفى إسماعيل", server: "mustafa-ismail/r2" },
      { id: "sudais", name: "عبد الرحمن السديس", server: "abdulrahman-sudais/r1" },
      { id: "shuraim", name: "سعود الشريم", server: "saud-shuraim/r1" },
      { id: "maher", name: "ماهر المعيقلي", server: "maher-muaiqly/r1" },
      { id: "afasy", name: "مشاري العفاسي", server: "mishary-alafasy/r1" },
      { id: "huthaifi", name: "علي الحذيفي", server: "ali-hudhaifi/r1" },
      { id: "dosari", name: "ياسر الدوسري", server: "yasser-dosari/r1" },
      { id: "jibreel", name: "محمد جبريل", server: "muhammad-jibreel/r1" },
    ],
  },
];

const SURAHS = [
  "الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس",
  "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه",
  "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم",
  "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر",
  "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق",
  "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة",
  "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج",
  "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس",
  "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد",
  "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات",
  "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر",
  "المسد", "الإخلاص", "الفلق", "الناس",
];

const surahUrl = (station, n) =>
  `https://cdn.mp3quran.net/audio/${station.server}/${String(n).padStart(3, "0")}.mp3`;

const ALL = GROUPS.flatMap((g) => g.stations);
const byId = Object.fromEntries(ALL.map((s) => [s.id, s]));

// ===================== فحص حالة البث =====================
// HLS: نطلب ملف القائمة. الإذاعات العادية: نجرب نحمّل جزء صغير ثم نقطع فوراً.
function probe(station) {
  if (station.server) {
    // نتأكد إن سيرفر الملفات بيرد (طلب صغير من غير تحميل صوت)
    return fetch(surahUrl(station, 1), { method: "HEAD", mode: "no-cors", cache: "no-store" })
      .then(() => "up")
      .catch(() => "down");
  }
  if (station.hls) {
    return fetch(station.url, { cache: "no-store" })
      .then((r) => (r.ok ? "up" : "down"))
      .catch(() => "down");
  }
  return new Promise((resolve) => {
    const a = new Audio();
    let done = false;
    const finish = (s) => {
      if (done) return;
      done = true;
      a.removeAttribute("src");
      a.load();
      resolve(s);
    };
    a.preload = "auto";
    a.oncanplay = () => finish("up");
    a.onerror = () => finish("down");
    // بعض المتصفحات (زي الآيفون) مبتحمّلش صوت من غير ضغطة من المستخدم، فالمهلة = "غير معروف" مش "واقف"
    setTimeout(() => finish("unknown"), 10000);
    a.src = station.url;
    a.load();
  });
}

// ===================== مواقيت الصلاة =====================
const PRAYERS = [
  ["Fajr", "الفجر"],
  ["Dhuhr", "الظهر"],
  ["Asr", "العصر"],
  ["Maghrib", "المغرب"],
  ["Isha", "العشاء"],
];

const storage = {
  get(k) {
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
  },
  set(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* تجاهل */ }
  },
};

function to12h(t) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h < 12 ? "ص" : "م";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

function PrayerTimes() {
  const [timings, setTimings] = useState(null);
  const [place, setPlace] = useState(() => storage.get("prayer-place") || { label: "القاهرة" });
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const today = new Date(now).toDateString();

  useEffect(() => {
    const url = place.lat
      ? `https://api.aladhan.com/v1/timings?latitude=${place.lat}&longitude=${place.lng}&method=5`
      : "https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5";
    setError(false);
    fetch(url)
      .then((r) => r.json())
      .then((j) => setTimings(j.data.timings))
      .catch(() => setError(true));
  }, [place, today]);

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { label: "موقعك", lat: pos.coords.latitude.toFixed(3), lng: pos.coords.longitude.toFixed(3) };
        storage.set("prayer-place", p);
        setPlace(p);
      },
      () => {}
    );
  };

  if (error) return null;
  if (!timings) return <div className="prayer-bar loading">جارٍ تحميل مواقيت الصلاة…</div>;

  // الصلاة القادمة
  const d = new Date(now);
  const list = PRAYERS.map(([key, name]) => {
    const [h, m] = timings[key].split(":").map(Number);
    const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
    return { key, name, time: timings[key], at };
  });
  let next = list.find((p) => p.at > d);
  if (!next) next = { ...list[0], at: new Date(list[0].at.getTime() + 86400000) };
  const mins = Math.max(0, Math.round((next.at - d) / 60000));
  const left = mins >= 60 ? `${Math.floor(mins / 60)} س ${mins % 60} د` : `${mins} دقيقة`;

  return (
    <div className="prayer-bar">
      <div className="prayer-next">
        <span>الصلاة القادمة: <b>{next.name}</b></span>
        <span className="prayer-left">بعد {left}</span>
      </div>
      <div className="prayer-list">
        {list.map((p) => (
          <div key={p.key} className={`prayer ${p.key === next.key ? "active" : ""}`}>
            <small>{p.name}</small>
            <span>{to12h(p.time)}</span>
          </div>
        ))}
      </div>
      <button className="link-btn" onClick={useMyLocation}>
        📍 {place.lat ? "المواقيت حسب موقعك (تحديث)" : "المواقيت حسب القاهرة — اضغط لاستخدام موقعك"}
      </button>
    </div>
  );
}

// ===================== التطبيق =====================
export default function App() {
  const [stars, setStars] = useState([]);
  const [status, setStatus] = useState({}); // id -> checking | up | down
  const [current, setCurrent] = useState(null); // id المحطة الحالية
  const [playState, setPlayState] = useState("idle"); // idle | loading | playing | paused | error
  const audioRef = useRef(null);
  const hlsRef = useRef(null);
  const retryRef = useRef(0);
  const stallRef = useRef(null);
  const wantPlayRef = useRef(false); // المستخدم عايز الصوت شغال (علشان نفرّق بين إيقافه وبين تبديل المحطة)
  const probingRef = useRef(true);
  const lastPlayRef = useRef(0); // وقت آخر اختيار محطة (علشان نتجاهل الضغطة المزدوجة بالغلط)
  const [surah, setSurah] = useState(null); // رقم السورة الحالية لإذاعات القرّاء

  // توليد النجوم
  useEffect(() => {
    setStars(
      Array.from({ length: 100 }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        size: `${1 + Math.random() * 2}px`,
        duration: `${2 + Math.random() * 3}s`,
      }))
    );
  }, []);

  // فحص كل المحطات عند فتح الموقع (3 في نفس الوقت علشان منستهلكش النت)
  useEffect(() => {
    let cancelled = false;
    const queue = [...ALL];
    setStatus(Object.fromEntries(ALL.map((s) => [s.id, "checking"])));
    const worker = async () => {
      while (queue.length && !cancelled && probingRef.current) {
        const s = queue.shift();
        const r = await probe(s);
        if (!cancelled) setStatus((prev) => ({ ...prev, [s.id]: r }));
      }
      // المحطات اللي ملحقناش نفحصها: رمادي (غير معروف) بدل أصفر
      if (!probingRef.current && !cancelled) {
        setStatus((prev) => {
          const next = { ...prev };
          for (const s of queue) if (next[s.id] === "checking") next[s.id] = "unknown";
          return next;
        });
      }
    };
    worker(); worker(); worker();
    return () => { cancelled = true; };
  }, []);

  const detach = () => {
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
  };

  // ربط مصدر الصوت بمشغّل واحد مشترك
  const load = useCallback((station, surahNo, resumeAt) => {
    const audio = audioRef.current;
    detach();
    if (station.server) {
      audio.src = surahUrl(station, surahNo);
      if (resumeAt) {
        audio.addEventListener("loadedmetadata", () => { audio.currentTime = resumeAt; }, { once: true });
      }
    } else if (station.hls && !audio.canPlayType("application/vnd.apple.mpegurl") && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hls.on(Hls.Events.ERROR, (e, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
        else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
        else setPlayState("error");
      });
      hls.loadSource(station.url);
      hls.attachMedia(audio);
      hlsRef.current = hls;
    } else {
      // الآيفون بيشغّل HLS بنفسه، وده اللي بيخلي الصوت يكمّل والشاشة مقفولة
      audio.src = station.url;
    }
  }, []);

  const play = useCallback((id, surahNo) => {
    const station = byId[id];
    const audio = audioRef.current;
    probingRef.current = false;
    wantPlayRef.current = true;
    lastPlayRef.current = Date.now();
    retryRef.current = 0;
    // إذاعة القارئ تبدأ من سورة عشوائية زي الراديو، وبعدها السور بالترتيب
    const n = station.server ? surahNo || 1 + Math.floor(Math.random() * 114) : null;
    setCurrent(id);
    setSurah(n);
    setPlayState("loading");
    load(station, n);
    audio.play().catch((e) => {
      if (e && e.name === "AbortError") return; // اتلغى علشان المستخدم اختار حاجة تانية
      setPlayState("error");
    });

    // اسم الإذاعة على شاشة القفل
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: n ? `سورة ${SURAHS[n - 1]}` : station.name,
        artist: n ? station.name : "إذاعات لايف",
        artwork: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      });
    }
  }, [load]);

  const pause = () => {
    wantPlayRef.current = false;
    clearStall();
    audioRef.current.pause();
    setPlayState("paused");
  };

  const toggle = () => {
    const audio = audioRef.current;
    if (!current) return;
    if (playState === "loading") return; // لسه بيتصل — الضغطة التانية متوقفوش
    if (Date.now() - lastPlayRef.current < 1000) return; // ضغطة مزدوجة بالغلط
    if (playState === "playing") {
      pause();
    } else if (playState === "paused" && (byId[current].server || hlsRef.current)) {
      // السور والحرمين: نكمّل من مكان ما وقفنا
      wantPlayRef.current = true;
      setPlayState("loading");
      audio.play().catch(() => setPlayState("error"));
    } else if (byId[current].server && playState === "error") {
      play(current, surah);
    } else {
      // البث المباشر: نعيد التحميل علشان نرجع للحظة الحالية مش للي فات
      play(current);
    }
  };

  const nextSurah = (step = 1) => {
    if (!current || !byId[current].server) return;
    const n = ((surah - 1 + step + 114) % 114) + 1;
    play(current, n);
  };

  const stop = () => {
    const audio = audioRef.current;
    wantPlayRef.current = false;
    clearStall();
    audio.pause();
    detach();
    audio.removeAttribute("src");
    audio.load();
    setCurrent(null);
    setSurah(null);
    setPlayState("idle");
  };

  // أزرار شاشة القفل
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.setActionHandler("play", () => toggle());
    navigator.mediaSession.setActionHandler("pause", () => pause());
    try { navigator.mediaSession.setActionHandler("stop", () => stop()); } catch { /* غير مدعوم */ }
    const isPlaylist = current && byId[current].server;
    try {
      navigator.mediaSession.setActionHandler("nexttrack", isPlaylist ? () => nextSurah(1) : null);
      navigator.mediaSession.setActionHandler("previoustrack", isPlaylist ? () => nextSurah(-1) : null);
    } catch { /* غير مدعوم */ }
  });

  // أحداث المشغّل
  // لو البث علّق (بيحمّل) أكتر من 10 ثواني، نعيد الاتصال تلقائياً
  const clearStall = () => {
    if (stallRef.current) {
      clearTimeout(stallRef.current);
      stallRef.current = null;
    }
  };
  const onWaiting = () => {
    setPlayState("loading");
    clearStall();
    const id = current;
    stallRef.current = setTimeout(() => {
      stallRef.current = null;
      if (!id || !wantPlayRef.current) return;
      const st = byId[id];
      load(st, surah, st.server ? audioRef.current.currentTime : undefined);
      audioRef.current.play().catch(() => {});
    }, 10000);
  };

  const onPlaying = () => {
    clearStall();
    retryRef.current = 0;
    setPlayState("playing");
    setStatus((p) => ({ ...p, [current]: "up" }));
  };
  const onError = () => {
    const audio = audioRef.current;
    if (!current || (!audio.getAttribute("src") && !hlsRef.current)) return;
    // إعادة محاولة تلقائية مرتين قبل ما نعلن إن البث واقف
    if (retryRef.current < 2) {
      retryRef.current += 1;
      setTimeout(() => {
        if (!wantPlayRef.current) return;
        load(byId[current], surah);
        audioRef.current.play().catch(() => {});
      }, 2000);
      return;
    }
    setPlayState("error");
    setStatus((p) => ({ ...p, [current]: "down" }));
  };

  const onEnded = () => {
    if (current && byId[current].server && wantPlayRef.current) nextSurah(1);
  };

  // مشاركة رابط الموقع
  const [shareMsg, setShareMsg] = useState("");
  const share = async () => {
    const data = {
      title: "إذاعات لايف",
      text: "إذاعات القرآن الكريم وبث الحرمين الشريفين مباشرة 🌙",
      url: "https://live-broadcasts.vercel.app/",
    };
    if (navigator.share) {
      try { await navigator.share(data); } catch { /* المستخدم لغى المشاركة */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(data.url);
      setShareMsg("تم نسخ الرابط ✓");
    } catch {
      setShareMsg(data.url);
    }
    setTimeout(() => setShareMsg(""), 3000);
  };

  const statusLabel = { checking: "جارٍ الفحص", up: "يعمل", down: "متوقف حالياً", unknown: "اضغط للتشغيل" };

  return (
    <div className="app-content">
      <div className="stars-container">
        {stars.map((star) => (
          <div
            key={star.id}
            className="star"
            style={{ left: star.left, top: star.top, width: star.size, height: star.size, "--duration": star.duration }}
          />
        ))}
      </div>

      <div className="container">
        <header>
          {/* الهلال المتحرك */}
          <div className="crescent-wrap" aria-hidden="true">
            <svg className="crescent" viewBox="0 0 120 120">
              <defs>
                <linearGradient id="moonGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff3c4" />
                  <stop offset="45%" stopColor="#f0cf6a" />
                  <stop offset="100%" stopColor="#b8892a" />
                </linearGradient>
                <mask id="moonCut">
                  <rect width="120" height="120" fill="white" />
                  <circle cx="74" cy="48" r="38" fill="black" />
                </mask>
              </defs>
              <circle cx="56" cy="62" r="44" fill="url(#moonGold)" mask="url(#moonCut)" />
              <path
                className="moon-star"
                d="M92 74 l3.2 7 7.6 0.8 -5.7 5.1 1.6 7.5 -6.7-3.9 -6.7 3.9 1.6-7.5 -5.7-5.1 7.6-0.8z"
                fill="#fff3c4"
              />
            </svg>
          </div>
          <p className="subtitle">أشهد أن لا إله إلا الله محمد رسول الله</p>
          <h1 className="site-title">
            <span className="title-text">إذاعات لايف</span>
            <span className="live-badge"><i />LIVE</span>
          </h1>
          <button className="share-btn" onClick={share}>
            {shareMsg || "↗ شارك الموقع"}
          </button>
        </header>

        <PrayerTimes />

        <div className="main-grid">
          {GROUPS.map((group) => (
            <section key={group.id} className="card full-width">
              <h2>
                <span>{group.title}</span>
                <small>{group.badge}</small>
              </h2>
              <div className="radio-grid">
                {group.stations.map((s) => {
                  const isCurrent = current === s.id;
                  const st = status[s.id];
                  return (
                    <button
                      key={s.id}
                      className={`station ${isCurrent ? "active" : ""}`}
                      onClick={() => (isCurrent ? toggle() : play(s.id))}
                    >
                      <span className={`dot ${st || "checking"}`} title={statusLabel[st] || ""} />
                      {s.icon && <span className="station-logo"><s.icon /></span>}
                      <span className="station-name">{s.name}</span>
                      <span className="station-icon">
                        {isCurrent && playState === "playing" ? (
                          <span className="eq"><i /><i /><i /></span>
                        ) : isCurrent && playState === "loading" ? (
                          "…"
                        ) : (
                          "▶"
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <footer>
          <p>تقبل الله منا ومنكم صالح الأعمال • {new Date().getFullYear()}</p>
        </footer>
      </div>

      {/* المشغّل الوحيد المشترك */}
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={onPlaying}
        onWaiting={onWaiting}
        onPause={() => {
          // الإيقاف اللي بيحصل لوحده وقت تبديل المحطة/السورة مش إيقاف من المستخدم
          if (wantPlayRef.current) return;
          clearStall();
          setPlayState((s) => (s === "error" ? s : "paused"));
        }}
        onEnded={onEnded}
        onError={onError}
      />

      {/* شريط يُذاع الآن */}
      {current && (
        <div className="now-playing">
          <button className="np-btn" onClick={toggle} aria-label="تشغيل / إيقاف مؤقت">
            {playState === "playing" ? "❚❚" : playState === "loading" ? "…" : "▶"}
          </button>
          <div className="np-info">
            <small>
              {playState === "error"
                ? "تعذّر تشغيل البث — اضغط ▶ للمحاولة"
                : playState === "loading"
                ? "جارٍ الاتصال…"
                : playState === "paused"
                ? "متوقف مؤقتاً"
                : "يُذاع الآن"}
            </small>
            <b>{surah ? `سورة ${SURAHS[surah - 1]} — ${byId[current].name}` : byId[current].name}</b>
          </div>
          {surah && (
            <div className="np-skip">
              <button onClick={() => nextSurah(-1)} aria-label="السورة السابقة">⏮</button>
              <button onClick={() => nextSurah(1)} aria-label="السورة التالية">⏭</button>
            </div>
          )}
          <button className="np-close" onClick={stop} aria-label="إيقاف">✕</button>
        </div>
      )}
    </div>
  );
}
