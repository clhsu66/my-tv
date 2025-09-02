// src/components/OldTelevision.jsx
import React, { useEffect, useRef, useState } from "react";

/** OldTelevision — Console style (classic faux-wood pattern)
 * - Faux-wood cabinet via CSS repeating-linear-gradient (no external image)
 * - Faux side speakers (woven cloth)
 * - 4:3 CRT screen, static snow (visual + hiss), channel flash
 * - Power-off fade + CRT dot collapse
 * - Classic TV channels from Internet Archive (smallest MP4 auto-selected & cached)
 * - Volume & Channel knobs (drag + keyboard)
 */

const CHANNELS = [
  { number: 2,  name: "Bonanza — Showdown (1960s)",         ia: "Bonanza-Showdown" },
  { number: 3,  name: "Bonanza — Badge Without Honor",      ia: "Bonanza_-_Badge_Without_Honor" },
  { number: 4,  name: "Dragnet — The Big Lamp (1952)",      ia: "DragnetTheBigLamp" },
  { number: 5,  name: "Dragnet — The Big Family (1955)",    ia: "dragnet_the_big_family_new_complete_episode_youtube_67_171_158" },
  { number: 6,  name: "The Lucy Show — Ringa-Ding Ring",    ia: "TLS_Lucy_And_The_RingaDing_Ring" },
  { number: 7,  name: "The Lucy Show — Meets Robert Goulet",ia: "TLS_Lucy_Meets_Robert_Goulet" },
  { number: 8,  name: "Night of the Living Dead (1968)",    ia: "night-of-the-living-dead-1968_202110" },
  { number: 9,  name: "Night of the Living Dead (HD)",      ia: "NightOfTheLivingDeadHD" },
  { number: 10, name: "Bonanza PD Pack",                    ia: "bonanzapd" },
  { number: 11, name: "Dragnet (1951) Pack",                ia: "Dragnet1951" },
  { number: 12, name: "The Lucy Show (Collection)",         ia: "the-lucy-show" },
];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ---------------- Wood panel (CSS faux-wood pattern) ---------------- */
function WoodPanel({ className = "", radius = 24, children, insetShadow = true }) {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        borderRadius: radius,
        // Base: diagonal banded “wood” in warm browns
        background: `
          linear-gradient(180deg, rgba(0,0,0,0.18), rgba(0,0,0,0.08)),
          repeating-linear-gradient(
            25deg,
            #7a4c25 0px, #7a4c25 12px,
            #6e431f 12px, #6e431f 24px,
            #633b1b 24px, #633b1b 36px,
            #5a3518 36px, #5a3518 48px
          )
        `,
        boxShadow:
          "0 22px 40px rgba(0,0,0,0.45)," +
          (insetShadow ? "inset 0 1px 0 rgba(255,255,255,0.15), inset 0 -2px 0 rgba(0,0,0,0.35)" : ""),
      }}
    >
      {/* Gentle varnish sheen */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(120% 140% at 50% -10%, rgba(255,220,120,0.06), rgba(0,0,0,0) 55%)",
        }}
      />
      {/* Edge bevel */}
      <div className="absolute inset-0 ring-1 ring-black/35 pointer-events-none" style={{ borderRadius: radius }} />
      {children}
    </div>
  );
}

/* ---------------- Speaker grille ---------------- */
function SpeakerGrille() {
  return (
    <div
      className="h-full w-full rounded-[14px] border border-[#4b301a] relative overflow-hidden"
      style={{
        background: `
          radial-gradient(circle at 20% 20%, rgba(255,255,255,0.06), rgba(0,0,0,0.12)),
          linear-gradient(180deg, #5b422f, #4b3728)
        `,
        boxShadow:
          "inset 0 0 0 1px rgba(255,255,255,0.06), inset 0 12px 18px rgba(0,0,0,0.35)",
      }}
    >
      {/* woven cloth */}
      <div
        className="absolute inset-0 opacity-70 mix-blend-multiply"
        style={{
          background: `
            repeating-linear-gradient(0deg,  rgba(30,20,12,0.35) 0 3px, transparent 3px 6px),
            repeating-linear-gradient(90deg, rgba(30,20,12,0.35) 0 3px, transparent 3px 6px)
          `,
        }}
      />
      {/* subtle studs */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          background:
            "radial-gradient(circle at 8% 12%, rgba(0,0,0,0.4) 0 2px, transparent 3px) repeat",
          backgroundSize: "22px 22px",
        }}
      />
      {/* edge bevel */}
      <div className="absolute inset-0 ring-1 ring-black/40 rounded-[14px] pointer-events-none" />
    </div>
  );
}

/* ---------------- Static Snow (visual) ---------------- */
function StaticSnow({ visible, burst = 0 }) {
  const canvasRef = useRef(null);
  const resize = () => {
    const c = canvasRef.current; if (!c) return;
    const rect = c.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(1, Math.floor(rect.width * dpr)); c.height = Math.max(1, Math.floor(rect.height * dpr));
  };
  useEffect(() => {
    resize(); const ro = new ResizeObserver(resize);
    if (canvasRef.current?.parentElement) ro.observe(canvasRef.current.parentElement);
    window.addEventListener("resize", resize);
    return () => { ro.disconnect(); window.removeEventListener("resize", resize); };
  }, []);
  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext("2d", { alpha: true, desynchronized: true });
    let raf;
    const draw = () => {
      const { width: W, height: H } = c; if (!W || !H) { raf = requestAnimationFrame(draw); return; }
      const scale = 0.5, w = Math.max(1, (W * scale) | 0), h = Math.max(1, (H * scale) | 0);
      const image = ctx.createImageData(w, h); const data = image.data; const boost = 1 + burst * 0.9;
      for (let i = 0; i < data.length; i += 4) {
        let v = (Math.random() * 255) | 0; v = Math.max(0, Math.min(255, v * boost));
        data[i]=v; data[i+1]=v; data[i+2]=v; data[i+3]=235;
      }
      const off = document.createElement("canvas"); off.width = w; off.height = h; off.getContext("2d").putImageData(image,0,0);
      ctx.save(); ctx.clearRect(0,0,W,H); ctx.imageSmoothingEnabled = false; ctx.drawImage(off,0,0,W,H);
      ctx.globalAlpha = 0.12 + burst * 0.05; ctx.fillStyle = "#000";
      for (let y = 0; y < H; y += 4) ctx.fillRect(0,y,W,2);
      ctx.globalAlpha = 1;
      const t = performance.now() / (800 - burst * 300); const bandY = ((Math.sin(t) + 1) / 2) * H; const bandH = H * (0.08 + burst * 0.03);
      const grd = ctx.createLinearGradient(0, bandY - bandH / 2, 0, bandY + bandH / 2);
      grd.addColorStop(0,"rgba(255,255,255,0)"); grd.addColorStop(0.5,`rgba(255,255,255,${0.06 + burst * 0.08})`); grd.addColorStop(1,"rgba(255,255,255,0)");
      ctx.fillStyle = grd; ctx.fillRect(0, bandY - bandH / 2, W, bandH);
      const vg = ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.45, W/2,H/2,Math.min(W,H)*0.7);
      vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(0,0,0,0.28)"); ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);
      if (burst > 0.02) { ctx.globalAlpha = burst * 0.22; ctx.fillStyle="#fff"; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1; }
      ctx.restore(); raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [burst]);
  return <div className="absolute inset-0 z-10 transition-opacity duration-120 ease-out" style={{ opacity: visible ? 1 : 0 }}><canvas ref={canvasRef} className="w-full h-full block" /></div>;
}

/* ---------------- CRT Dot Collapse (power-off) ---------------- */
function DotCollapse() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const c = canvasRef.current, ctx = c.getContext("2d"); let raf; let start = performance.now();
    const DURATION = 900;
    const draw = () => {
      const now = performance.now(); const t = Math.min(1, (now - start) / DURATION);
      const W = c.width, H = c.height; ctx.clearRect(0,0,W,H);
      const p = t < 0.6 ? t/0.6 : (t-0.6)/0.4;
      const baseAlpha = t < 0.6 ? 1 : 1 - p * 0.6; const glowAlpha = Math.max(0, baseAlpha);
      ctx.save(); ctx.translate(W/2, H/2);
      if (t < 0.6) {
        const h = H * (1 - p) * 0.9 + 2; ctx.fillStyle = `rgba(255,255,255,${0.9*glowAlpha})`; ctx.fillRect(-W/2, -h/2, W, h);
        for (let i=0;i<3;i++){ const a=(0.25-i*0.07)*glowAlpha; if(a<=0)continue; ctx.fillStyle=`rgba(255,255,255,${a})`; ctx.fillRect(-W/2, -h/2-(i+1)*2, W, (i+1)*4+h); }
      } else {
        const dotP = p; const w = Math.max(2, W * (1 - dotP) * 0.1); const r = Math.max(1.5, 12 * (1 - dotP)); const a = Math.max(0, 0.9 * (1 - dotP));
        ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(-w/2, -1, w, 2);
        const grd = ctx.createRadialGradient(0,0,0,0,0,r*3); grd.addColorStop(0,`rgba(255,255,255,${a})`); grd.addColorStop(1,"rgba(255,255,255,0)");
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(0,0,r*3,0,Math.PI*2); ctx.fill();
      }
      ctx.restore(); if (t < 1) raf = requestAnimationFrame(draw);
    };
    const resize = () => { const rect = c.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio||1,2); c.width = Math.max(1, Math.floor(rect.width*dpr)); c.height = Math.max(1, Math.floor(rect.height*dpr)); };
    resize(); window.addEventListener("resize", resize); raf = requestAnimationFrame(draw);
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(raf); };
  }, []);
  return <div className="absolute inset-0 z-30 pointer-events-none"><canvas ref={canvasRef} className="w-full h-full block" /></div>;
}

/* ---------------- Main TV ---------------- */
export default function OldTelevision() {
  const [power, setPower] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const [channelIdx, setChannelIdx] = useState(1);
  const channel = CHANNELS[channelIdx];

  const videoRef = useRef(null);
  const [videoSrc, setVideoSrc] = useState("");
  // poster for the current channel (Internet Archive service image)
  const [poster, setPoster] = useState("");
  const [hasSignal, setHasSignal] = useState(false);
  const [isResolving, setIsResolving] = useState(false);

  // Ephemeral static window
  const STATIC_MIN_MS = 60;
  const STATIC_MAX_MS = 380;
  const [forceHideStatic, setForceHideStatic] = useState(false);
  const staticMinTimer = useRef(null);
  const staticMaxTimer = useRef(null);

  // Cache for IA URLs
  const urlCacheRef = useRef(new Map());

  // CRT shutdown dot
  const [showDotCollapse, setShowDotCollapse] = useState(false);
  const [dotKey, setDotKey] = useState(0);

  // Channel flash
  const [flash, setFlash] = useState(0);
  const flashRaf = useRef(null);

  const clampVol = (v) => Math.min(1, Math.max(0, v));
  const showStatic = power && !forceHideStatic && (!hasSignal || isResolving);

  /* ---- WebAudio hiss ---- */
  const audioCtxRef = useRef(null);
  const noiseRef = useRef(null);
  function createNoiseNodes(ctx) {
    const seconds = 2;
    const buffer = ctx.createBuffer(1, seconds * ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 3500; filter.Q.value = 0.8;
    const gain = ctx.createGain(); gain.gain.value = 0;
    source.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    return { source, filter, gain };
  }
  const ensureGraph = () => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return; audioCtxRef.current = new Ctx();
    }
    if (!noiseRef.current) { const n = createNoiseNodes(audioCtxRef.current); n.source.start(); noiseRef.current = n; }
  };
  const hissLevelForVolume = (v) => Math.max(0.12, v) * 0.85;
  const hissOn  = () => { const ctx = audioCtxRef.current; if (!ctx || !noiseRef.current) return; const g = noiseRef.current.gain.gain; g.setTargetAtTime(hissLevelForVolume(volume), ctx.currentTime, 0.05); noiseRef.current.filter.frequency.value = 3000 + Math.random()*1200; };
  const hissOff = () => { const ctx = audioCtxRef.current; if (!ctx || !noiseRef.current) return; noiseRef.current.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.04); };
  const muteImmediately = () => { const ctx = audioCtxRef.current; if (ctx && noiseRef.current) { try { noiseRef.current.gain.gain.setValueAtTime(0, ctx.currentTime); } catch {} } };

  /* ---- Power lifecycle ---- */
  useEffect(() => {
    if (!power) {
      setShowDotCollapse(true); setDotKey((k) => k + 1);
      muteImmediately(); audioCtxRef.current?.suspend().catch(() => {});
      try { videoRef.current?.pause(); } catch {}
      setHasSignal(false);
      const t = setTimeout(() => setShowDotCollapse(false), 1100);
      return () => clearTimeout(t);
    }
    if (showStatic) {
      ensureGraph();
      const resume = audioCtxRef.current?.state === "suspended"
        ? audioCtxRef.current.resume().then(hissOn)
        : Promise.resolve(hissOn());
      resume.catch(() => {});
    } else {
      hissOff();
    }
  }, [power, showStatic]);
  useEffect(() => { if (power && showStatic) hissOn(); }, [volume]);

  /* ---- Channel flash ---- */
  const triggerFlash = () => {
    setFlash(1); cancelAnimationFrame(flashRaf.current);
    const start = performance.now(), dur = 150;
    const tick = (t) => { const k = Math.min(1, (t - start) / dur); setFlash(1 - k); if (k < 1) flashRaf.current = requestAnimationFrame(tick); };
    flashRaf.current = requestAnimationFrame(tick);
  };

  /* ---- IA resolve (cached, smallest MP4) ---- */
  const resolveArchiveVideo = async (identifier) => {
    try {
      const cached = urlCacheRef.current.get(identifier);
      if (cached) return cached;
      setPoster(`https://archive.org/services/img/${identifier}`);
      const r = await fetch(`https://archive.org/metadata/${identifier}`);
      if (!r.ok) throw new Error("metadata fetch failed");
      const meta = await r.json(); const files = meta?.files || [];
      const mp4s = files.filter(f => (f.name||"").toLowerCase().endsWith(".mp4"))
                        .sort((a,b) => (a.size||0) - (b.size||0));
      const mp4 = mp4s[0] || files.find(f => (f.format||"").toUpperCase().includes("MPEG4"));
      if (!mp4) throw new Error("no mp4");
      const url = `https://archive.org/download/${identifier}/${mp4.name}`;
      urlCacheRef.current.set(identifier, url);
      return url;
    } catch(e) {
      console.warn("IA resolve failed:", e);
      return "";
    }
  };

  /* ---- Channel change → brief static window ---- */
  useEffect(() => {
    let cancelled = false;
    const v = videoRef.current; if (v) { try { v.pause(); } catch {} v.muted = true; }
    setHasSignal(false); setForceHideStatic(false); setIsResolving(false);
    clearTimeout(staticMinTimer.current); clearTimeout(staticMaxTimer.current);
    staticMinTimer.current = setTimeout(() => { if (!cancelled) setIsResolving(true); }, STATIC_MIN_MS);
    staticMaxTimer.current = setTimeout(() => { if (cancelled) return; setIsResolving(false); setForceHideStatic(true); hissOff(); }, STATIC_MAX_MS);
    (async () => {
      const url = await resolveArchiveVideo(CHANNELS[channelIdx].ia);
      if (cancelled) return;
      setVideoSrc(url || ""); triggerFlash();
    })();
    return () => { cancelled = true; clearTimeout(staticMinTimer.current); clearTimeout(staticMaxTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelIdx]);

  /* ---- Video events ---- */
  useEffect(() => {
    const v = videoRef.current; if (!v) return;
    v.volume = clampVol(volume); v.muted = !power;
    const onCanPlay = () => { try { v.play(); } catch {} };
    const onPlaying = () => { setHasSignal(true); setIsResolving(false); setForceHideStatic(true); hissOff(); };
    const onError   = () => { setHasSignal(false); };
    const onEnded   = () => { setHasSignal(false); };
    v.addEventListener("canplay", onCanPlay);
    v.addEventListener("playing", onPlaying);
    v.addEventListener("error", onError);
    v.addEventListener("ended", onEnded);
    let safety; if (videoSrc) safety = setTimeout(() => { if (v.readyState < 3) setHasSignal(false); }, 1500);
    return () => { clearTimeout(safety); v.removeEventListener("canplay", onCanPlay); v.removeEventListener("playing", onPlaying); v.removeEventListener("error", onError); v.removeEventListener("ended", onEnded); };
  }, [videoSrc, power, volume]);

  /* ---- Knobs & keyboard ---- */
  const VOL_MIN_DEG = -135, VOL_MAX_DEG = 135;
  const CH_MIN_DEG  = -135, CH_MAX_DEG  = 135;
  const volToDeg = (v) => VOL_MIN_DEG + v * (VOL_MAX_DEG - VOL_MIN_DEG);
  const degToVol = (deg) => clamp((deg - VOL_MIN_DEG) / (VOL_MAX_DEG - VOL_MIN_DEG), 0, 1);
  const stepCount = CHANNELS.length - 1;
  const chIdxToDeg = (idx) => CH_MIN_DEG + (idx / stepCount) * (CH_MAX_DEG - CH_MIN_DEG);
  const degToChIdx = (deg) => { const t = (deg - CH_MIN_DEG) / (CH_MAX_DEG - CH_MIN_DEG); return clamp(Math.round(t * stepCount), 0, stepCount); };
  const volumeDeg = volToDeg(volume);
  const channelDeg = chIdxToDeg(channelIdx);

  const dragRef = useRef(null);
  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current || !power) return;
      const { type } = dragRef.current;
      const rotor = document.querySelector(`[data-rotor='${type}']`);
      if (!rotor) return;
      const r = rotor.getBoundingClientRect();
      const cx = r.left + r.width/2, cy = r.top + r.height/2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90; if (deg > 180) deg -= 360;
      if (type === "vol") { const c = clamp(deg, VOL_MIN_DEG, VOL_MAX_DEG); setVolume(Number(degToVol(c).toFixed(2))); }
      else { const c = clamp(deg, CH_MIN_DEG, CH_MAX_DEG); setChannelIdx(degToChIdx(c)); }
    };
    const onUp = () => (dragRef.current = null);
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
    return () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
  }, [power, stepCount]);

  useEffect(() => {
    const onKey = (e) => {
      if (!power) return;
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault(); const delta = (e.shiftKey ? 0.15 : 0.05) * (e.key === "ArrowUp" ? 1 : -1);
        setVolume((v) => clampVol(Number((v + delta).toFixed(2))));
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault(); setChannelIdx((i) => clamp(i + (e.key === "ArrowRight" ? 1 : -1), 0, stepCount));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [power, stepCount]);

  /* ---- Small UI components ---- */
  const IvoryButton = ({ pressed, label }) => (
    <button
      onClick={() => {
        setPower((prev) => {
          const next = !prev;
          if (!next) {
            setShowDotCollapse(true); setDotKey((k) => k + 1);
            muteImmediately(); audioCtxRef.current?.suspend().catch(() => {});
            try { videoRef.current?.pause(); } catch {}
            setHasSignal(false); setTimeout(() => setShowDotCollapse(false), 1100);
          }
          return next;
        });
      }}
      className={`px-5 py-3 rounded-md border shadow text-sm whitespace-nowrap min-w-[150px] ${
        pressed
          ? "bg-[#f0e5c9] text-[#3b2a1b] border-[#cbb98d]"
          : "bg-[#eadcb8] text-[#4a3927] border-[#c1ad7e] hover:bg-[#efe0be]"
      }`}
      style={{
        boxShadow: pressed
          ? "inset 0 2px 3px rgba(0,0,0,0.25), 0 1px 0 rgba(255,255,255,0.3)"
          : "0 2px 0 rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.3)",
      }}
    >
      <span className="font-semibold">{label}</span>
    </button>
  );

  const Knob = ({ label, degrees, rotor, big=false, disabled, onPointerDown, onDoubleClick }) => (
    <div className="flex flex-col items-center select-none">
      <div
        role="slider"
        aria-label={label}
        data-rotor={rotor}
        onPointerDown={disabled ? undefined : (e) => { e.currentTarget.setPointerCapture(e.pointerId); onPointerDown(); }}
        onDoubleClick={() => !disabled && onDoubleClick?.()}
        className={`relative ${big ? "w-40 h-40" : "w-32 h-32"} rounded-full border border-[#5a3b20] overflow-hidden`}
        style={{
          background:
            "radial-gradient(circle at 30% 30%, #8c6a46 0%, #69492d 30%, #3f2918 75%, #2b1a0e 100%)",
          boxShadow:
            "inset 0 8px 18px rgba(0,0,0,0.45), inset 0 -6px 10px rgba(255,255,255,0.06), 0 12px 18px rgba(0,0,0,0.35)",
          transform: `rotate(${degrees}deg)`,
          cursor: disabled ? "not-allowed" : "grab",
          transition: rotor === "ch" ? "transform 90ms ease-out" : undefined,
        }}
      >
        <div className="absolute left-1/2 top-2 -translate-x-1/2 w-2 h-4 rounded-b-full bg-[#e6cfa3]" />
      </div>
      <div className="mt-3 text-[11px] tracking-[0.3em] text-[#f6e7c7]">{label}</div>
    </div>
  );

  /* ---- Render ---- */
  return (
    <div className="w-[1200px] mx-auto">
      {/* Top cap */}
      <WoodPanel radius={18} className="h-3 rounded-t-[18px]" insetShadow />

      {/* Main body */}
      <WoodPanel radius={24} className="rounded-b-[24px] px-6 pt-6 pb-8 border border-[#3b2714]" insetShadow>
        {/* Speakers + Screen */}
        <div className="grid grid-cols-[240px_1fr_240px] gap-6 items-stretch mb-6">
          <SpeakerGrille />

          <div className="rounded-[18px] border border-[#4b3320] overflow-hidden relative bg-black">
            {/* 4:3 CRT */}
            <div className="aspect-[4/3] w-full max-h-[640px] relative flex items-center justify-center">
              {power && (
                <>
                  <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(120% 110% at 50% 10%, rgba(90,160,120,0.08), transparent 55%)" }} />
                  <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 120px rgba(0,0,0,0.6), inset 0 0 40px rgba(0,0,0,0.45)" }} />
                  <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(90% 80% at 50% 50%, transparent 60%, rgba(0,0,0,0.35) 100%)" }} />
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/10 via-transparent to-white/5 mix-blend-screen" />
                  <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 60px rgba(240,220,130,0.12)" }} />
                </>
              )}

              {/* Video */}
              <video
                ref={videoRef}
                playsInline
                autoPlay
                preload="auto"
                controls={false}
                disablePictureInPicture
                controlsList="nodownload noplaybackrate"
                poster={power ? (poster || undefined) : undefined}
                muted={!power}
                src={power ? videoSrc : ""}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-120 ${showStatic ? "opacity-0" : "opacity-100"}`}
                onCanPlay={() => { try { videoRef.current?.play(); } catch {} }}
              />

              {/* Static + blackout + dot */}
              <StaticSnow visible={showStatic} burst={flash} />
              <div className={`absolute inset-0 z-20 bg-black transition-opacity duration-600 ease-out ${power ? "opacity-0" : "opacity-100"}`} />
              {showDotCollapse && <DotCollapse key={dotKey} />}
            </div>

            <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.6)" }} />
          </div>

          <SpeakerGrille />
        </div>

        {/* Status */}
        <div className="text-center text-neutral-100 text-sm md:text-base select-none min-h-5 mb-5 drop-shadow-[0_1px_0_rgba(0,0,0,0.6)]">
          {power ? (
            showStatic
              ? <>No Signal — Channel {channel.number}: {channel.name}</>
              : <>Channel {channel.number}: {channel.name}</>
          ) : null}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-12 gap-8 items-center">
          <div className="col-span-4 flex justify-start">
            <IvoryButton pressed={power} label={power ? "POWER • ON" : "POWER • OFF"} />
          </div>

          <div className="col-span-4 flex flex-col items-center">
            <Knob
              label={`VOLUME ${Math.round(volume * 100)}%`}
              degrees={volumeDeg}
              rotor="vol"
              disabled={!power}
              onPointerDown={() => (dragRef.current = { type: "vol" })}
              onDoubleClick={() => setVolume(0.7)}
            />
          </div>

          <div className="col-span-4 flex flex-col items-center">
            <Knob
              label={`CHANNEL ${CHANNELS[channelIdx].number}`}
              big
              degrees={channelDeg}
              rotor="ch"
              disabled={!power}
              onPointerDown={() => (dragRef.current = { type: "ch" })}
              onDoubleClick={() => setChannelIdx(1)}
            />
            <div className="mt-2 text-[10px] text-[#f6e7c7]/90">↑/↓ volume • ◀/▶ channel</div>
          </div>
        </div>
      </WoodPanel>

      {/* Legs */}
      <div className="flex justify-between px-10 -mt-1">
        <div className="w-8 h-6 bg-[#5a3518] rounded-b-md shadow-[0_10px_12px_rgba(0,0,0,.35)]" />
        <div className="w-8 h-6 bg-[#5a3518] rounded-b-md shadow-[0_10px_12px_rgba(0,0,0,.35)]" />
      </div>
    </div>
  );
}