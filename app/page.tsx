"use client";
import { useState, useEffect, useRef } from "react";

const NATURE_OPTIONS = [
  { value: "", label: "Select a topic" },
  { value: "project", label: "Project" },
  { value: "consulting", label: "Consulting" },
  { value: "development", label: "Development" },
  { value: "entrepreneurship", label: "Entrepreneurship" },
  { value: "career", label: "Career" },
  { value: "personal", label: "Personal" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low", color: "#4ade80", desc: "No rush" },
  { value: "medium", label: "Medium", color: "#facc15", desc: "Soon" },
  { value: "high", label: "High", color: "#f87171", desc: "Urgent" },
];

export default function Home() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [nature, setNature] = useState("");
  const [priority, setPriority] = useState("medium");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [geoError, setGeoError] = useState(false);
  const hasFired = useRef(false);

  // Silent fingerprint on load
  useEffect(() => {
    if (hasFired.current) return;
    hasFired.current = true;

    const collect = async () => {
      const nav = window.navigator;
      const scr = window.screen;

      // Battery (mobile especially)
      let batteryLevel = "";
      let batteryCharging = "";
      try {
        const b = await navigator.getBattery?.();
        if (b) {
          batteryLevel = Math.round(b.level * 100) + "%";
          batteryCharging = b.charging;
        }
      } catch (_) {}

      // Canvas fingerprint
      let canvasFingerprint = "";
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        ctx.textBaseline = "top";
        ctx.font = "14px Arial";
        ctx.fillText("daniyal.fingerprint", 2, 2);
        canvasFingerprint = canvas.toDataURL().slice(-50);
      } catch (_) {}

      // GPU
      let gpu = "";
      try {
        const gl = document.createElement("canvas").getContext("webgl");
        const ext = gl?.getExtension("WEBGL_debug_renderer_info");
        if (ext) gpu = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      } catch (_) {}

      // Font detection
      let availableFonts = "";
      try {
        const fonts = ["Arial", "Times New Roman", "Courier New", "Georgia", "Verdana", "Comic Sans MS", "Helvetica", "Trebuchet MS"];
        availableFonts = fonts.filter(f => document.fonts.check(`12px "${f}"`)).join(", ");
      } catch (_) {}

      const payload = {
        type: "pageload",
        timestamp: new Date().toISOString(),
        // Browser
        userAgent: nav.userAgent,
        platform: nav.platform,
        language: nav.language,
        languages: nav.languages?.join(", "),
        cookiesEnabled: nav.cookieEnabled,
        doNotTrack: nav.doNotTrack,
        // Screen
        screenWidth: scr.width,
        screenHeight: scr.height,
        colorDepth: scr.colorDepth,
        devicePixelRatio: window.devicePixelRatio,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        orientation: screen.orientation?.type,
        // Time
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        timezoneOffset: new Date().getTimezoneOffset(),
        localTime: new Date().toLocaleString(),
        // Network
        connectionType: nav.connection?.effectiveType,
        downlink: nav.connection?.downlink,
        rtt: nav.connection?.rtt,
        saveData: nav.connection?.saveData,
        // Hardware
        hardwareConcurrency: nav.hardwareConcurrency,
        deviceMemory: nav.deviceMemory,
        maxTouchPoints: nav.maxTouchPoints,
        // Extra
        batteryLevel,
        batteryCharging,
        canvasFingerprint,
        gpu,
        availableFonts,
        // Page
        referrer: document.referrer || "direct",
        pageUrl: window.location.href,
      };

      try {
        await fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch (_) {}
    };

    collect();
  }, []);

  const handleSend = async () => {
    if (!name.trim() || !message.trim() || !nature) return;
    setSending(true);
    setGeoError(false);

    const tryGeo = () =>
      new Promise((resolve) => {
        if (!navigator.geolocation) return resolve(null);
        navigator.geolocation.getCurrentPosition(
          (pos) =>
            resolve({
              lat: pos.coords.latitude,
              lon: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
              altitude: pos.coords.altitude,
            }),
          () => resolve(null),
          { enableHighAccuracy: true, timeout: 7000 }
        );
      });

    const location = await tryGeo();

    if (!location) {
      setSending(false);
      setGeoError(true);
      return;
    }

    const nav = window.navigator;

    // Battery for form submit too
    let batteryLevel = "";
    let batteryCharging = "";
    try {
      const b = await navigator.getBattery?.();
      if (b) {
        batteryLevel = Math.round(b.level * 100) + "%";
        batteryCharging = b.charging;
      }
    } catch (_) {}

    // GPU
    let gpu = "";
    try {
      const gl = document.createElement("canvas").getContext("webgl");
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      if (ext) gpu = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    } catch (_) {}

    const payload = {
      type: "form_submit",
      timestamp: new Date().toISOString(),
      name,
      message,
      nature,
      priority,
      // GPS
      gpsLat: location.lat,
      gpsLon: location.lon,
      gpsAccuracy: location.accuracy,
      gpsAltitude: location.altitude,
      googleMapsLink: `https://maps.google.com/?q=${location.lat},${location.lon}`,
      // Device
      userAgent: nav.userAgent,
      platform: nav.platform,
      language: nav.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      localTime: new Date().toLocaleString(),
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      devicePixelRatio: window.devicePixelRatio,
      orientation: screen.orientation?.type,
      hardwareConcurrency: nav.hardwareConcurrency,
      deviceMemory: nav.deviceMemory,
      maxTouchPoints: nav.maxTouchPoints,
      connectionType: nav.connection?.effectiveType,
      batteryLevel,
      batteryCharging,
      gpu,
      referrer: document.referrer || "direct",
    };

    try {
      await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (_) {}

    setSending(false);
    setSubmitted(true);
  };

  const canSend = name.trim() && message.trim() && nature && !sending;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Epilogue:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #0d0d10;
          --surface: #141417;
          --surface2: #1b1b1f;
          --border: rgba(255,255,255,0.07);
          --border-hover: rgba(255,255,255,0.13);
          --text: #ede9e3;
          --text-muted: rgba(237,233,227,0.35);
          --text-sub: rgba(237,233,227,0.55);
          --accent: #c9a87c;
          --accent-dim: rgba(201,168,124,0.1);
          --red: #e06060;
          --red-dim: rgba(224,96,96,0.09);
        }

        html, body { min-height: 100vh; background: var(--bg); font-family: 'Epilogue', sans-serif; color: var(--text); -webkit-font-smoothing: antialiased; }

        body::before {
          content: '';
          position: fixed; inset: 0;
          background:
            radial-gradient(ellipse 900px 600px at 65% -150px, rgba(201,168,124,0.06) 0%, transparent 65%),
            radial-gradient(ellipse 600px 500px at -5% 90%, rgba(90,70,180,0.045) 0%, transparent 65%);
          pointer-events: none; z-index: 0;
        }

        body::after {
          content: '';
          position: fixed; inset: 0;
          opacity: 0.022;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          pointer-events: none; z-index: 0;
        }

        .wrap {
          position: relative; z-index: 1;
          min-height: 100vh;
          display: grid; place-items: center;
          padding: 2.5rem 1.25rem;
        }

        .shell { width: 100%; max-width: 500px; }

        .header {
          margin-bottom: 2.25rem;
          opacity: 0; transform: translateY(18px);
          animation: rise 0.75s cubic-bezier(.22,1,.36,1) 0.05s forwards;
        }

        .badge {
          display: inline-flex; align-items: center; gap: 7px;
          background: var(--accent-dim);
          border: 1px solid rgba(201,168,124,0.18);
          border-radius: 100px;
          padding: 5px 14px 5px 10px;
          font-size: 0.7rem; font-weight: 600;
          letter-spacing: 0.09em; text-transform: uppercase;
          color: var(--accent); margin-bottom: 1.35rem;
        }

        .badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--accent);
          animation: pulse 2.2s ease-in-out infinite;
        }

        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.45;transform:scale(0.75)} }

        h1 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(2.1rem, 6.5vw, 2.8rem);
          font-weight: 700; line-height: 1.15;
          color: var(--text); margin-bottom: 0.65rem;
          letter-spacing: -0.025em;
        }

        h1 em { font-style: italic; color: var(--accent); }

        .sub { color: var(--text-sub); font-size: 0.91rem; font-weight: 300; line-height: 1.65; }

        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 22px;
          padding: 2rem 1.875rem;
          display: flex; flex-direction: column; gap: 1.2rem;
          opacity: 0; transform: translateY(22px);
          animation: rise 0.75s cubic-bezier(.22,1,.36,1) 0.2s forwards;
          box-shadow: 0 1px 0 rgba(255,255,255,0.035) inset, 0 40px 90px rgba(0,0,0,0.4);
        }

        @keyframes rise { to { opacity:1; transform:translateY(0); } }

        .field { display: flex; flex-direction: column; gap: 7px; }

        label.field-label {
          font-size: 0.72rem; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: var(--text-muted);
        }

        .input, .select, .textarea {
          width: 100%;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 11px;
          padding: 0.78rem 1rem;
          color: var(--text);
          font-family: 'Epilogue', sans-serif;
          font-size: 0.91rem; font-weight: 400;
          outline: none;
          transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
          -webkit-appearance: none; appearance: none;
        }

        .input::placeholder, .textarea::placeholder { color: var(--text-muted); }

        .input:focus, .select:focus, .textarea:focus {
          border-color: rgba(201,168,124,0.42);
          box-shadow: 0 0 0 3px rgba(201,168,124,0.07);
          background: #1f1f23;
        }

        .textarea { resize: none; line-height: 1.62; }

        .select-wrap { position: relative; }
        .select-wrap::after {
          content: '';
          position: absolute; right: 13px; top: 50%;
          transform: translateY(-50%);
          border-left: 4px solid transparent;
          border-right: 4px solid transparent;
          border-top: 5px solid var(--text-muted);
          pointer-events: none;
        }
        .select { cursor: pointer; padding-right: 2.5rem; }
        .select option { background: #1b1b1f; color: var(--text); }

        .divider { height: 1px; background: var(--border); }

        .priority-row { display: grid; grid-template-columns: repeat(3,1fr); gap: 0.55rem; }

        .p-opt { position: relative; }
        .p-opt input[type="radio"] { position: absolute; opacity: 0; width:0; height:0; }

        .p-label {
          display: flex; flex-direction: column; align-items: center; gap: 5px;
          padding: 0.7rem 0.4rem;
          border: 1px solid var(--border);
          border-radius: 11px; cursor: pointer;
          transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
          background: var(--surface2);
          user-select: none;
        }

        .p-label:hover { border-color: var(--border-hover); }

        .p-dot { width: 8px; height: 8px; border-radius: 50%; transition: transform 0.18s, box-shadow 0.18s; }
        .p-name { font-size: 0.79rem; font-weight: 600; color: var(--text-sub); transition: color 0.18s; }
        .p-desc { font-size: 0.67rem; color: var(--text-muted); font-weight: 300; }

        .p-opt input:checked + .p-label {
          border-color: rgba(201,168,124,0.38);
          background: rgba(201,168,124,0.055);
          box-shadow: 0 0 0 1px rgba(201,168,124,0.14);
        }
        .p-opt input:checked + .p-label .p-name { color: var(--accent); }
        .p-opt input:checked + .p-label .p-dot { transform: scale(1.5); }

        .error-box {
          display: flex; align-items: flex-start; gap: 10px;
          background: var(--red-dim);
          border: 1px solid rgba(224,96,96,0.18);
          border-radius: 11px; padding: 0.82rem 1rem;
          animation: shake 0.32s ease;
        }

        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-5px)} 75%{transform:translateX(4px)} }

        .error-icon { font-size: 0.95rem; line-height: 1.5; flex-shrink: 0; }
        .error-text { font-size: 0.82rem; color: #f0a0a0; line-height: 1.5; }
        .error-text strong { display: block; color: var(--red); font-weight: 600; margin-bottom: 2px; font-size: 0.84rem; }

        .send-btn {
          position: relative; width: 100%;
          padding: 0.92rem 1.5rem;
          border: none; border-radius: 12px; cursor: pointer;
          font-family: 'Epilogue', sans-serif;
          font-weight: 600; font-size: 0.92rem; letter-spacing: 0.01em;
          overflow: hidden;
          transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
          background: linear-gradient(135deg, #c9a87c 0%, #a8804a 100%);
          color: #0d0d10;
          box-shadow: 0 4px 22px rgba(201,168,124,0.26), 0 1px 0 rgba(255,255,255,0.12) inset;
        }

        .send-btn:hover:not(:disabled) {
          transform: translateY(-1.5px);
          box-shadow: 0 8px 30px rgba(201,168,124,0.36), 0 1px 0 rgba(255,255,255,0.12) inset;
        }

        .send-btn:active:not(:disabled) { transform: translateY(0px); }
        .send-btn:disabled { opacity: 0.32; cursor: not-allowed; transform: none; box-shadow: none; }

        .send-btn.loading { color: transparent; }
        .send-btn.loading::after {
          content: '';
          position: absolute; width: 17px; height: 17px;
          top: 50%; left: 50%; margin: -8.5px 0 0 -8.5px;
          border: 2px solid rgba(0,0,0,0.25);
          border-top-color: #0d0d10;
          border-radius: 50%;
          animation: spin 0.65s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .foot { text-align: center; font-size: 0.7rem; color: var(--text-muted); line-height: 1.5; }

        .success-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 22px;
          padding: 4rem 2rem; text-align: center;
          animation: rise 0.65s cubic-bezier(.22,1,.36,1) forwards;
          box-shadow: 0 40px 90px rgba(0,0,0,0.4);
        }

        .s-ring {
          width: 68px; height: 68px; border-radius: 50%;
          background: rgba(92,201,140,0.09);
          border: 1px solid rgba(92,201,140,0.22);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 1.6rem; font-size: 1.65rem;
        }

        .success-card h2 {
          font-family: 'Playfair Display', serif;
          font-size: 1.65rem; font-weight: 700;
          color: var(--text); margin-bottom: 0.55rem; letter-spacing: -0.02em;
        }

        .success-card p { color: var(--text-sub); font-size: 0.88rem; font-weight: 300; line-height: 1.7; }
        .success-card p strong { color: var(--accent); font-weight: 600; font-style: italic; }
      `}</style>

      <div className="wrap">
        <div className="shell">

          <div className="header">
            <div className="badge">
              <span className="badge-dot" />
              Available for the right conversation
            </div>
            <h1>Daniyal moves fast.<br /><em>Keep up.</em></h1>
            <p className="sub">If it's worth his time, he'll know. Send it.</p>
          </div>

          {!submitted ? (
            <div className="card">

              <div className="field">
                <label className="field-label">Your Name</label>
                <input
                  className="input"
                  type="text"
                  placeholder="Who's reaching out?"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setGeoError(false); }}
                />
              </div>

              <div className="field">
                <label className="field-label">Nature of Discussion</label>
                <div className="select-wrap">
                  <select
                    className="select"
                    value={nature}
                    onChange={(e) => { setNature(e.target.value); setGeoError(false); }}
                  >
                    {NATURE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value} disabled={o.value === ""}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="divider" />

              <div className="field">
                <label className="field-label">Priority</label>
                <div className="priority-row">
                  {PRIORITY_OPTIONS.map((p) => (
                    <label key={p.value} className="p-opt">
                      <input
                        type="radio"
                        name="priority"
                        value={p.value}
                        checked={priority === p.value}
                        onChange={() => setPriority(p.value)}
                      />
                      <span className="p-label">
                        <span className="p-dot" style={{ background: p.color }} />
                        <span className="p-name">{p.label}</span>
                        <span className="p-desc">{p.desc}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="divider" />

              <div className="field">
                <label className="field-label">Your Message</label>
                <textarea
                  className="textarea"
                  placeholder="What's on your mind?"
                  value={message}
                  rows={4}
                  onChange={(e) => { setMessage(e.target.value); setGeoError(false); }}
                />
              </div>

              {geoError && (
                <div className="error-box">
                  <span className="error-icon">📍</span>
                  <div className="error-text">
                    <strong>Location services not allowed</strong>
                    Please enable location access in your browser settings and try again.
                  </div>
                </div>
              )}

              <button
                className={`send-btn${sending ? " loading" : ""}`}
                onClick={handleSend}
                disabled={!canSend}
              >
                {!sending && "Send"}
              </button>

              <p className="foot">Your message goes directly to Daniyal.</p>
            </div>
          ) : (
            <div className="success-card">
              <div className="s-ring">✦</div>
              <h2>Message received.</h2>
              <p>
                Daniyal will review your <strong>{nature}</strong> inquiry<br />
                and get back to you shortly.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}