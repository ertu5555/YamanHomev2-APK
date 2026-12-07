// HasWave Lite · Çelik Kapı & Kilit Merkezi (v3.0)
// - Büyük dairesel kilit halkası (basılı tut / tek dokunuş / çift dokunuş onay modu)
// - Kaydırmalı "Kapıyı aç · Mandalı çek" sürgüsü (sağa kaydır veya basılı tut)
// - Kart içi ⚙️ "Kilit merkezi ayarları" penceresi (Cihazlar, Bildirim başlığı, Kilit kartı seçenekleri)
// - Detay modu: İstatistikler, Filtreli Olay Geçmişi, Uyarılar & Otomatik Kilit, Telefonlar ve Kişiler
import {el} from './dom.js?v=1.0.0';

const HOLD_MS=750;
const LOCK_PREFS_KEY='haswave_lite.lock_prefs_v2';
const SV=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const IC={
  lockUltra:'<circle cx="12" cy="12" r="9.2" stroke-width="1.6" opacity="0.45"/><rect x="9.2" y="3.8" width="5.6" height="16.4" rx="2.8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="7.2" r="1.1" fill="currentColor"/>',
  shieldLock:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><rect x="9" y="11" width="6" height="5" rx="1"/><path d="M10 11V9a2 2 0 1 1 4 0v2"/>',
  locked:'<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2"/>',
  unlocked:'<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.6-1.7"/><path d="M12 14.5v2"/>',
  jammed:'<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  door:'<path d="M6 21V4h12v17"/><path d="M4 21h16"/><path d="M14.5 12.5h.01"/>',
  doorOpen:'<path d="M4 21h16"/><path d="M6 21V4h4"/><path d="m10 4 7 2v15l-7-2z"/><path d="M13.5 12.5h.01"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  latch:'<path d="M4 12h10"/><path d="m10 8 4 4-4 4"/><path d="M18 5v14"/>',
  chevronR:'<path d="m9 18 6-6-6-6"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/>',
  keypad:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h.01M12 7h.01M15 7h.01M9 11h.01M12 11h.01M15 11h.01M9 15h.01M12 15h.01M15 15h.01"/>',
  homeLock:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><rect x="9.5" y="13" width="5" height="4" rx="1"/><path d="M10.5 13v-1.2a1.5 1.5 0 0 1 3 0V13"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18h2"/>',
  person:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  send:'<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>',
  close:'<path d="M18 6 6 18M6 6l12 12"/>'
};

const STATE={
  locked:{t:'Kilitli',c:'#22c55e',ic:'locked'},
  unlocked:{t:'Kilitli Değil',c:'#f59e0b',ic:'unlocked'},
  open:{t:'Mandal Açık',c:'#f59e0b',ic:'unlocked'},
  locking:{t:'Kilitleniyor…',c:'#38bdf8',ic:'locked',busy:'locked'},
  unlocking:{t:'Açılıyor…',c:'#38bdf8',ic:'unlocked',busy:'unlocked'},
  opening:{t:'Mandal Çekiliyor…',c:'#38bdf8',ic:'unlocked',busy:'open'},
  jammed:{t:'Kilit Sıkıştı!',c:'#ef4444',ic:'jammed'},
  unavailable:{t:'Bağlantı Yok',c:'#8b93b3',ic:'locked',off:true},
  unknown:{t:'Bilinmiyor',c:'#8b93b3',ic:'locked',off:true}
};

const DEFAULT_PREFS={
  // Cihaz ve Kart Ayarları (kilit2.jpg)
  lockEntity:'',
  doorEntity:'',
  keypadEntity:'',
  openDoorEntity:'',
  notifyTitle:'Çelik Kapı',
  confirmMode:'hold',      // hold | tap | double
  lockAction:'full',       // full | half
  showOpenDoorBtn:true,    // Kapıyı aç / kaydırmalı mandal düğmesi
  unlockBehavior:'unlock', // unlock | open
  // Uyarılar ve Otomatik Kilit (kilit3.jpg)
  doorOpenAlert:true,
  doorOpenValue:5,
  doorOpenUnit:'min',
  unlockedAlert:false,
  unlockedValue:10,
  unlockedUnit:'min',
  lockAlarmAlert:false,
  keypadTamperAlert:false,
  autoLockAway:false,
  notifyTargets:[],
  trackedPersons:[]
};

export function loadLockPrefs(){
  try{
    const raw=localStorage.getItem(LOCK_PREFS_KEY)||localStorage.getItem('haswave_lite.lock_prefs_v1');
    if(!raw)return {...DEFAULT_PREFS};
    const p=JSON.parse(raw);
    return {
      ...DEFAULT_PREFS,
      ...p,
      doorOpenValue:Math.max(1,Number(p.doorOpenValue)||5),
      unlockedValue:Math.max(1,Number(p.unlockedValue)||10),
      showOpenDoorBtn:p.showOpenDoorBtn!==false,
      notifyTargets:Array.isArray(p.notifyTargets)?p.notifyTargets:[],
      trackedPersons:Array.isArray(p.trackedPersons)?p.trackedPersons:[]
    };
  }catch{
    return {...DEFAULT_PREFS};
  }
}

export function saveLockPrefs(patch){
  const next={...loadLockPrefs(),...patch};
  try{localStorage.setItem(LOCK_PREFS_KEY,JSON.stringify(next));}catch{}
  return next;
}

const ago=iso=>{const t=Date.parse(iso);if(!Number.isFinite(t))return '';const m=Math.round(Math.max(0,Date.now()-t)/60000);if(m<1)return 'az önce';if(m<60)return m+' dk';const h=Math.round(m/60);if(h<24)return h+' sa';return Math.round(h/24)+' gün';};
const base=id=>String(id||'').split('.')[1]||'';
const vibrate=ms=>{try{navigator.vibrate?.(ms);}catch{}};
const fmtHM=ts=>{const d=new Date(ts);return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
const fmtDur=sec=>{
  const s=Math.max(1,Math.round(sec));
  if(s<60)return `${s} sn`;
  const m=Math.floor(s/60);
  if(m<60)return `${m} dk`;
  const h=Math.floor(m/60),rm=m%60;
  return rm?`${h} sa ${rm} dk`:`${h} sa`;
};

const CSS=`
.door-lock-panel.dl-empty{display:none!important}
.door-lock-panel{--dl-c:#f59e0b;position:relative;overflow:hidden;isolation:isolate;background:rgba(24,25,38,.92)!important;border-radius:24px!important;border:1px solid rgba(255,255,255,.1)!important;padding:16px 18px 18px!important;box-shadow:0 18px 40px -18px rgba(0,0,0,.6);transition:border-color .35s ease,box-shadow .35s ease}
.door-lock-panel.is-door-open{--dl-c:#ef4444;border-color:rgba(239,68,68,.6)!important;box-shadow:0 0 28px -8px rgba(239,68,68,.35)}
.door-lock-panel::after{content:'';position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--dl-c) 18%,transparent),transparent 66%);opacity:.75;z-index:-1;pointer-events:none;transition:background .4s}

.door-lock-panel .hl-card__head{display:flex;align-items:center;gap:8px;min-width:0;margin-bottom:14px}
.door-lock-panel .hl-card__ic{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;color:#94a3b8!important;background:rgba(255,255,255,.06)!important;flex:none}
.door-lock-panel .hl-card__ic svg{width:15px;height:15px}
.door-lock-panel .hl-card__head h3{margin:0;font-size:15.5px;font-weight:700;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.dl-mini{margin-left:auto;display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:flex-end;min-width:0}
.dl-mb{display:inline-flex;align-items:center;gap:4px;height:25px;padding:0 9px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);font:600 11.5px system-ui,-apple-system,sans-serif;color:#e2e8f0;white-space:nowrap}
.dl-mb svg{width:13px;height:13px;display:block;opacity:.92}
.dl-mb.is-ok{background:rgba(34,197,94,.12);border-color:rgba(34,197,94,.32);color:#bbf7d0}
.dl-mb.is-ok svg{color:#4ade80}
.dl-mb.is-warn{background:rgba(239,68,68,.18);border-color:rgba(239,68,68,.48);color:#fecaca}
.dl-mb.is-warn svg{color:#f87171}
.dl-mb .bt{position:relative;display:block;width:15px;height:8px;border:1.4px solid currentColor;border-radius:2.5px;box-sizing:border-box;margin-right:2px}
.dl-mb .bt::before{content:'';position:absolute;right:-3.4px;top:50%;width:1.6px;height:3.5px;border-radius:0 1px 1px 0;background:currentColor;transform:translateY(-50%)}
.dl-mb .bt::after{content:'';position:absolute;left:1px;top:1px;bottom:1px;width:calc((100% - 2px) * var(--lv,1));border-radius:1px;background:var(--bc,#4ade80)}
.dl-mb.is-low .bt{--bc:#ef4444}
.dl-gear-btn{width:30px;height:30px;border-radius:50%;border:1px solid rgba(74,222,128,.35);background:rgba(34,197,94,.12);color:#4ade80;display:grid;place-items:center;cursor:pointer;flex:none;transition:all .18s}
.dl-gear-btn:hover{background:rgba(34,197,94,.22);transform:rotate(25deg)}
.dl-gear-btn svg{width:15px;height:15px}

/* MERKEZ BÜYÜK DAİRESEL HALKA (kilit1.jpg) */
.dl{display:flex;flex-direction:column;align-items:center;gap:14px;position:relative;width:100%}
.dl svg{display:block}
.dl-hero-btn{position:relative;width:136px;height:136px;border:0;background:none;padding:0;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation;border-radius:50%;display:grid;place-items:center;transition:transform .16s ease}
.dl-hero-btn:active{transform:scale(.96)}
.dl-hero-btn svg.ring{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.dl-hero-btn .tr{fill:rgba(15,23,42,.45);stroke:color-mix(in srgb,var(--dl-c) 24%,rgba(255,255,255,.08));stroke-width:5.5}
.dl-hero-btn .ar{fill:none;stroke:var(--dl-c);stroke-width:5.5;stroke-linecap:round;stroke-dasharray:389.5;stroke-dashoffset:0;filter:drop-shadow(0 0 8px color-mix(in srgb,var(--dl-c) 55%,transparent));transition:stroke .3s ease}
.dl-hero-btn.is-holding .ar{animation:dlHoldFill ${HOLD_MS}ms linear forwards}
@keyframes dlHoldFill{from{stroke-dashoffset:389.5}to{stroke-dashoffset:0}}
.dl-busy .dl-hero-btn svg.ring{animation:dlSpin 1.1s linear infinite}
.dl-busy .dl-hero-btn .ar{stroke-dasharray:95 294.5}
@keyframes dlSpin{from{transform:rotate(-90deg)}to{transform:rotate(270deg)}}
.dl-hero-core{width:108px;height:108px;border-radius:50%;display:grid;place-items:center;color:var(--dl-c);background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--dl-c) 18%,rgba(30,32,46,.85)),rgba(18,20,30,.92) 72%);border:1px solid color-mix(in srgb,var(--dl-c) 22%,transparent);transition:color .3s}
.dl-hero-core svg{width:54px;height:54px;transition:transform .55s cubic-bezier(.34,1.56,.64,1)}
.dl-hero-core.is-locked svg{transform:rotate(0deg)}
.dl-hero-core.is-unlocked svg{transform:rotate(90deg)}
.dl-busy .dl-hero-core svg{animation:dlKnobSpin 1.2s linear infinite}
@keyframes dlKnobSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.dl-sliders-stack{display:flex;flex-direction:column;gap:10px;width:100%}
.dl-slide-track.is-lock-slider{border-color:rgba(34,197,94,.42);background:linear-gradient(90deg,rgba(34,197,94,.14),rgba(30,32,46,.76))}
.dl-slide-track.is-lock-slider .dl-slide-thumb{background:linear-gradient(135deg,#4ade80,#16a34a);color:#052e16;box-shadow:0 6px 18px rgba(34,197,94,.4)}

.dl-status-wrap{text-align:center;display:flex;flex-direction:column;gap:4px}
.dl-status-title{font-size:22px;font-weight:800;color:var(--dl-c);letter-spacing:-.02em;line-height:1.15;transition:color .3s}
.dl-status-sub{font-size:13px;color:#94a3b8;font-weight:500}

/* KAYDIRMALI "KAPIYI AÇ · MANDALI ÇEK" SÜRGÜSÜ (kilit1.jpg) */
.dl-slide-track{position:relative;width:100%;height:62px;border-radius:999px;border:1.5px solid color-mix(in srgb,var(--dl-c) 42%,rgba(255,255,255,.12));background:linear-gradient(90deg,color-mix(in srgb,var(--dl-c) 14%,rgba(30,32,46,.85)),rgba(30,32,46,.72));display:flex;align-items:center;padding:6px;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab}
.dl-slide-track.is-dragging{cursor:grabbing;border-color:var(--dl-c)}
.dl-slide-fill{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,color-mix(in srgb,var(--dl-c) 32%,transparent),color-mix(in srgb,var(--dl-c) 12%,transparent));pointer-events:none;transition:width .22s ease}
.dl-slide-track.is-dragging .dl-slide-fill{transition:none}
.dl-slide-thumb{position:relative;z-index:2;width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#fcd34d,#f59e0b);color:#1c1917;display:grid;place-items:center;box-shadow:0 6px 18px rgba(245,158,11,.42);flex:none;transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.dl-slide-track.is-dragging .dl-slide-thumb{transition:none}
.dl-slide-thumb svg{width:21px;height:21px;stroke-width:2.1}
.dl-slide-txt{position:relative;z-index:1;flex:1;padding:0 12px;min-width:0;pointer-events:none}
.dl-slide-txt b{display:block;font-size:14.5px;font-weight:700;color:#f8fafc;line-height:1.2}
.dl-slide-txt span{display:block;font-size:12px;color:#a8a29e;margin-top:2px}
.dl-slide-chev{position:relative;z-index:1;width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.07);color:#cbd5e1;display:grid;place-items:center;margin-right:4px;flex:none;pointer-events:none}
.dl-slide-chev svg{width:16px;height:16px}

.dl-hint{font-size:12px;color:#fbbf24;text-align:center;min-height:16px}
.dl-hint:empty{display:none}
.dl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

.dl-more-btn{width:100%;padding:9px 12px;border-radius:13px;border:1px solid rgba(167,139,250,.32);background:rgba(139,92,246,.12);color:#ddd6fe;font-size:12.5px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;transition:background .18s}
.dl-more-btn:hover{background:rgba(139,92,246,.22)}
.dl-more-btn svg{width:15px;height:15px}

/* KİLİT MERKEZİ AYARLARI MODAL (kilit2.jpg) */
.dl-cfg-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(8,10,18,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:grid;place-items:center;padding:16px}
.dl-cfg-modal{width:min(460px,100%);max-height:88dvh;overflow-y:auto;background:#161724;border:1px solid rgba(255,255,255,.11);border-radius:24px;padding:20px;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,.65);display:flex;flex-direction:column;gap:14px;font-family:system-ui,-apple-system,sans-serif}
.dl-cfg-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.dl-cfg-head h4{margin:0;font-size:19px;font-weight:800;letter-spacing:-.02em}
.dl-cfg-head p{margin:4px 0 0;font-size:12.5px;color:#94a3b8;line-height:1.4}
.dl-cfg-close{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.06);color:#e2e8f0;display:grid;place-items:center;cursor:pointer;flex:none}
.dl-cfg-close svg{width:16px;height:16px}
.dl-cfg-sec{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#94a3b8;margin-top:4px}
.dl-cfg-group{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:18px;overflow:hidden}
.dl-cfg-row{display:grid;grid-template-columns:1fr minmax(145px,46%);align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.06)}
.dl-cfg-row:last-child{border-bottom:0}
.dl-cfg-row.is-sw{grid-template-columns:1fr auto}
.dl-cfg-lbl b{display:block;font-size:13.5px;font-weight:700;color:#f8fafc}
.dl-cfg-lbl span{display:block;font-size:11.5px;color:#94a3b8;margin-top:2px;line-height:1.35}

/* DETAYLI KİLİT YÖNETİM BÖLÜMLERİ (KİLİT1, KİLİT2, KİLİT3) */
.dl-ext-wrap{display:flex;flex-direction:column;gap:14px;margin-top:14px;color:#f1f5f9;font-family:system-ui,-apple-system,sans-serif}
.dl-box{background:rgba(24,24,36,.88);border:1px solid rgba(255,255,255,.09);border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:12px}
.dl-box-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dl-box-title{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#94a3b8}
.dl-link-btn{background:none;border:0;color:#a78bfa;font-size:12.5px;font-weight:600;cursor:pointer;padding:2px 4px}
.dl-link-btn:hover{text-decoration:underline}

.dl-stats-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dl-stat-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:3px}
.dl-stat-card b{font-size:20px;font-weight:700;color:#f8fafc;letter-spacing:-.02em}
.dl-stat-card span{font-size:12px;color:#94a3b8}

.dl-pill-row{display:flex;flex-wrap:wrap;gap:7px}
.dl-pill{border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#cbd5e1;border-radius:999px;padding:6px 14px;font-size:12.5px;font-weight:600;cursor:pointer;transition:all .18s}
.dl-pill.is-on{background:#f8fafc;color:#0f172a;border-color:#f8fafc}

.dl-timeline{display:flex;flex-direction:column;gap:10px;position:relative;margin-top:4px}
.dl-ev-row{display:grid;grid-template-columns:44px 30px 1fr;align-items:center;gap:10px}
.dl-ev-time{font-size:12.5px;color:#94a3b8;font-variant-numeric:tabular-nums}
.dl-ev-ic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
.dl-ev-ic svg{width:15px;height:15px}
.dl-ev-ic.c-ok{background:rgba(34,197,94,.14);border-color:rgba(34,197,94,.32);color:#4ade80}
.dl-ev-ic.c-warn{background:rgba(245,158,11,.15);border-color:rgba(245,158,11,.35);color:#fbbf24}
.dl-ev-ic.c-err{background:rgba(239,68,68,.16);border-color:rgba(239,68,68,.38);color:#f87171}
.dl-ev-txt b{display:block;font-size:13.5px;font-weight:600;color:#f1f5f9}
.dl-ev-txt span{display:block;font-size:12px;color:#94a3b8;margin-top:2px}
.dl-empty-msg{font-size:12.5px;color:#94a3b8;text-align:center;padding:14px 6px}

.dl-rule-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:13px 14px;display:flex;flex-direction:column;gap:11px}
.dl-rule-top{display:grid;grid-template-columns:36px 1fr auto;align-items:center;gap:12px}
.dl-rule-ic{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.07);color:#cbd5e1}
.dl-rule-ic svg{width:18px;height:18px}
.dl-rule-ic.ic-amber{background:rgba(245,158,11,.15);color:#fbbf24}
.dl-rule-ic.ic-indigo{background:rgba(129,140,248,.16);color:#a5b4fc}
.dl-rule-ic.ic-rose{background:rgba(244,63,94,.16);color:#fb7185}
.dl-rule-ic.ic-red{background:rgba(239,68,68,.16);color:#f87171}
.dl-rule-ic.ic-green{background:rgba(34,197,94,.16);color:#4ade80}
.dl-rule-txt b{display:block;font-size:14px;font-weight:700;color:#f8fafc;line-height:1.25}
.dl-rule-txt span{display:block;font-size:12px;color:#94a3b8;line-height:1.38;margin-top:3px}

.dl-switch{position:relative;width:48px;height:28px;border-radius:999px;border:0;background:rgba(255,255,255,.16);cursor:pointer;transition:background .22s;flex:none;padding:0}
.dl-switch::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.35);transition:transform .22s cubic-bezier(.2,.8,.2,1)}
.dl-switch.is-on{background:linear-gradient(135deg,#a78bfa,#8b5cf6)}
.dl-switch.is-on::after{transform:translateX(20px)}

.dl-rule-sub{display:flex;flex-direction:column;gap:7px;padding-top:4px;border-top:1px solid rgba(255,255,255,.06)}
.dl-rule-sub-lbl{font-size:12px;color:#94a3b8}
.dl-rule-inputs{display:grid;grid-template-columns:1fr 1.15fr auto;gap:8px;align-items:center}
.dl-inp,.dl-sel{height:38px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(15,23,42,.55);color:#f8fafc;padding:0 11px;font-size:13px;font-weight:600;outline:none;width:100%;box-sizing:border-box}
.dl-inp:focus,.dl-sel:focus{border-color:#a78bfa}
.dl-test-btn{height:38px;padding:0 14px;border-radius:12px;border:1px solid rgba(167,139,250,.45);background:rgba(139,92,246,.2);color:#e9d5ff;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap}
.dl-test-btn svg{width:14px;height:14px}
.dl-test-btn:hover{background:rgba(139,92,246,.34)}

.dl-target-list{display:flex;flex-direction:column;gap:8px}
.dl-target-row{display:grid;grid-template-columns:36px 1fr 26px;align-items:center;gap:12px;padding:11px 13px;border-radius:15px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.035);cursor:pointer;text-align:left;color:inherit;transition:all .18s}
.dl-target-row.is-sel{border-color:rgba(167,139,250,.65);background:rgba(139,92,246,.14)}
.dl-target-ic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(255,255,255,.07);color:#cbd5e1;overflow:hidden}
.dl-target-ic svg{width:17px;height:17px}
.dl-target-ic img{width:100%;height:100%;object-fit:cover}
.dl-target-txt b{display:block;font-size:13.5px;font-weight:700;color:#f8fafc}
.dl-target-txt span{display:block;font-size:12px;color:#94a3b8;margin-top:2px}
.dl-check{width:24px;height:24px;border-radius:50%;border:1.5px solid rgba(255,255,255,.25);display:grid;place-items:center;color:transparent;transition:all .18s}
.dl-target-row.is-sel .dl-check{background:#a78bfa;border-color:#a78bfa;color:#0f172a}
.dl-check svg{width:14px;height:14px;stroke-width:2.6}
`;

const friendly=s=>s?.attributes?.friendly_name||s?.entity_id||'';

export function findLockParts(store,settings={}){
  const prefs=loadLockPrefs();
  const locks=store.byDomain('lock');
  const lock=(prefs.lockEntity&&store.get(prefs.lockEntity))
    ||(settings.lock_entity&&store.get(settings.lock_entity))
    ||store.get('lock.lock_ultra_02')
    ||locks.find(s=>/giri[sş]|kap[ıi]|door|front|entr|ultra/i.test(friendly(s)+' '+s.entity_id))
    ||locks[0]||null;
  if(!lock)return {lock:null};
  const b=base(lock.entity_id),rel=s=>base(s.entity_id).startsWith(b);
  const door=(prefs.doorEntity&&store.get(prefs.doorEntity))
    ||(settings.door_entity&&store.get(settings.door_entity))
    ||store.get('binary_sensor.celik_kapi_kapi')
    ||store.byDeviceClass('binary_sensor','door','opening').find(s=>rel(s)||/celik_kapi|giris_kapi/i.test(s.entity_id))
    ||null;
  const battery=store.byDeviceClass('sensor','battery').find(s=>rel(s)||/lock_ultra|celik_kapi/i.test(s.entity_id))||null;
  const bell=(settings.bell_entity&&store.get(settings.bell_entity))
    ||store.byDomain('event').find(s=>s.attributes?.device_class==='doorbell'||/zil|doorbell/i.test(s.entity_id))
    ||null;
  const tamper=(prefs.keypadEntity&&store.get(prefs.keypadEntity))
    ||store.byDomain('binary_sensor').find(s=>/(tamper|kurcala|keypad.*alarm|vision_pro.*alarm|lock.*alarm)/i.test(s.entity_id+' '+friendly(s)))
    ||null;
  return {lock,door,battery,bell,tamper};
}

export const lockName=(settings,lock)=>loadLockPrefs().notifyTitle||settings?.lock_name||'Çelik Kapı'||(lock?friendly(lock):'Kilit');
const stateOf=lock=>STATE[lock?.state]?lock.state:'unknown';
export const LOCK_BADGES=[['battery','Pil'],['door','Kapı sensörü'],['bell','Son zil'],['last','Son işlem']];
const badgesOf=ctx=>Array.isArray(ctx.settings?.lock_badges)?ctx.settings.lock_badges:['battery','door','bell'];

function listNotifyDevices(hass){
  const notifyServices=hass?.services?.notify||{};
  const out=[];
  for(const key of Object.keys(notifyServices)){
    if(!key.startsWith('mobile_app_'))continue;
    const raw=key.replace(/^mobile_app_/,'');
    const pretty=raw.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
    out.push({service:key,label:pretty});
  }
  return out.sort((a,b)=>a.label.localeCompare(b.label,'tr'));
}

function listRealPersons(store){
  const ignoreRe=/(mqtt|tablet|lenovo|kiosk|tab_|sm_t|bot|esp|admin|root|servis)/i;
  return store.byDomain('person').filter(p=>{
    const hay=(p.entity_id+' '+(p.attributes?.friendly_name||'')).toLowerCase();
    return !ignoreRe.test(hay);
  });
}

async function sendLockAlert(hass,targets,title,message){
  if(!hass)return 0;
  const list=targets?.length?targets:listNotifyDevices(hass).map(d=>d.service);
  const prefix=loadLockPrefs().notifyTitle||'Çelik Kapı';
  const fullTitle=title.includes(prefix)?title:`${prefix} · ${title}`;
  let sent=0;
  for(const srv of list){
    try{
      await hass.callService('notify',srv,{title:fullTitle,message,data:{push:{interruption_level:'time-sensitive'}}});
      sent++;
    }catch{}
  }
  return sent;
}

// Kilit Merkezi Ayarları Modalı (kilit2.jpg)
function openLockCenterSettings(ctx,onSaved,anchorNode){
  let prefs=loadLockPrefs();
  const backdrop=el('div',{class:'dl-cfg-backdrop'});
  const close=()=>{backdrop.remove();onSaved?.();};
  backdrop.addEventListener('click',e=>{if(e.target===backdrop)close();});

  const makeSel=(options,curVal,onChange)=>{
    const s=el('select',{class:'dl-sel'},...options.map(([v,t])=>el('option',{value:v,text:t})));
    s.value=curVal||'';
    s.addEventListener('change',()=>{onChange(s.value);ctx.toast?.('Kilit ayarı kaydedildi');});
    return s;
  };

  const lockOpts=[['','Otomatik bul'],...ctx.store.byDomain('lock').map(x=>[x.entity_id,friendly(x)])];
  const doorOpts=[['','Otomatik bul'],...ctx.store.byDomain('binary_sensor').filter(x=>['door','opening'].includes(x.attributes?.device_class)||/kapi|door/i.test(x.entity_id)).map(x=>[x.entity_id,friendly(x)])];
  const keypadOpts=[['','Otomatik bul'],...ctx.store.all().filter(x=>/(keypad|vision_pro|tamper|kurcala|zil)/i.test(x.entity_id+' '+friendly(x))).slice(0,25).map(x=>[x.entity_id,friendly(x)])];

  const titleInp=el('input',{class:'dl-inp',value:prefs.notifyTitle||'Çelik Kapı',placeholder:'Çelik Kapı'});
  titleInp.addEventListener('change',()=>{prefs=saveLockPrefs({notifyTitle:titleInp.value.trim()||'Çelik Kapı'});ctx.toast?.('Bildirim başlığı kaydedildi');});

  const openBtnSw=el('button',{type:'button',class:'dl-switch'+(prefs.showOpenDoorBtn?' is-on':'')});
  openBtnSw.addEventListener('click',()=>{
    prefs=saveLockPrefs({showOpenDoorBtn:!prefs.showOpenDoorBtn});
    openBtnSw.classList.toggle('is-on',!!prefs.showOpenDoorBtn);
  });

  const row=(title,sub,ctrl,isSw=false)=>el('div',{class:'dl-cfg-row'+(isSw?' is-sw':'')},
    el('div',{class:'dl-cfg-lbl'},el('b',{text:title}),sub?el('span',{text:sub}):null),
    ctrl
  );

  const modal=el('div',{class:'dl-cfg-modal'},
    el('div',{class:'dl-cfg-head'},
      el('div',{},
        el('h4',{text:'Kilit merkezi ayarları'}),
        el('p',{text:'Boş bırakılan alanlar otomatik bulunur. Değişiklikler hemen kaydedilir.'})
      ),
      el('button',{type:'button',class:'dl-cfg-close',html:SV(IC.close),onClick:close})
    ),
    el('div',{class:'dl-cfg-sec',text:'CİHAZLAR'}),
    el('div',{class:'dl-cfg-group'},
      row('Kilit','Kontrol edilecek kilit',makeSel(lockOpts,prefs.lockEntity,v=>{prefs=saveLockPrefs({lockEntity:v});})),
      row('Kapı sensörü','Açık/kapalı bilgisi ve süreler bundan okunur',makeSel(doorOpts,prefs.doorEntity,v=>{prefs=saveLockPrefs({doorEntity:v});})),
      row('Keypad','Kurcalama / zorlama uyarıları',makeSel(keypadOpts,prefs.keypadEntity,v=>{prefs=saveLockPrefs({keypadEntity:v});})),
      row('Kapı otomatiği (opsiyonel)','Kaydırınca ayrı röle/switch tetiklensin',makeSel([['','Kilidin kendisi (otomatik)'],...ctx.store.all().filter(x=>/^(switch|button|script)\./.test(x.entity_id)&&/(kapi|otomat|door|latch|mandal|giris)/i.test(x.entity_id+' '+friendly(x))).map(x=>[x.entity_id,friendly(x)])],prefs.openDoorEntity,v=>{prefs=saveLockPrefs({openDoorEntity:v});}))
    ),
    el('div',{class:'dl-cfg-sec',text:'BİLDİRİM'}),
    el('div',{class:'dl-cfg-group'},
      row('Bildirim başlığı','Telefona gelen bildirimlerin başlığı',titleInp)
    ),
    el('div',{class:'dl-cfg-sec',text:'KİLİT KARTI'}),
    el('div',{class:'dl-cfg-group'},
      row('Kilit onayı','Kilidi açmak/kilitlemek için gereken hareket',makeSel([
        ['hold','Basılı tut (önerilen)'],
        ['tap','Tek dokunuş'],
        ['double','Çift dokunuş']
      ],prefs.confirmMode,v=>{prefs=saveLockPrefs({confirmMode:v});})),
      row('Kilitle tuşu','Tam ya da yarım kilit',makeSel([
        ['full','Tam kilit'],
        ['half','Yarım kilit']
      ],prefs.lockAction,v=>{prefs=saveLockPrefs({lockAction:v});})),
      row('Kapıyı aç düğmesi','Kilit açıkken mandalı çekmek için kartta kaydırmalı düğme göster',openBtnSw,true),
      row('Kilidi açınca','Mandal (dil) çekilsin mi?',makeSel([
        ['unlock','Yalnız kilidi aç'],
        ['open','Kilidi aç ve mandalı çek']
      ],prefs.unlockBehavior,v=>{prefs=saveLockPrefs({unlockBehavior:v});}))
    )
  );

  backdrop.append(el('style',{text:CSS}),modal);
  const root=anchorNode?.getRootNode?.();
  const host=(root&&typeof root.appendChild==='function'&&root!==document)?root:(document.body||document.documentElement);
  host.appendChild(backdrop);
}

// Arka planda çalışan canlı uyarı ve otomatik kilitleme izleyicisi
export function initLockAutomations(ctx){
  let doorOpenedAt=0,doorAlertSent=false;
  let unlockedAt=0,unlockAlertSent=false;
  let lastTamper='off',lastJammed=false,wasAnyoneHome=true;

  const check=()=>{
    const hass=ctx.hass?.();
    if(!hass)return;
    const prefs=loadLockPrefs();
    const parts=findLockParts(ctx.store,ctx.settings||{});
    if(!parts.lock)return;

    const now=Date.now();
    const isDoorOpen=parts.door?.state==='on';
    const isUnlocked=parts.lock.state==='unlocked'||parts.lock.state==='open';
    const isJammed=parts.lock.state==='jammed';

    if(isDoorOpen){
      if(!doorOpenedAt)doorOpenedAt=now;
      const limitMs=prefs.doorOpenValue*(prefs.doorOpenUnit==='sec'?1000:60000);
      if(prefs.doorOpenAlert&&!doorAlertSent&&(now-doorOpenedAt)>=limitMs){
        doorAlertSent=true;
        sendLockAlert(hass,prefs.notifyTargets,'⚠️ Kapı Açık Kaldı',`Kapı ${prefs.doorOpenValue} ${prefs.doorOpenUnit==='sec'?'saniyedir':'dakikadır'} açık!`);
      }
    }else{
      doorOpenedAt=0;doorAlertSent=false;
    }

    if(!isDoorOpen&&isUnlocked){
      if(!unlockedAt)unlockedAt=now;
      const limitMs=prefs.unlockedValue*(prefs.unlockedUnit==='sec'?1000:60000);
      if(prefs.unlockedAlert&&!unlockAlertSent&&(now-unlockedAt)>=limitMs){
        unlockAlertSent=true;
        sendLockAlert(hass,prefs.notifyTargets,'🔓 Kapı Kilitsiz Kaldı',`Kapı ${prefs.unlockedValue} ${prefs.unlockedUnit==='sec'?'saniyedir':'dakikadır'} kilitlenmedi.`);
      }
    }else{
      unlockedAt=0;unlockAlertSent=false;
    }

    if(prefs.lockAlarmAlert&&isJammed&&!lastJammed){
      sendLockAlert(hass,prefs.notifyTargets,'🚨 Kilit Alarmı / Sıkışma','Kilit sıkıştı veya alarm verdi!');
    }
    lastJammed=isJammed;

    const tamperState=parts.tamper?.state||'off';
    if(prefs.keypadTamperAlert&&tamperState==='on'&&lastTamper!=='on'){
      sendLockAlert(hass,prefs.notifyTargets,'🚨 Keypad Kurcalama Uyarısı','Keypad üzerinde kurcalama/zorlama algılandı!');
    }
    lastTamper=tamperState;

    if(prefs.autoLockAway){
      const allP=listRealPersons(ctx.store);
      const tracked=prefs.trackedPersons.length
        ?allP.filter(p=>prefs.trackedPersons.includes(p.entity_id))
        :allP;
      if(tracked.length){
        const anyoneHome=tracked.some(p=>String(p.state||'').toLowerCase()==='home');
        if(wasAnyoneHome&&!anyoneHome){
          if(!isDoorOpen&&parts.lock.state!=='locked'){
            hass.callService('lock','lock',{entity_id:parts.lock.entity_id}).catch(()=>{});
            sendLockAlert(hass,prefs.notifyTargets,'🔒 Otomatik Kilitlendi','Evde kimse kalmadığı için kapı otomatik kilitlendi.');
          }else if(isDoorOpen){
            sendLockAlert(hass,prefs.notifyTargets,'🚨 Acil: Evde Kimse Yok ama Kapı Açık!','Herkes evden çıktı ancak kapı açık görünüyor.');
          }
        }
        wasAnyoneHome=anyoneHome;
      }
    }
  };

  const timer=setInterval(check,10000);
  const onChange=()=>check();
  ctx.store.addEventListener('change',onChange);
  return ()=>{clearInterval(timer);ctx.store.removeEventListener('change',onChange);};
}

function buildDetailedSections(ctx,onCleanup){
  const wrap=el('div',{class:'dl-ext-wrap'});
  let prefs=loadLockPrefs();
  let catFilter='all';
  let dayFilter='today';
  let showAllEvents=false;
  let historyEvents=[];
  let loadingHist=false;

  const statsBox=el('div',{class:'dl-box'});
  const statsGrid=el('div',{class:'dl-stats-grid'});
  statsBox.append(statsGrid);

  const histBox=el('div',{class:'dl-box'});
  const showAllBtn=el('button',{type:'button',class:'dl-link-btn',text:'Tümünü göster (0)'});
  showAllBtn.addEventListener('click',()=>{showAllEvents=!showAllEvents;renderHistory();});
  const catRow=el('div',{class:'dl-pill-row'});
  const dayRow=el('div',{class:'dl-pill-row'});
  const timeline=el('div',{class:'dl-timeline'});
  histBox.append(
    el('div',{class:'dl-box-head'},el('span',{class:'dl-box-title',text:'OLAY GEÇMİŞİ'}),showAllBtn),
    catRow,
    dayRow,
    timeline
  );

  const makePills=(row,items,getCur,onPick)=>{
    const repaint=()=>{
      row.replaceChildren(...items.map(([k,lbl])=>{
        const b=el('button',{type:'button',class:'dl-pill'+(getCur()===k?' is-on':''),text:lbl});
        b.addEventListener('click',()=>{onPick(k);repaint();});
        return b;
      }));
    };
    repaint();
  };

  const renderHistory=()=>{
    const now=new Date();
    const startToday=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    const startYest=startToday-86400000;
    const startWeek=startToday-6*86400000;

    const inDay=historyEvents.filter(ev=>{
      if(dayFilter==='today')return ev.ts>=startToday;
      if(dayFilter==='yesterday')return ev.ts>=startYest&&ev.ts<startToday;
      return ev.ts>=startWeek;
    });

    const doorOpens=inDay.filter(e=>e.kind==='door_open').length;
    const lockUnlocks=inDay.filter(e=>e.kind==='lock_unlock').length;
    const totalOpenSec=inDay.reduce((a,e)=>a+(e.openSec||0),0);

    statsGrid.replaceChildren(
      el('div',{class:'dl-stat-card'},el('b',{text:String(doorOpens)}),el('span',{text:'kapı açılışı'})),
      el('div',{class:'dl-stat-card'},el('b',{text:String(lockUnlocks)}),el('span',{text:'kilit açma'})),
      el('div',{class:'dl-stat-card',style:'grid-column:span 2'},el('b',{text:totalOpenSec>0?fmtDur(totalOpenSec):'0 sn'}),el('span',{text:'açık kalma'}))
    );

    const filtered=inDay.filter(ev=>catFilter==='all'||ev.cat===catFilter);
    showAllBtn.textContent=showAllEvents?`Daralt (${filtered.length})`:`Tümünü göster (${filtered.length})`;
    const shown=showAllEvents?filtered:filtered.slice(0,6);

    if(loadingHist&&!historyEvents.length){
      timeline.replaceChildren(el('div',{class:'dl-empty-msg',text:'Geçmiş yükleniyor…'}));
      return;
    }
    if(!shown.length){
      timeline.replaceChildren(el('div',{class:'dl-empty-msg',text:'Seçili aralıkta kayıt bulunamadı.'}));
      return;
    }

    timeline.replaceChildren(...shown.map(ev=>el('div',{class:'dl-ev-row'},
      el('span',{class:'dl-ev-time',text:fmtHM(ev.ts)}),
      el('span',{class:'dl-ev-ic '+ev.cls,html:SV(IC[ev.ic])}),
      el('div',{class:'dl-ev-txt'},el('b',{text:ev.title}),ev.sub?el('span',{text:ev.sub}):null)
    )));
  };

  makePills(catRow,[['all','Tümü'],['lock','Kilit'],['door','Kapı'],['warn','Uyarılar']],()=>catFilter,k=>{catFilter=k;renderHistory();});
  makePills(dayRow,[['today','Bugün'],['yesterday','Dün'],['week','7 gün']],()=>dayFilter,k=>{dayFilter=k;renderHistory();});

  const fetchHistory=async()=>{
    const hass=ctx.hass?.();
    const parts=findLockParts(ctx.store,ctx.settings||{});
    const ids=[parts.lock?.entity_id,parts.door?.entity_id,parts.tamper?.entity_id].filter(Boolean);
    if(!hass||!ids.length){renderHistory();return;}
    loadingHist=true;renderHistory();
    try{
      const start=new Date(Date.now()-7*86400000).toISOString();
      const res=await hass.callWS({
        type:'history/history_during_period',
        start_time:start,
        end_time:new Date().toISOString(),
        entity_ids:ids,
        minimal_response:true,
        significant_changes_only:true
      });
      const events=[];
      const lockHist=res?.[parts.lock?.entity_id]||[];
      let prevLock='';
      for(const item of lockHist){
        const st=item.s??item.state;
        const ts=item.lu?(item.lu*1000):Date.parse(item.last_changed||item.last_updated);
        if(!st||st===prevLock||!Number.isFinite(ts))continue;
        prevLock=st;
        if(st==='unlocked'||st==='open')events.push({ts,cat:'lock',kind:'lock_unlock',ic:'unlocked',cls:'c-warn',title:'Kilit Açıldı.'});
        else if(st==='locked')events.push({ts,cat:'lock',kind:'lock_lock',ic:'locked',cls:'c-ok',title:'Kilitlendi.'});
        else if(st==='jammed')events.push({ts,cat:'warn',kind:'warn',ic:'jammed',cls:'c-err',title:'Kilitleme Yarıda Kaldı.'});
      }
      const doorHist=res?.[parts.door?.entity_id]||[];
      let prevDoor='',lastOpenTs=0;
      for(const item of doorHist){
        const st=item.s??item.state;
        const ts=item.lu?(item.lu*1000):Date.parse(item.last_changed||item.last_updated);
        if(!st||st===prevDoor||!Number.isFinite(ts))continue;
        prevDoor=st;
        if(st==='on'){
          lastOpenTs=ts;
          events.push({ts,cat:'door',kind:'door_open',ic:'doorOpen',cls:'c-warn',title:'Kapı Açıldı.'});
        }else if(st==='off'){
          const openSec=lastOpenTs?Math.max(1,Math.round((ts-lastOpenTs)/1000)):0;
          lastOpenTs=0;
          events.push({ts,cat:'door',kind:'door_close',ic:'door',cls:'c-ok',title:'Kapı Kapandı.',sub:openSec?`${fmtDur(openSec)} açık kaldı`:'',openSec});
        }
      }
      const tampHist=parts.tamper?(res?.[parts.tamper.entity_id]||[]):[];
      for(const item of tampHist){
        const st=item.s??item.state;
        const ts=item.lu?(item.lu*1000):Date.parse(item.last_changed||item.last_updated);
        if(st==='on'&&Number.isFinite(ts))events.push({ts,cat:'warn',kind:'warn',ic:'jammed',cls:'c-err',title:'Keypad Kurcalama Uyarısı!'});
      }
      events.sort((a,b)=>b.ts-a.ts);
      historyEvents=events;
    }catch{}
    loadingHist=false;
    renderHistory();
  };
  fetchHistory();

  // UYARILAR VE OTOMATİK KİLİT
  const alertsBox=el('div',{class:'dl-box'},
    el('div',{class:'dl-box-head'},
      el('span',{class:'dl-box-title',text:'UYARILAR VE OTOMATİK KİLİT'}),
      el('button',{type:'button',class:'dl-link-btn',text:'⚙️ Kilit merkezi ayarları',onClick:e=>openLockCenterSettings(ctx,null,e.currentTarget)})
    )
  );

  const makeRuleCard=({ic,icCls,title,desc,prefKey,extraBuilder})=>{
    const sw=el('button',{type:'button',class:'dl-switch'+(prefs[prefKey]?' is-on':''),'aria-pressed':String(!!prefs[prefKey])});
    const extraSlot=el('div');
    const syncExtra=()=>{
      sw.classList.toggle('is-on',!!prefs[prefKey]);
      sw.setAttribute('aria-pressed',String(!!prefs[prefKey]));
      if(extraBuilder)extraSlot.hidden=!prefs[prefKey];
    };
    sw.addEventListener('click',()=>{prefs=saveLockPrefs({[prefKey]:!prefs[prefKey]});syncExtra();});
    const card=el('div',{class:'dl-rule-card'},
      el('div',{class:'dl-rule-top'},
        el('div',{class:'dl-rule-ic '+icCls,html:SV(IC[ic])}),
        el('div',{class:'dl-rule-txt'},el('b',{text:title}),el('span',{text:desc})),
        sw
      )
    );
    if(extraBuilder){extraSlot.append(extraBuilder());card.append(extraSlot);}
    syncExtra();
    return card;
  };

  alertsBox.append(makeRuleCard({
    ic:'door',icCls:'ic-amber',
    title:'Kapı açık kalırsa haber ver',
    desc:'Kapı belirlenen süreden uzun açık kalınca telefonlara bildirim gelir; açık kaldıkça hatırlatır.',
    prefKey:'doorOpenAlert',
    extraBuilder:()=>{
      const inp=el('input',{class:'dl-inp',type:'number',min:'1',max:'180',value:String(prefs.doorOpenValue)});
      inp.addEventListener('change',()=>{prefs=saveLockPrefs({doorOpenValue:Math.max(1,Number(inp.value)||5)});});
      const sel=el('select',{class:'dl-sel'},el('option',{value:'min',text:'dakika'}),el('option',{value:'sec',text:'saniye'}));
      sel.value=prefs.doorOpenUnit;
      sel.addEventListener('change',()=>{prefs=saveLockPrefs({doorOpenUnit:sel.value});});
      const testBtn=el('button',{type:'button',class:'dl-test-btn'},el('span',{html:SV(IC.send)}),el('span',{text:'Test'}));
      testBtn.addEventListener('click',async()=>{
        const n=await sendLockAlert(ctx.hass?.(),prefs.notifyTargets,'Test Bildirimi','Kapı açık kalma uyarısı başarıyla test edildi.');
        ctx.toast?.(n?`${n} telefona test bildirimi gönderildi.`:'Bildirim göndermek için aşağıdan telefon seçin.');
      });
      return el('div',{class:'dl-rule-sub'},
        el('span',{class:'dl-rule-sub-lbl',text:'Bu süreden uzun açık kalırsa'}),
        el('div',{class:'dl-rule-inputs'},inp,sel,testBtn)
      );
    }
  }));

  alertsBox.append(makeRuleCard({
    ic:'unlocked',icCls:'ic-indigo',
    title:'Kilitsiz kalırsa haber ver',
    desc:'Kapı kapalı ama kilitlenmemişse belirlenen süre sonunda haber verir.',
    prefKey:'unlockedAlert',
    extraBuilder:()=>{
      const inp=el('input',{class:'dl-inp',type:'number',min:'1',max:'180',value:String(prefs.unlockedValue)});
      inp.addEventListener('change',()=>{prefs=saveLockPrefs({unlockedValue:Math.max(1,Number(inp.value)||10)});});
      const sel=el('select',{class:'dl-sel'},el('option',{value:'min',text:'dakika'}),el('option',{value:'sec',text:'saniye'}));
      sel.value=prefs.unlockedUnit;
      sel.addEventListener('change',()=>{prefs=saveLockPrefs({unlockedUnit:sel.value});});
      return el('div',{class:'dl-rule-sub'},
        el('span',{class:'dl-rule-sub-lbl',text:'Bu süreden uzun kilitsiz kalırsa'}),
        el('div',{class:'dl-rule-inputs',style:'grid-template-columns:1fr 1fr'},inp,sel)
      );
    }
  }));

  alertsBox.append(makeRuleCard({
    ic:'bell',icCls:'ic-rose',
    title:'Kilit alarm çalınca telefona bildir',
    desc:'Kilit, kapı aralık ya da kilitsiz kaldığı için kendi alarmını çaldığında acil bildirim gelir.',
    prefKey:'lockAlarmAlert'
  }));

  alertsBox.append(makeRuleCard({
    ic:'keypad',icCls:'ic-red',
    title:'Keypad kurcalanırsa haber ver',
    desc:'Keypad kurcalama, zorlama veya kilitleme alarmı verdiğinde telefonlara acil bildirim gelir.',
    prefKey:'keypadTamperAlert'
  }));

  alertsBox.append(makeRuleCard({
    ic:'homeLock',icCls:'ic-green',
    title:'Evde kimse yoksa otomatik kilitle',
    desc:'Seçili kişilerin hepsi evden çıkınca kapı kapalıysa kilitlenir; kapı açıksa acil bildirim gelir.',
    prefKey:'autoLockAway'
  }));

  // BİLDİRİM GİDECEK TELEFONLAR
  const phonesBox=el('div',{class:'dl-box'},
    el('div',{class:'dl-box-head'},el('span',{class:'dl-box-title',text:'BİLDİRİM GİDECEK TELEFONLAR'}))
  );
  const phonesList=el('div',{class:'dl-target-list'});
  const renderPhones=()=>{
    const devices=listNotifyDevices(ctx.hass?.());
    if(!devices.length){
      phonesList.replaceChildren(el('div',{class:'dl-empty-msg',text:'Home Assistant\'ta kayıtlı mobile_app bildirim cihazı bulunamadı.'}));
      return;
    }
    phonesList.replaceChildren(...devices.map(d=>{
      const sel=prefs.notifyTargets.includes(d.service);
      const row=el('button',{type:'button',class:'dl-target-row'+(sel?' is-sel':'')},
        el('div',{class:'dl-target-ic',html:SV(IC.phone)}),
        el('div',{class:'dl-target-txt'},el('b',{text:d.label}),el('span',{text:sel?'Bildirim alır':'Bildirim kapalı'})),
        el('span',{class:'dl-check',html:SV(IC.check)})
      );
      row.addEventListener('click',()=>{
        const set=new Set(prefs.notifyTargets);
        if(set.has(d.service))set.delete(d.service);else set.add(d.service);
        prefs=saveLockPrefs({notifyTargets:[...set]});
        renderPhones();
      });
      return row;
    }));
  };
  renderPhones();
  phonesBox.append(phonesList);

  // TAKİP EDİLEN KİŞİLER
  const peopleBox=el('div',{class:'dl-box'},
    el('div',{class:'dl-box-head'},el('span',{class:'dl-box-title',text:'OTOMATİK KİLİT İÇİN TAKİP EDİLEN KİŞİLER'}))
  );
  const peopleList=el('div',{class:'dl-target-list'});
  const renderPeople=()=>{
    const persons=listRealPersons(ctx.store);
    if(!persons.length){
      peopleList.replaceChildren(el('div',{class:'dl-empty-msg',text:'Kayıtlı kişi bulunamadı.'}));
      return;
    }
    peopleList.replaceChildren(...persons.map(p=>{
      const name=p.attributes?.friendly_name||p.entity_id.split('.')[1];
      const pic=p.attributes?.entity_picture;
      const isHome=String(p.state||'').toLowerCase()==='home';
      const sel=prefs.trackedPersons.includes(p.entity_id);
      const row=el('button',{type:'button',class:'dl-target-row'+(sel?' is-sel':'')},
        el('div',{class:'dl-target-ic'},pic?el('img',{src:pic,alt:name}):el('span',{html:SV(IC.person)})),
        el('div',{class:'dl-target-txt'},
          el('b',{text:name}),
          el('span',{text:`${isHome?'Evde':(p.state==='not_home'?'Dışarıda':p.state)} · ${sel?'Otomatik kilitte takip edilir':'Takip edilmiyor'}`})
        ),
        el('span',{class:'dl-check',html:SV(IC.check)})
      );
      row.addEventListener('click',()=>{
        const set=new Set(prefs.trackedPersons);
        if(set.has(p.entity_id))set.delete(p.entity_id);else set.add(p.entity_id);
        prefs=saveLockPrefs({trackedPersons:[...set]});
        renderPeople();
      });
      return row;
    }));
  };
  renderPeople();
  peopleBox.append(peopleList);

  wrap.append(statsBox,histBox,alertsBox,phonesBox,peopleBox);
  return wrap;
}

function lockBody(ctx,onCleanup,panelNode,opts={}){
  // Büyük dairesel kilit halkası (kilit1.jpg)
  const heroBtn=el('button',{type:'button',class:'dl-hero-btn'});
  heroBtn.innerHTML='<svg class="ring" viewBox="0 0 136 136"><circle class="tr" cx="68" cy="68" r="62"/><circle class="ar" cx="68" cy="68" r="62"/></svg><span class="dl-hero-core"></span>';
  const heroCore=heroBtn.querySelector('.dl-hero-core');

  const statusTitle=el('div',{class:'dl-status-title',text:'Kilitli Değil'});
  const statusSub=el('div',{class:'dl-status-sub',text:'Kilitlemek için basılı tutun'});
  const statusWrap=el('div',{class:'dl-status-wrap'},statusTitle,statusSub);

  const buildSlider=(cls,icSvg,titleText,subText,onFire)=>{
    const fill=el('div',{class:'dl-slide-fill'});
    const thumb=el('div',{class:'dl-slide-thumb',html:SV(icSvg)});
    const tBold=el('b',{text:titleText});
    const tSub=el('span',{text:subText});
    const txt=el('div',{class:'dl-slide-txt'},tBold,tSub);
    const chev=el('div',{class:'dl-slide-chev',html:SV(IC.chevronR)});
    const track=el('div',{class:'dl-slide-track '+cls,role:'button',tabIndex:0},fill,thumb,txt,chev);
    let sx=0,mx=0,dx=0,drg=false,ht=0,fired=false;
    const rst=()=>{drg=false;dx=0;clearTimeout(ht);ht=0;track.classList.remove('is-dragging');thumb.style.transform='translateX(0px)';fill.style.width='0px';};
    track.addEventListener('pointerdown',e=>{
      if(e.button>0)return;
      mx=Math.max(40,track.getBoundingClientRect().width-60);
      sx=e.clientX;dx=0;drg=true;fired=false;
      track.classList.add('is-dragging');
      try{track.setPointerCapture(e.pointerId);}catch{}
      vibrate(8);
      ht=setTimeout(()=>{if(!drg||dx>18)return;fired=true;vibrate([18,40,18]);onFire();rst();},HOLD_MS);
    });
    track.addEventListener('pointermove',e=>{
      if(!drg)return;
      dx=Math.max(0,Math.min(mx,e.clientX-sx));
      if(dx>14){clearTimeout(ht);ht=0;}
      thumb.style.transform=`translateX(${dx}px)`;
      fill.style.width=`${dx+54}px`;
      if(dx>=mx*0.62&&!fired){fired=true;vibrate([18,35,18]);onFire();rst();}
    });
    for(const ev of ['pointerup','pointercancel']){
      track.addEventListener(ev,()=>{if(drg&&!fired&&dx>10)showHint('Sonuna kadar sağa kaydırın');rst();});
    }
    track.addEventListener('contextmenu',e=>e.preventDefault());
    return {track,thumb,tBold,tSub,cleanup:()=>clearTimeout(ht)};
  };

  // 1. Sürgü: Kilitle / Kilidi Aç
  const lockSlider=buildSlider('is-lock-slider',IC.locked,'Kilitle','Sağa kaydırarak kilitle',()=>{
    const cur=stateOf(parts.lock);
    call(cur==='locked'?'unlock':'lock');
  });
  // 2. Sürgü: Kapıyı Aç (Dili Çek)
  const latchSlider=buildSlider('',IC.doorOpen,'Kapıyı aç (Dili çek)','Mandalı çekmek için sağa kaydır',()=>triggerLatchOpen());
  const slideTrack=latchSlider.track;
  const slidersStack=el('div',{class:'dl-sliders-stack'},lockSlider.track,latchSlider.track);

  const hint=el('div',{class:'dl-hint',role:'status'});
  const live=el('span',{class:'dl-sr','aria-live':'polite'});
  const mini=el('div',{class:'dl-mini'});

  let parts={},hintTimer=0,lastKey='',lastTapTs=0;
  const showHint=t=>{clearTimeout(hintTimer);hint.textContent=t;hintTimer=setTimeout(()=>{hint.textContent='';},2600);};

  const call=async service=>{
    const id=parts.lock?.entity_id||'lock.lock_ultra_02';
    body?.classList.add('dl-busy');
    try{
      await ctx.hass().callService('lock',service,{entity_id:id});
      showHint(service==='open'?'Kapı mandalı çekiliyor…':service==='unlock'?'Kilit açma komutu gönderildi':'Kilitleme komutu gönderildi');
    }catch(e){
      ctx.toast?.(e?.message||'Kilit komutu gönderilemedi.');
      body.repaint();
    }
    setTimeout(()=>{if(body.isConnected)body.repaint();},5500);
  };

  const triggerLatchOpen=async()=>{
    const prefs=loadLockPrefs();
    const hass=ctx.hass?.();
    if(!hass)return;
    if(prefs.openDoorEntity){
      const eid=prefs.openDoorEntity;
      const dom=eid.split('.')[0];
      const srv=dom==='button'?'press':'turn_on';
      try{
        await hass.callService(dom,srv,{entity_id:eid});
        showHint('Kapı otomatiği tetiklendi');
        ctx.toast?.('Kapı otomatiği tetiklendi');
      }catch(e){
        ctx.toast?.(e?.message||'Kapı otomatiği çalıştırılamadı');
      }
      return;
    }
    const lock=parts.lock;
    const id=lock?.entity_id||'lock.lock_ultra_02';
    const canOpen=!!(Number(lock?.attributes?.supported_features)&1);
    body?.classList.add('dl-busy');
    if(canOpen){
      try{
        await hass.callService('lock','open',{entity_id:id});
        showHint('Kapı açılıyor (mandal çekildi)');
        setTimeout(()=>{if(body.isConnected)body.repaint();},5000);
        return;
      }catch{}
    }
    // lock.open desteklenmiyor veya hata verdiyse lock.unlock ile aç
    try{
      await hass.callService('lock','unlock',{entity_id:id});
      showHint('Kapı kilidi açıldı');
    }catch(e){
      ctx.toast?.(e?.message||'Kapı açma komutu gönderilemedi');
    }
    setTimeout(()=>{if(body.isConnected)body.repaint();},5000);
  };

  const triggerPrimaryAction=()=>{
    const prefs=loadLockPrefs();
    const cur=stateOf(parts.lock);
    if(cur==='locked'){
      if(prefs.unlockBehavior==='open')triggerLatchOpen();
      else call('unlock');
    }else{
      call('lock');
    }
  };

  // Merkez halka etkileşimi: Kilit onayı (hold / tap / double)
  let holdTimer=0,holdFired=false;
  heroBtn.addEventListener('pointerdown',e=>{
    if(heroBtn.disabled||e.button>0)return;
    const mode=loadLockPrefs().confirmMode||'hold';
    if(mode!=='hold')return;
    holdFired=false;
    heroBtn.classList.add('is-holding');
    vibrate(8);
    holdTimer=setTimeout(()=>{
      holdTimer=0;
      holdFired=true;
      heroBtn.classList.remove('is-holding');
      vibrate([16,40,16]);
      triggerPrimaryAction();
    },HOLD_MS);
  });
  const clearHold=()=>{
    if(!holdTimer)return;
    clearTimeout(holdTimer);
    holdTimer=0;
    heroBtn.classList.remove('is-holding');
  };
  for(const ev of ['pointerup','pointerleave','pointercancel'])heroBtn.addEventListener(ev,clearHold);
  heroBtn.addEventListener('click',e=>{
    e.preventDefault();
    if(heroBtn.disabled)return;
    const mode=loadLockPrefs().confirmMode||'hold';
    if(mode==='hold'){
      if(holdFired){holdFired=false;return;}
      showHint('İşlem için halkaya basılı tutun');
      return;
    }
    if(mode==='double'){
      const now=Date.now();
      if(now-lastTapTs<450){
        lastTapTs=0;
        vibrate(14);
        triggerPrimaryAction();
      }else{
        lastTapTs=now;
        showHint('Onaylamak için bir kez daha dokunun');
      }
      return;
    }
    vibrate(12);
    triggerPrimaryAction();
  });
  heroBtn.addEventListener('contextmenu',e=>e.preventDefault());



  let moreBtn=null;
  if(!opts.detailed&&typeof opts.onOpenDetails==='function'){
    moreBtn=el('button',{type:'button',class:'dl-more-btn',onClick:()=>opts.onOpenDetails()},
      el('span',{html:SV(IC.sliders)}),
      el('span',{text:'Olay Geçmişi, Uyarılar ve Kişiler'})
    );
  }

  const body=el('div',{class:'dl'},el('style',{text:CSS}),heroBtn,statusWrap,slidersStack,moreBtn,hint,live);
  body.mini=mini;

  const mb=(ic,text,cls='',title='')=>{
    const c=el('span',{class:'dl-mb '+cls,title:title||text});
    if(ic)c.innerHTML=SV(IC[ic]);
    c.append(text);
    return c;
  };

  body.paint=()=>{
    const prefs=loadLockPrefs();
    parts=findLockParts(ctx.store,ctx.settings||{});
    const lock=parts.lock;
    if(!lock)return null;
    const key=stateOf(lock),m=STATE[key];
    const doorOpen=parts.door?.state==='on';

    const activeColor=doorOpen?'#ef4444':(key==='locked'?'#22c55e':m.c);
    body.style.setProperty('--dl-c',activeColor);
    body.classList.toggle('dl-busy',!!m.busy);
    if(panelNode){
      panelNode.style.setProperty('--dl-c',activeColor);
      panelNode.classList.toggle('is-door-open',doorOpen);
    }

    heroBtn.disabled=!!m.off;
    heroCore.innerHTML=SV(IC.lockUltra);
    heroCore.classList.toggle('is-locked',key==='locked');
    heroCore.classList.toggle('is-unlocked',key!=='locked');
    lockSlider.tBold.textContent=key==='locked'?'Kilidi aç':'Kilitle';
    lockSlider.tSub.textContent=key==='locked'?'Kilidi açmak için sağa kaydır':'Kilitlemek için sağa kaydır';
    lockSlider.thumb.innerHTML=SV(key==='locked'?IC.unlocked:IC.locked);
    statusTitle.textContent=doorOpen?'Kapı Açık!':m.t;

    const actionVerb=key==='locked'?'Açmak':'Kilitlemek';
    const modeHint=prefs.confirmMode==='tap'?'dokunun':prefs.confirmMode==='double'?'çift dokunun':'basılı tutun';
    statusSub.textContent=m.busy?'İşlem yapılıyor…':`${actionVerb} için ${modeHint}`;

    // Kapıyı aç kaydırma çubuğu ayara göre görünür
    slideTrack.hidden=!prefs.showOpenDoorBtn;

    // Sağ üst rozetler + ⚙️ Kilit Merkezi Ayarları butonu
    const want=new Set(badgesOf(ctx)),list=[];
    const lv=Number(parts.battery?.state);
    if(want.has('battery')&&parts.battery&&Number.isFinite(lv)){
      const v=Math.max(0,Math.min(100,Math.round(lv)));
      const b=mb('','%'+v,v<20?'is-low is-warn':'','Kilit pili %'+v);
      const bt=el('i',{class:'bt',style:'--lv:'+(v/100)});
      b.prepend(bt);
      list.push(b);
    }
    if(want.has('door')&&parts.door){
      list.push(mb(doorOpen?'doorOpen':'door',doorOpen?'Açık':'Kapalı',doorOpen?'is-warn':'is-ok',doorOpen?'Kapı kanadı açık':'Kapı kapalı'));
    }
    if(want.has('bell')&&parts.bell&&Date.parse(parts.bell.state)){
      list.push(mb('bell',ago(parts.bell.state),'','Son zil '+ago(parts.bell.state)));
    }else if(lock.last_changed&&!m.busy){
      list.push(mb('bell',ago(lock.last_changed),'','Son işlem '+ago(lock.last_changed)));
    }
    const gearBtn=el('button',{
      type:'button',
      class:'dl-gear-btn',
      title:'Kilit merkezi ayarları',
      html:SV(IC.gear),
      onClick:e=>{e.stopPropagation();openLockCenterSettings(ctx,()=>body.repaint(),panelNode||body);}
    });
    list.push(gearBtn);
    mini.replaceChildren(...list);

    if(lastKey&&lastKey!==key&&!m.busy)live.textContent=`${lockName(ctx.settings,lock)} ${m.t}`;
    lastKey=key;
    return {lock,key,doorOpen};
  };

  body.repaint=body.paint;
  let deb=0;
  const onChange=e=>{
    const ch=e.detail?.changed;
    if(!ch||[parts.lock,parts.door,parts.battery,parts.bell].some(s=>s&&ch.includes(s.entity_id))||ch.some(id=>id.startsWith('lock.')||id==='binary_sensor.celik_kapi_kapi')){
      clearTimeout(deb);
      deb=setTimeout(()=>body.repaint(),350);
    }
  };
  ctx.store.addEventListener('change',onChange);
  const tick=setInterval(()=>{if(body.isConnected&&!heroBtn.classList.contains('is-holding'))body.repaint();},60000);
  onCleanup?.(()=>{ctx.store.removeEventListener('change',onChange);clearInterval(tick);clearTimeout(hintTimer);clearTimeout(deb);lockSlider.cleanup();latchSlider.cleanup();});
  return body;
}

export function doorLockCard(ctx,onCleanup,opts={}){
  const h3=el('h3',{text:'Çelik Kapı'});
  const headIcon=el('span',{class:'hl-card__ic',html:SV(IC.locked)});
  const node=el('section',{class:'hl-card door-lock-panel'});
  const body=lockBody(ctx,onCleanup,node,opts);
  const head=el('div',{class:'hl-card__head'},headIcon,h3,body.mini);
  const empty=el('div',{class:'hl-empty',text:'Kilit bulunamadı. Ayarlardan bir kilit seçin.'});
  node.append(head,el('div',{class:'hl-card__body'},body));

  body.repaint=()=>{
    const r=body.paint();
    empty.hidden=!!r;
    body.hidden=!r;
    if(!empty.isConnected)node.querySelector('.hl-card__body').append(empty);
    if(!r)return;
    node.dataset.state=r.key;
    h3.textContent=lockName(ctx.settings,r.lock);
  };
  node.refresh=body.repaint;
  body.repaint();

  if(opts.detailed){
    const outer=el('div',{class:'dl-detailed-root'},node,buildDetailedSections(ctx,onCleanup));
    outer.refresh=body.repaint;
    return outer;
  }
  return node;
}

export function lockSettingsSections(ctx,onCleanup){
  return el('div',{class:'dl-settings-host'},el('style',{text:CSS}),buildDetailedSections(ctx,onCleanup));
}
