import { useState, useRef, useEffect } from "react";

// ─── Simplex Noise ───────────────────────────────────────────────────────────
const F3 = 1 / 3, G3 = 1 / 6;
const F4 = (Math.sqrt(5) - 1) / 4, G4 = (5 - Math.sqrt(5)) / 20;
const grad3 = new Float32Array([1,1,0,-1,1,0,1,-1,0,-1,-1,0,1,0,1,-1,0,1,1,0,-1,-1,0,-1,0,1,1,0,-1,1,0,1,-1,0,-1,-1]);
const grad4 = new Float32Array([0,1,1,1,0,1,1,-1,0,1,-1,1,0,1,-1,-1,0,-1,1,1,0,-1,1,-1,0,-1,-1,1,0,-1,-1,-1,1,0,1,1,1,0,1,-1,1,0,-1,1,1,0,-1,-1,-1,0,1,1,-1,0,1,-1,-1,0,-1,1,-1,0,-1,-1,1,1,0,1,1,1,0,-1,1,-1,0,1,1,-1,0,-1,-1,1,0,1,-1,1,0,-1,-1,-1,0,1,-1,-1,0,-1,1,1,1,0,1,1,-1,0,1,-1,1,0,1,-1,-1,0,-1,1,1,0,-1,1,-1,0,-1,-1,1,0,-1,-1,-1,0]);

function createNoise(seed = Math.random) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const n = Math.floor((i + 1) * seed());
    const q = p[i]; p[i] = p[n]; p[n] = q;
  }
  const perm = new Uint8Array(512);
  const pm12 = new Uint8Array(512);
  const pm32 = new Uint8Array(512);
  for (let i = 0; i < 512; i++) {
    perm[i] = p[i & 255];
    pm12[i] = perm[i] % 12;
    pm32[i] = (perm[i] % 32) * 4;
  }

  function noise3D(x, y, z) {
    const s = (x + y + z) * F3;
    const i = Math.floor(x + s), j = Math.floor(y + s), k = Math.floor(z + s);
    const t = (i + j + k) * G3;
    const x0 = x - (i - t), y0 = y - (j - t), z0 = z - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=1;k2=0; }
      else if (x0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=0;k2=1; }
      else { i1=0;j1=0;k1=1;i2=1;j2=0;k2=1; }
    } else {
      if (y0 < z0) { i1=0;j1=0;k1=1;i2=0;j2=1;k2=1; }
      else if (x0 < z0) { i1=0;j1=1;k1=0;i2=0;j2=1;k2=1; }
      else { i1=0;j1=1;k1=0;i2=1;j2=1;k2=0; }
    }
    const x1=x0-i1+G3, y1=y0-j1+G3, z1=z0-k1+G3;
    const x2=x0-i2+2*G3, y2=y0-j2+2*G3, z2=z0-k2+2*G3;
    const x3=x0-1+3*G3, y3=y0-1+3*G3, z3=z0-1+3*G3;
    const ii=i&255, jj=j&255, kk=k&255;
    let n0=0, n1=0, n2=0, n3=0;
    let t0=0.6-x0*x0-y0*y0-z0*z0;
    if (t0 > 0) { const g=pm12[ii+perm[jj+perm[kk]]]*3; t0*=t0; n0=t0*t0*(grad3[g]*x0+grad3[g+1]*y0+grad3[g+2]*z0); }
    let t1=0.6-x1*x1-y1*y1-z1*z1;
    if (t1 > 0) { const g=pm12[ii+i1+perm[jj+j1+perm[kk+k1]]]*3; t1*=t1; n1=t1*t1*(grad3[g]*x1+grad3[g+1]*y1+grad3[g+2]*z1); }
    let t2=0.6-x2*x2-y2*y2-z2*z2;
    if (t2 > 0) { const g=pm12[ii+i2+perm[jj+j2+perm[kk+k2]]]*3; t2*=t2; n2=t2*t2*(grad3[g]*x2+grad3[g+1]*y2+grad3[g+2]*z2); }
    let t3=0.6-x3*x3-y3*y3-z3*z3;
    if (t3 > 0) { const g=pm12[ii+1+perm[jj+1+perm[kk+1]]]*3; t3*=t3; n3=t3*t3*(grad3[g]*x3+grad3[g+1]*y3+grad3[g+2]*z3); }
    return 32*(n0+n1+n2+n3);
  }

  function noise4D(x, y, z, w) {
    const s = (x+y+z+w)*F4;
    const i=Math.floor(x+s), j=Math.floor(y+s), k=Math.floor(z+s), l=Math.floor(w+s);
    const t = (i+j+k+l)*G4;
    const x0=x-(i-t), y0=y-(j-t), z0=z-(k-t), w0=w-(l-t);
    let rx=0,ry=0,rz=0,rw=0;
    if(x0>y0)rx++;else ry++; if(x0>z0)rx++;else rz++; if(x0>w0)rx++;else rw++;
    if(y0>z0)ry++;else rz++; if(y0>w0)ry++;else rw++; if(z0>w0)rz++;else rw++;
    const i1=rx>=3?1:0,j1=ry>=3?1:0,k1=rz>=3?1:0,l1=rw>=3?1:0;
    const i2=rx>=2?1:0,j2=ry>=2?1:0,k2=rz>=2?1:0,l2=rw>=2?1:0;
    const i3=rx>=1?1:0,j3=ry>=1?1:0,k3=rz>=1?1:0,l3=rw>=1?1:0;
    const x1=x0-i1+G4,y1=y0-j1+G4,z1=z0-k1+G4,w1=w0-l1+G4;
    const x2=x0-i2+2*G4,y2=y0-j2+2*G4,z2=z0-k2+2*G4,w2=w0-l2+2*G4;
    const x3=x0-i3+3*G4,y3=y0-j3+3*G4,z3=z0-k3+3*G4,w3=w0-l3+3*G4;
    const x4=x0-1+4*G4,y4=y0-1+4*G4,z4=z0-1+4*G4,w4=w0-1+4*G4;
    const ii=i&255,jj=j&255,kk=k&255,ll=l&255;
    let n0=0,n1=0,n2=0,n3=0,n4=0;
    let t0=0.6-x0*x0-y0*y0-z0*z0-w0*w0;
    if(t0>0){const g=pm32[ii+perm[jj+perm[kk+perm[ll]]]];t0*=t0;n0=t0*t0*(grad4[g]*x0+grad4[g+1]*y0+grad4[g+2]*z0+grad4[g+3]*w0);}
    let t1=0.6-x1*x1-y1*y1-z1*z1-w1*w1;
    if(t1>0){const g=pm32[ii+i1+perm[jj+j1+perm[kk+k1+perm[ll+l1]]]];t1*=t1;n1=t1*t1*(grad4[g]*x1+grad4[g+1]*y1+grad4[g+2]*z1+grad4[g+3]*w1);}
    let t2=0.6-x2*x2-y2*y2-z2*z2-w2*w2;
    if(t2>0){const g=pm32[ii+i2+perm[jj+j2+perm[kk+k2+perm[ll+l2]]]];t2*=t2;n2=t2*t2*(grad4[g]*x2+grad4[g+1]*y2+grad4[g+2]*z2+grad4[g+3]*w2);}
    let t3=0.6-x3*x3-y3*y3-z3*z3-w3*w3;
    if(t3>0){const g=pm32[ii+i3+perm[jj+j3+perm[kk+k3+perm[ll+l3]]]];t3*=t3;n3=t3*t3*(grad4[g]*x3+grad4[g+1]*y3+grad4[g+2]*z3+grad4[g+3]*w3);}
    let t4=0.6-x4*x4-y4*y4-z4*z4-w4*w4;
    if(t4>0){const g=pm32[ii+1+perm[jj+1+perm[kk+1+perm[ll+1]]]];t4*=t4;n4=t4*t4*(grad4[g]*x4+grad4[g+1]*y4+grad4[g+2]*z4+grad4[g+3]*w4);}
    return 27*(n0+n1+n2+n3+n4);
  }

  return { noise3D, noise4D };
}

// ─── Constants ───────────────────────────────────────────────────────────────
const COLORS = {
  "Steel":          { hex: "#18191C", label: "Steel" },
  "Concrete":       { hex: "#C7BCAB", label: "Concrete" },
  "Terracotta":     { hex: "#DF6344", label: "Terracotta" },
  "Patina":         { hex: "#CCE384", label: "Patina" },
  "Stone":          { hex: "#E9E9E9", label: "Stone" },
  "Slate":          { hex: "#3B3128", label: "Slate" },
  "Deep Terracotta":{ hex: "#6B1414", label: "Deep Terracotta" },
  "Teal":           { hex: "#617159", label: "Teal" },
};

const COLOR_NAMES = Object.keys(COLORS);

const SHAPES = ["square", "mixed", "circle"];
const MODES = ["noise", "waves", "rain", "flow", "pulse"];

// ─── Icons (inline SVG) ─────────────────────────────────────────────────────
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const Icons = {
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3",
  image: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M9 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0z M22 16l-5-5L6 22",
  video: "M23 7l-7 5 7 5V7z M1 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H1V5z",
  code: "M16 18l6-6-6-6 M8 6l-6 6 6 6",
  shuffle: "M16 3h5v5 M4 20L21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5",
  chevron: "M15 18l-6-6 6-6",
  play: "M5 3l14 9-14 9V3z",
  pause: "M6 4h4v16H6z M14 4h4v16h-4z",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
};

const CELL = 4, GAP = 12, FULL = CELL + GAP;
const noise = createNoise();

// ─── Control Components ──────────────────────────────────────────────────────
const SliderControl = ({ label, value, min, max, step, displayValue, onChange }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={labelStyle}>{label}</span>
      <span style={{ ...labelStyle, color: "#b5aca4", fontVariantNumeric: "tabular-nums" }}>{displayValue}</span>
    </div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))}
      style={{ width: "100%", accentColor: "#DF6344", height: 2, cursor: "pointer" }} />
  </div>
);

const SegmentedControl = ({ options, value, onChange, columns = options.length }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 2, background: "#2e2620", borderRadius: 4, padding: 2 }}>
    {options.map(opt => {
      const v = typeof opt === "string" ? opt : opt.value;
      const l = typeof opt === "string" ? opt : opt.label;
      const active = v === value;
      return (
        <button key={v} onClick={() => onChange(v)}
          style={{ padding: "7px 4px", fontSize: 10, fontWeight: 500, letterSpacing: "-0.01em", textTransform: "uppercase", fontFamily: "'TestDieGrotesk', sans-serif",
            background: active ? "#DF6344" : "transparent", color: active ? "#fff" : "#9a8f84",
            border: "none", cursor: "pointer", borderRadius: 3, transition: "all 0.15s" }}>
          {l}
        </button>
      );
    })}
  </div>
);

const labelStyle = { fontSize: 10, fontWeight: 500, letterSpacing: "-0.01em", textTransform: "uppercase", color: "#9a8f84", fontFamily: "'TestDieGrotesk', sans-serif" };
const sectionTitle = { ...labelStyle, fontSize: 11, color: "#b5aca4", marginBottom: 8, display: "block" };
const divider = { borderTop: "1px solid #4a3f35", margin: "4px 0", paddingTop: 16 };

export default function KineticGridGenerator() {
  const canvasRef = useRef(null);
  const controlsRef = useRef(null);
  const liveGridRef = useRef({ cols: 0, rows: 0 });
  const [panelOpen, setPanelOpen] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const [controls, setControls] = useState({
    amplitude: 1.0,
    noise: 0.1,
    noiseSpeed: 0.00025,
    animationMode: "noise",
    gridShape: "square",
    loopDuration: 5000,
    bg: "#18191C",
    fg: "#E9E9E9",
    bgColor: "Steel",
    fgColor: "Stone",
  });
  controlsRef.current = controls;

  // ── Animation loop ──────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const gridRef = { cols: 0, rows: 0 };
    let shapeMap = new Uint8Array(0);
    let raf;

    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.parentElement.offsetWidth;
      const h = canvas.parentElement.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gridRef.cols = Math.floor((w - GAP) / FULL);
      gridRef.rows = Math.floor((h - GAP) / FULL);
      liveGridRef.current.cols = gridRef.cols;
      liveGridRef.current.rows = gridRef.rows;
      shapeMap = new Uint8Array(gridRef.cols * gridRef.rows);
      for (let k = 0; k < shapeMap.length; k++) shapeMap[k] = Math.random() < 0.5 ? 0 : 1;
    };

    setup();

    const render = (time) => {
      const c = controlsRef.current;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const { cols, rows } = gridRef;
      const angle = (time % c.loopDuration) / c.loopDuration * Math.PI * 2;
      const r = 1.2;

      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, w, h);

      const ox = Math.round((w - cols * FULL + GAP) / 2);
      const oy = Math.round((h - rows * FULL + GAP) / 2);
      ctx.fillStyle = c.fg;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          let nv;
          switch (c.animationMode) {
            case "noise":  nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle), r*Math.sin(angle)); break;
            case "waves":  nv = noise.noise3D(i*c.noise, r*Math.cos(angle), r*Math.sin(angle)); break;
            case "rain":   nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle-i*0.2), r*Math.sin(angle-i*0.2)); break;
            case "flow":   nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle+i*0.15), r*Math.sin(angle+j*0.15)); break;
            case "pulse": { const d = Math.sqrt((i-cols/2)**2+(j-rows/2)**2); nv = noise.noise3D(i*c.noise, j*c.noise, angle)*Math.sin(d*0.3-angle*2); break; }
            default:       nv = noise.noise3D(i*c.noise, j*c.noise, time*c.noiseSpeed);
          }
          const sz = CELL * Math.min(Math.max(0, (nv+1)/2) * c.amplitude, 1.5);
          if (sz < 0.3) continue;
          const x = ox + i * FULL, y = oy + j * FULL;
          const shape = c.gridShape === "mixed" ? (shapeMap[i*rows+j] ? "circle" : "square") : c.gridShape;
          if (shape === "circle") {
            ctx.beginPath();
            ctx.arc(x + CELL/2, y + CELL/2, sz/2, 0, Math.PI*2);
            ctx.fill();
          } else {
            const off = (CELL - sz) / 2;
            ctx.fillRect(x + off, y + off, sz, sz);
          }
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    window.addEventListener("resize", setup);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", setup); };
  }, []); // run once only

  const set = (key, val) => setControls(prev => ({ ...prev, [key]: val }));

  const setBgColor = (name) => {
    const c = COLORS[name];
    if (c) setControls(prev => ({ ...prev, bg: c.hex, bgColor: name }));
  };

  const setFgColor = (name) => {
    const c = COLORS[name];
    if (c) setControls(prev => ({ ...prev, fg: c.hex, fgColor: name }));
  };


  const exportPNG = () => {
    const c = controlsRef.current;
    const { cols, rows } = liveGridRef.current;
    if (!cols || !rows) return;

    // Scale up: use a larger cell size for print quality
    const EXPORT_CELL = 20, EXPORT_GAP = 60, EXPORT_FULL = EXPORT_CELL + EXPORT_GAP;
    const W = cols * EXPORT_FULL + EXPORT_GAP;
    const H = rows * EXPORT_FULL + EXPORT_GAP;
    const ox = Math.round((W - cols * EXPORT_FULL + EXPORT_GAP) / 2);
    const oy = Math.round((H - rows * EXPORT_FULL + EXPORT_GAP) / 2);

    const offscreen = document.createElement("canvas");
    offscreen.width = W;
    offscreen.height = H;
    const ctx = offscreen.getContext("2d");

    const shapeMap = new Uint8Array(cols * rows);
    for (let k = 0; k < shapeMap.length; k++) shapeMap[k] = Math.random() < 0.5 ? 0 : 1;

    const time = performance.now();
    const angle = (time % c.loopDuration) / c.loopDuration * Math.PI * 2;
    const r = 1.2;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = c.fg;

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        let nv;
        switch (c.animationMode) {
          case "noise":  nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle), r*Math.sin(angle)); break;
          case "waves":  nv = noise.noise3D(i*c.noise, r*Math.cos(angle), r*Math.sin(angle)); break;
          case "rain":   nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle-i*0.2), r*Math.sin(angle-i*0.2)); break;
          case "flow":   nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle+i*0.15), r*Math.sin(angle+j*0.15)); break;
          case "pulse":  { const d = Math.sqrt((i-cols/2)**2+(j-rows/2)**2); nv = noise.noise3D(i*c.noise, j*c.noise, angle)*Math.sin(d*0.3-angle*2); break; }
          default:       nv = noise.noise3D(i*c.noise, j*c.noise, time*c.noiseSpeed);
        }
        const sz = EXPORT_CELL * Math.min(Math.max(0, (nv+1)/2) * c.amplitude, 1.5);
        if (sz < 0.3) continue;
        const x = ox + i * EXPORT_FULL, y = oy + j * EXPORT_FULL;
        const shape = c.gridShape === "mixed" ? (shapeMap[i*rows+j] ? "circle" : "square") : c.gridShape;
        if (shape === "circle") {
          ctx.beginPath();
          ctx.arc(x + EXPORT_CELL/2, y + EXPORT_CELL/2, sz/2, 0, Math.PI*2);
          ctx.fill();
        } else {
          ctx.fillRect(x + (EXPORT_CELL-sz)/2, y + (EXPORT_CELL-sz)/2, sz, sz);
        }
      }
    }

    const link = document.createElement("a");
    link.download = `kinetic-${Date.now()}.png`;
    link.href = offscreen.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  const exportSVG = () => {
    const c = controlsRef.current;
    const { cols, rows } = liveGridRef.current;
    if (!cols || !rows) return;

    const EXPORT_CELL = 20, EXPORT_GAP = 60, EXPORT_FULL = EXPORT_CELL + EXPORT_GAP;
    const W = cols * EXPORT_FULL + EXPORT_GAP;
    const H = rows * EXPORT_FULL + EXPORT_GAP;
    const ox = Math.round((W - cols * EXPORT_FULL + EXPORT_GAP) / 2);
    const oy = Math.round((H - rows * EXPORT_FULL + EXPORT_GAP) / 2);

    const shapeMap = new Uint8Array(cols * rows);
    for (let k = 0; k < shapeMap.length; k++) shapeMap[k] = Math.random() < 0.5 ? 0 : 1;

    const time = performance.now();
    const angle = (time % c.loopDuration) / c.loopDuration * Math.PI * 2;
    const r = 1.2;

    let shapes = "";
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        let nv;
        switch (c.animationMode) {
          case "noise":  nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle), r*Math.sin(angle)); break;
          case "waves":  nv = noise.noise3D(i*c.noise, r*Math.cos(angle), r*Math.sin(angle)); break;
          case "rain":   nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle-i*0.2), r*Math.sin(angle-i*0.2)); break;
          case "flow":   nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle+i*0.15), r*Math.sin(angle+j*0.15)); break;
          case "pulse":  { const d = Math.sqrt((i-cols/2)**2+(j-rows/2)**2); nv = noise.noise3D(i*c.noise, j*c.noise, angle)*Math.sin(d*0.3-angle*2); break; }
          default:       nv = noise.noise3D(i*c.noise, j*c.noise, time*c.noiseSpeed);
        }
        const sz = EXPORT_CELL * Math.min(Math.max(0, (nv+1)/2) * c.amplitude, 1.5);
        if (sz < 0.3) continue;
        const x = ox + i * EXPORT_FULL;
        const y = oy + j * EXPORT_FULL;
        const shape = c.gridShape === "mixed" ? (shapeMap[i*rows+j] ? "circle" : "square") : c.gridShape;
        if (shape === "circle") {
          shapes += `<circle cx="${(x + EXPORT_CELL/2).toFixed(2)}" cy="${(y + EXPORT_CELL/2).toFixed(2)}" r="${(sz/2).toFixed(2)}"/>`;
        } else {
          const off = (EXPORT_CELL - sz) / 2;
          shapes += `<rect x="${(x+off).toFixed(2)}" y="${(y+off).toFixed(2)}" width="${sz.toFixed(2)}" height="${sz.toFixed(2)}"/>`;
        }
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${c.bg}"/><g fill="${c.fg}">${shapes}</g></svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `kinetic-${Date.now()}.svg`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportVideo = (btnEl, format) => {
    const c = controlsRef.current;
    const { cols, rows } = liveGridRef.current;
    if (!cols || !rows) return;

    const EXPORT_CELL = 12, EXPORT_GAP = 36, EXPORT_FULL = EXPORT_CELL + EXPORT_GAP;
    const W = cols * EXPORT_FULL + EXPORT_GAP;
    const H = rows * EXPORT_FULL + EXPORT_GAP;
    const ox = Math.round((W - cols * EXPORT_FULL + EXPORT_GAP) / 2);
    const oy = Math.round((H - rows * EXPORT_FULL + EXPORT_GAP) / 2);

    const duration = c.loopDuration;
    const FPS = 30;

    const mp4Mime = "video/mp4;codecs=avc1";
    const webmMime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm";
    const mime = format === "mp4" && MediaRecorder.isTypeSupported(mp4Mime) ? mp4Mime : webmMime;
    const ext = mime.startsWith("video/mp4") ? "mp4" : "webm";

    btnEl.disabled = true;
    btnEl.textContent = "Recording…";

    const offscreen = document.createElement("canvas");
    offscreen.width = W;
    offscreen.height = H;
    const ctx = offscreen.getContext("2d");

    const shapeMap = new Uint8Array(cols * rows);
    for (let k = 0; k < shapeMap.length; k++) shapeMap[k] = Math.random() < 0.5 ? 0 : 1;

    const drawFrame = (elapsed) => {
      const angle = (elapsed % c.loopDuration) / c.loopDuration * Math.PI * 2;
      const r = 1.2;
      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = c.fg;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          let nv;
          switch (c.animationMode) {
            case "noise":  nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle), r*Math.sin(angle)); break;
            case "waves":  nv = noise.noise3D(i*c.noise, r*Math.cos(angle), r*Math.sin(angle)); break;
            case "rain":   nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle-i*0.2), r*Math.sin(angle-i*0.2)); break;
            case "flow":   nv = noise.noise4D(i*c.noise, j*c.noise, r*Math.cos(angle+i*0.15), r*Math.sin(angle+j*0.15)); break;
            case "pulse":  { const d = Math.sqrt((i-cols/2)**2+(j-rows/2)**2); nv = noise.noise3D(i*c.noise, j*c.noise, angle)*Math.sin(d*0.3-angle*2); break; }
            default:       nv = noise.noise3D(i*c.noise, j*c.noise, elapsed*c.noiseSpeed);
          }
          const sz = EXPORT_CELL * Math.min(Math.max(0, (nv+1)/2) * c.amplitude, 1.5);
          if (sz < 0.3) continue;
          const x = ox + i * EXPORT_FULL, y = oy + j * EXPORT_FULL;
          const shape = c.gridShape === "mixed" ? (shapeMap[i*rows+j] ? "circle" : "square") : c.gridShape;
          if (shape === "circle") {
            ctx.beginPath(); ctx.arc(x+EXPORT_CELL/2, y+EXPORT_CELL/2, sz/2, 0, Math.PI*2); ctx.fill();
          } else {
            ctx.fillRect(x+(EXPORT_CELL-sz)/2, y+(EXPORT_CELL-sz)/2, sz, sz);
          }
        }
      }
    };

    const stream = offscreen.captureStream(FPS);
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
    const chunks = [];
    recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = `kinetic-${Date.now()}.${ext}`;
      a.href = url;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      btnEl.disabled = false;
      btnEl.textContent = format.toUpperCase();
    };

    recorder.start();
    const start = performance.now();
    const tick = () => {
      const elapsed = performance.now() - start;
      drawFrame(elapsed);
      if (elapsed < duration) {
        requestAnimationFrame(tick);
      } else {
        recorder.stop();
      }
    };
    requestAnimationFrame(tick);
  };

  const panelW = 300;

  return (
    <div style={{ width: "100%", height: "100vh", background: "#2a2219", fontFamily: "'TestDieGrotesk', sans-serif", overflow: "hidden", position: "relative" }}>

      {/* Full-screen background tint matching bg colour */}
      <div style={{ position: "absolute", inset: 0, background: controls.bg, opacity: 0.15 }} />

      {/* Floating canvas — centred, 5:4, with shadow */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 24, paddingBottom: 24, paddingLeft: 24, paddingRight: panelOpen ? 300 : 80, transition: "padding-right 0.3s ease" }}>
        <div style={{ position: "relative", aspectRatio: "5/4", height: "100%", maxHeight: "calc(100vh - 48px)", maxWidth: "100%", borderRadius: 8, overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)" }}>
          <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
        </div>
      </div>

      {/* Floating controls panel */}
      {panelOpen && (
        <div style={{
          position: "absolute", top: 20, right: 20, width: 260,
          background: "rgba(59,49,40,0.96)", backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10,
          boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
          maxHeight: "calc(100vh - 40px)", overflowY: "auto", overflowX: "hidden",
          padding: "16px 14px 24px",
        }}>
          {/* Logo */}
          <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid #4a3f35" }}>
            <svg viewBox="0 0 637.84 236.63" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "auto", display: "block" }}>
              <path fill="#C7BCAB" d="M154.11,43.88C143.49,23.25,118.55,0,81.75,0,36.64,0,0,36.8,0,81.6c0,74.51,75.59,81.6,80.67,81.6l-52.81,71.9h42.65l49.27-66.97c-13.7-3.39-43.11-18.32-52.19-40.95-19.09-6.16-32.79-24.17-32.79-45.57,0-29.87,25.56-47.11,47.42-47.11,25.86,0,46.96,21.86,46.96,47.11,0,15.7-9.39,28.48-9.39,28.48,7.39,8.16,18.01,11.24,25.71,11.24,3.7,0,6.77-.77,8.62-1.85,6-11.08,9.39-24.48,9.39-37.87s-3.39-26.02-9.39-37.72ZM227.7,81.6C227.7,37.1,191.21,0,145.8,0c-7.08,0-14.47.77-21.4,2.77,14.93,7.08,27.56,19.71,35.72,34.02,18.94,5.85,32.95,23.86,32.95,44.8,0,16.32-12.47,47.26-48.34,47.26-25.71,0-46.03-21.4-46.03-47.26,0-10.62,3.23-20.32,9.39-27.87-9.39-8.78-19.55-10.78-26.63-10.78-3.85,0-6.16.62-7.7.92-6.16,11.7-9.39,24.33-9.39,37.72s3.23,26.79,9.39,37.87c22.79,43.72,69.13,43.72,70.97,43.72l-52.5,71.9h42.8l76.36-104.54c12.47-17.09,16.32-33.56,16.32-48.96ZM314.84,110.85c15.4,0,29.25-6.16,38.8-16.63l-15.86-17.55c-5.85,5.85-14.01,9.55-22.94,9.55-17.09,0-30.02-13.24-30.02-30.79s12.93-30.79,30.02-30.79c8.93,0,17.09,3.69,22.94,9.55l15.7-17.55c-9.55-10.47-23.4-16.63-38.64-16.63-33.56,0-56.5,24.79-56.5,55.42s22.94,55.42,56.5,55.42ZM364.11,109.31h24.63V1.54h-24.63v107.77ZM436.31,109.31h24.63V37.26c0-7.24,5.39-12.62,12.62-12.62h23.55V1.54h-96.99v23.09h23.55c7.24,0,12.62,5.39,12.62,12.62v72.05ZM603.35,3.39c-5.08-4.93-12.93-4-18.17,1.69l-29.56,32.18-30.02-32.33c-5.39-5.7-13.24-6.47-18.32-1.54-5.23,5.08-5.08,12.62.3,18.32l35.26,37.57v50.04h24.63v-50.04l35.25-37.72c5.23-5.7,5.7-13.24.62-18.17ZM313.92,235.09l-24.94-43.11c10.47-5.85,17.4-16.63,17.4-30.02,0-19.4-15.86-34.64-36.03-34.64h-36.49v107.77h24.63v-38.49h4.46l21.55,38.49h29.41ZM256.95,161.96c0-6.62,4.93-11.55,11.55-11.55h.15c6.16,0,11.24,5.23,11.24,11.55s-5.08,11.55-11.24,11.55h-.15c-6.62,0-11.55-4.93-11.55-11.55ZM371.03,236.63c32.64,0,56.5-24.79,56.5-55.42s-23.86-55.42-56.5-55.42-56.5,24.79-56.5,55.42,23.86,55.42,56.5,55.42ZM371.03,212c-16.47,0-29.71-13.86-29.71-30.79s13.24-30.79,29.71-30.79,29.71,13.86,29.71,30.79-13.24,30.79-29.71,30.79ZM508.67,235.09h27.1l-35.72-92.68c-4.31-11.08-11.09-16.63-19.71-16.63s-15.39,5.54-19.7,16.63l-35.72,92.68h26.33l8.78-23.56h39.88l8.77,23.56ZM468.18,189.21l11.86-31.56,11.7,31.56h-23.56ZM542.7,235.09h41.26c29.1,0,53.89-24.17,53.89-53.88s-24.79-53.88-53.89-53.88h-41.26v107.77ZM582.26,212.77h-4.77c-5.54,0-10.16-4.77-10.16-10.32v-42.49c0-5.54,4.31-10.32,9.54-10.32h5.39c16.63,0,29.1,13.55,29.1,31.56s-12.47,31.56-29.1,31.56Z"/>
            </svg>
          </div>

          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <span style={{ fontSize: 13, fontWeight: 500, letterSpacing: "-0.01em", textTransform: "uppercase", color: "#b5aca4", fontFamily: "'TestDieGrotesk', sans-serif" }}>Controls</span>
            <button onClick={() => setPanelOpen(false)}
              style={{ background: "none", border: "none", color: "#9a8f84", cursor: "pointer", padding: 4, display: "flex" }}>
              <Icon d={Icons.chevron} size={14} />
            </button>
          </div>

          {/* Shape */}
          <div style={{ marginBottom: 16 }}>
            <span style={sectionTitle}>Shape</span>
            <SegmentedControl options={[{value:"square",label:"Square"},{value:"mixed",label:"Mixed"},{value:"circle",label:"Circle"}]} value={controls.gridShape} onChange={v => set("gridShape", v)} columns={3} />
          </div>

          {/* Animation Mode */}
          <div style={divider}>
            <span style={sectionTitle}>Animation</span>
            <SegmentedControl options={MODES} value={controls.animationMode} onChange={v => set("animationMode", v)} columns={3} />
          </div>

          {/* Colours */}
          <div style={divider}>
            <span style={sectionTitle}>Background</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 3, marginBottom: 14 }}>
              {COLOR_NAMES.map(name => (
                <button key={name} onClick={() => setBgColor(name)} title={name}
                  style={{ width: "100%", aspectRatio: "1", borderRadius: 3, cursor: "pointer",
                    background: COLORS[name].hex,
                    border: controls.bgColor === name ? "2px solid #DF6344" : "2px solid transparent",
                    outline: controls.bgColor === name ? "1px solid #DF634466" : "none" }} />
              ))}
            </div>
            <span style={sectionTitle}>Foreground</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 3 }}>
              {COLOR_NAMES.map(name => (
                <button key={name} onClick={() => setFgColor(name)} title={name}
                  style={{ width: "100%", aspectRatio: "1", borderRadius: 3, cursor: "pointer",
                    background: COLORS[name].hex,
                    border: controls.fgColor === name ? "2px solid #DF6344" : "2px solid transparent",
                    outline: controls.fgColor === name ? "1px solid #DF634466" : "none" }} />
              ))}
            </div>
            <div style={{ marginTop: 10, borderRadius: 4, overflow: "hidden", height: 24, display: "flex" }}>
              <div style={{ flex: 1, background: controls.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 8, fontWeight: 800, letterSpacing: "-0.01em", textTransform: "uppercase", color: controls.fg, opacity: 0.9 }}>BG</span>
              </div>
              <div style={{ flex: 1, background: controls.fg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 8, fontWeight: 800, letterSpacing: "-0.01em", textTransform: "uppercase", color: controls.bg, opacity: 0.9 }}>FG</span>
              </div>
            </div>
          </div>

          {/* Parameters */}
          <div style={divider}>
            <span style={sectionTitle}>Parameters</span>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <SliderControl label="Amplitude" value={controls.amplitude} min={0.1} max={2.0} step={0.05}
                displayValue={controls.amplitude.toFixed(2)} onChange={v => set("amplitude", v)} />
              <SliderControl label="Density" value={controls.noise} min={0.01} max={0.5} step={0.01}
                displayValue={controls.noise.toFixed(2)} onChange={v => set("noise", v)} />
              <SliderControl label="Loop (s)" value={controls.loopDuration / 1000} min={3} max={12} step={0.5}
                displayValue={(controls.loopDuration / 1000).toFixed(1)} onChange={v => set("loopDuration", v * 1000)} />
            </div>
          </div>

          {/* Export */}
          <div style={divider}>
            <span style={sectionTitle}>Export</span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4 }}>
              <button onClick={exportPNG}
                style={{ padding: "10px 0", fontSize: 9, fontWeight: 500, letterSpacing: "-0.01em", textTransform: "uppercase", fontFamily: "'TestDieGrotesk', sans-serif",
                  background: "#2e2620", color: "#b5aca4", border: "1px solid #4a3f35", borderRadius: 3, cursor: "pointer" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#444"; e.currentTarget.style.color = "#ccc"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#4a3f35"; e.currentTarget.style.color = "#888"; }}>
                PNG
              </button>
              <button onClick={exportSVG}
                style={{ padding: "10px 0", fontSize: 9, fontWeight: 500, letterSpacing: "-0.01em", textTransform: "uppercase", fontFamily: "'TestDieGrotesk', sans-serif",
                  background: "#2e2620", color: "#b5aca4", border: "1px solid #4a3f35", borderRadius: 3, cursor: "pointer" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#444"; e.currentTarget.style.color = "#ccc"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#4a3f35"; e.currentTarget.style.color = "#888"; }}>
                SVG
              </button>
              <button onClick={e => exportVideo(e.currentTarget, "webm")}
                style={{ padding: "10px 0", fontSize: 9, fontWeight: 500, letterSpacing: "-0.01em", textTransform: "uppercase", fontFamily: "'TestDieGrotesk', sans-serif",
                  background: "#2e2620", color: "#b5aca4", border: "1px solid #4a3f35", borderRadius: 3, cursor: "pointer" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#444"; e.currentTarget.style.color = "#ccc"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#4a3f35"; e.currentTarget.style.color = "#888"; }}>
                WebM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Panel toggle button (when closed) */}
      {!panelOpen && (
        <button onClick={() => setPanelOpen(true)}
          style={{ position: "absolute", top: 20, right: 20, width: 36, height: 36, borderRadius: "50%",
            background: "rgba(59,49,40,0.92)", border: "1px solid rgba(255,255,255,0.08)", color: "#C7BCAB", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(12px)" }}>
          <Icon d={Icons.settings} size={16} />
        </button>
      )}

      <style>{`
@font-face {
  font-family: 'TestDieGrotesk';
  src: url('data:font/woff2;base64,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') format('woff2');
  font-weight: 500;
  font-style: normal;
}

        input[type="range"] { -webkit-appearance: none; appearance: none; background: #4a3f35; border-radius: 2px; outline: none; }
        input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #DF6344; cursor: pointer; border: 2px solid #2e2620; }
        input[type="range"]::-moz-range-thumb { width: 12px; height: 12px; border-radius: 50%; background: #DF6344; cursor: pointer; border: 2px solid #2e2620; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #4a3f35; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #DF6344; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>
    </div>
  );
}
