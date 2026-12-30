import React, { useId } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  FileSpreadsheet,
  Mail,
  Activity,
  CheckCircle2,
  Truck,
  Package,
  ShoppingBag,
  Heart,
  Menu,
  X,
  AudioLines,
  Ellipsis,
} from "lucide-react";
import "./scenes.css";
// part maps a sub-interval to 0..1. Apply an easing to it to offset individual elements.
const clamp = (x) => Math.min(1, Math.max(0, x));
const part = (x, a, b) => clamp((x - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const smooth = (x) => x * x * (3 - 2 * x);
const spring = (x) => (x === 1 ? 1 : 1 - Math.cos(x * 10) * Math.exp(-6 * x));
const move = (y = 0, s = 1, x = 0) => ({
  transform: "translate(" + x + "px," + y + "px) scale(" + s + ")",
});
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const curve =
  "M0 88 C9 88 14 74 23 73 S37 81 46 75 S63 49 74 52 S87 63 96 62 S112 47 121 48 S134 57 143 51 S157 26 170 27 S186 42 196 41 S211 39 219 30 S234 7 248 9 S267 26 277 19 S286 7 293 5";
function Revenue({ p }) {
  const id = useId().replace(/:/g, "");
  const q = out(p),
    clip = 8 + q * 292;
  return (
    <div className="panel revenue">
      <div className="small-title">Total revenue</div>
      <div className="number-line">
        <b>$48,250</b>
        <span className="positive">
          <ArrowUpRight size={13} strokeWidth={2.5} />
          12.8%
        </span>
      </div>
      <svg
        width="303"
        height="110"
        viewBox="-5 -5 303 110"
        className="revenue-plot"
      >
        <defs>
          <linearGradient id={"g" + id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9064fa" stopOpacity=".33" />
            <stop offset="100%" stopColor="#9064fa" stopOpacity=".01" />
          </linearGradient>
          <clipPath id={"clip" + id}>
            <rect x="-4" y="-4" width={clip + 2} height="114" />
          </clipPath>
        </defs>
        {[12, 40, 68, 96].map((n) => (
          <path
            key={n}
            d={"M0 " + n + "h293"}
            stroke="#e6e3ed"
            strokeDasharray="3 3"
          />
        ))}
        <g clipPath={"url(#clip" + id + ")"}>
          <path d={curve + " L293 100 L0 100Z"} fill={"url(#g" + id + ")"} />
          <path
            d={curve}
            fill="none"
            stroke="#7952ec"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
        </g>
        <g opacity={part(q, 0.985, 1)}>
          <circle cx="293" cy="5" r="9" fill="#8261e7" opacity=".17" />
          <circle
            cx="293"
            cy="5"
            r="5"
            fill="#7952ec"
            stroke="white"
            strokeWidth="2"
          />
        </g>
      </svg>
      <div className="axis">
        {["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
    </div>
  );
}
// Rows have stable identities. The visual offset is interpolated from the old order.
const people = ["Olivia Bennett", "Arjun Mehta", "Zoe Carter", "Noah Miller"];
const scores = [9840, 8620, 7950, 6420];
function Ranking({ p }) {
  const q = smooth(part(p, 0.1, 0.9)),
    lift = Math.sin(q * Math.PI);
  return (
    <div className="panel ranking">
      <div className="rank-head">
        <span>Rank</span>
        <span>Member</span>
        <span>Score</span>
      </div>
      {people.map((n, i) => {
        const offset = [2, -1, -1, 0][i],
          y = offset * (1 - q) * 41;
        return (
          <div
            className={"rank-row r" + i}
            key={i}
            style={{
              top: 36 + 41 * i,
              zIndex: i === 0 ? 2 : 1,
              ...move(y, 1 + (i === 0 ? 0.046 * lift : 0)),
              boxShadow:
                i === 0
                  ? "0 6px 19px rgba(54,33,18," + lift * 0.17 + ")"
                  : "none",
            }}
          >
            <span className="place">{i + 1 + (q < 0.53 ? offset : 0)}</span>
            <span className={"face f" + i}></span>
            <span>{n}</span>
            <strong>
              {fmt(scores[i] - (i === 0 ? (1 - out(p)) * 2700 : 0))}
            </strong>
          </div>
        );
      })}
    </div>
  );
}
const values = [
  28, 38, 44, 33, 42, 36, 25, 15, 20, 39, 35, 52, 62, 50, 56, 43, 57, 65, 86,
  75, 62, 71, 66, 79, 92, 83, 99, 110,
];
function Ticker({ p }) {
  const q = out(p),
    last = 67842.5 - 179.1 * (1 - q);
  return (
    <div className="panel ticker">
      <div className="pair">
        <span className="bitcoin">₿</span> BTC/USD{" "}
        <span className="live">
          <i
            style={{
              boxShadow:
                "0 0 0 " + (2 + 4 * Math.sin(p * Math.PI)) + "px #31ddaa24",
            }}
          />
          Live
        </span>
      </div>
      <div className="number-line">
        <b>
          $
          {last.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </b>
        <span className="gain">+2.48%</span>
      </div>
      <svg
        className="candles"
        width="303"
        height="115"
        viewBox="0 0 303 123"
        preserveAspectRatio="none"
      >
        {[18, 48, 78, 108].map((n) => (
          <path
            key={n}
            d={"M0 " + n + "h303"}
            stroke="#343a42"
            strokeDasharray="3 4"
          />
        ))}
        {values.slice(1).map((v, i) => {
          const start = values[i],
            t = out(part(p, (i - 23) * 0.21, (i - 23) * 0.21 + 0.36)),
            x = 5 + i * 11.25,
            y1 = 118 - start * 0.94,
            y2 = 118 - (start + (v - start) * t) * 0.94,
            clr = v > start ? "#3ee1b7" : "#fc7f78";
          return (
            <g key={i} opacity={i < 23 ? 1 : t}>
              <path
                d={
                  "M" +
                  x +
                  " " +
                  (Math.min(y1, y2) - 6 - (i % 4)) +
                  "V" +
                  (Math.max(y1, y2) + 5 + (i % 5))
                }
                stroke={clr}
                strokeWidth="1.2"
              />
              <rect
                x={x - 3.1}
                y={Math.min(y1, y2)}
                width="6.2"
                height={Math.max(3, Math.abs(y2 - y1))}
                rx="1.1"
                fill={clr}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
function Steps({ p }) {
  const a = spring(part(p, 0.03, 0.67)),
    b = out(part(p, 0.19, 0.9)),
    d = spring(part(p, 0.4, 1));
  return (
    <div className="panel steps">
      <div className="panel-title">
        Account setup <span>Step {b > 0.7 ? "2" : "1"} of 3</span>
      </div>
      <div className="step-nodes">
        <div className="step-track">
          <i style={{ width: b * 50 + "%" }} />
        </div>
        {["Profile", "Workspace", "Invite team"].map((s, i) => (
          <div
            key={s}
            className={
              "node " + (i === 0 ? "complete" : i === 1 && b > 0.7 ? "now" : "")
            }
          >
            <b
              style={move(
                0,
                1 +
                  (i === 0
                    ? Math.sin(Math.PI * a) * 0.16
                    : i === 1
                      ? (d - 1) * 0.16
                      : 0),
              )}
            >
              {i === 0 && p > 0.16 ? (
                <Check size={20} strokeWidth={3} style={move(0, a)} />
              ) : (
                i + 1
              )}
            </b>
            <span>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
function Donut({ p }) {
  const path = 2 * Math.PI * 48;
  return (
    <div className="panel donut">
      <div className="panel-title">
        Traffic sources
        <Ellipsis size={18} color="#9999a5" />
      </div>
      <div className="donut-main">
        <div className="ring">
          <svg viewBox="0 0 120 120" width={137} height={137}>
            {[
              [0, 0.54, "#7959ef"],
              [0.54, 0.29, "#ff8666"],
              [0.83, 0.17, "#f3b1cf"],
            ].map(([s, v, c], i) => (
              <circle
                key={c}
                cx="60"
                cy="60"
                r="48"
                stroke={c}
                strokeWidth="15"
                fill="none"
                strokeDasharray={
                  Math.max(0, Math.min(v - 0.012, smooth(p) - s)) * path +
                  " " +
                  path
                }
                transform={"rotate(" + (-90 + s * 360) + " 60 60)"}
              />
            ))}
          </svg>
          <b>
            24.8k<small>Visits</small>
          </b>
        </div>
        <div className="legend">
          {["Organic", "Direct", "Social"].map((v, i) => (
            <div key={v}>
              <i style={{ background: ["#7959ef", "#ff8666", "#f3b1cf"][i] }} />
              {v}
              <b>{[54, 29, 17][i]}%</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
function Toast({ p }) {
  const a = spring(p),
    b = out(p);
  return (
    <div className="toast-stack">
      {[2, 1, 0].map((i) => (
        <div
          key={i}
          className="panel notif"
          style={{
            ...move(
              i === 0 ? (1 - a) * -47 : (i - 1 + a) * 17,
              1 - (i === 0 ? 0 : i - 1 + b) * 0.07,
            ),
            opacity: i === 0 ? part(p, 0, 0.22) : 1,
          }}
        >
          <span className="notice-check">
            <Check strokeWidth={3} size={19} />
          </span>
          <div>
            <strong>
              {["Export complete", "Changes saved", "Sync complete"][i]}
            </strong>
            <p>
              {
                [
                  "Your report is ready to download.",
                  "All edits have been saved.",
                  "Files are up to date.",
                ][i]
              }
            </p>
          </div>
          <X color="#999" size={15} />
        </div>
      ))}
    </div>
  );
}
function Filter({ p }) {
  const a = out(part(p, 0.28, 1)),
    b = out(part(p, 0.02, 0.45));
  return (
    <div className="panel orders">
      <div className="panel-title">
        Invoices
        <span className="paid-pill">
          {" "}
          {p > 0.22 ? "Paid" : "All"} <ChevronDown size={12} />
        </span>
      </div>
      <div className="ord-head">
        <span>Invoice</span>
        <span>Status</span>
        <span>Amount</span>
      </div>
      <div className="rows-viewport">
        {[1, 0, 1, 1].map((paid, i) => (
          <div
            key={i}
            className="ord-row"
            style={{ opacity: paid ? 1 : 1 - b, ...move(i > 1 ? -a * 34 : 0) }}
          >
            <span>#INV-{174 - i}</span>
            <em className={paid ? "paid" : ""}>{paid ? "Paid" : "Pending"}</em>
            <b>${[890, 2350, 645, 1280][i].toLocaleString("en-US")}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
function Bars({ p }) {
  return (
    <div className="panel bar-panel">
      <div className="panel-title">
        Weekly activity
        <Activity size={18} />
      </div>
      <div className="bars">
        {[56, 74, 42, 102, 80, 62, 92].map((n, i) => (
          <div key={i}>
            <div
              className={"pillar " + (i === 3 ? "best" : "")}
              style={{ height: n * out(part(p, i * 0.067, i * 0.067 + 0.57)) }}
            />
            {"MTWTFSS"[i]}
          </div>
        ))}
      </div>
    </div>
  );
}
function Validate({ p }) {
  const a = out(p);
  return (
    <div className="panel email">
      <strong>Work email</strong>
      <div
        className="mail-input"
        style={{ borderColor: "rgba(21,166,113," + Math.max(0.18, a) + ")" }}
      >
        <Mail size={17} color="#7d8289" />
        alex@studio.design
        <CheckCircle2
          color="#0b9c69"
          size={18}
          style={{ ...move(0, 0.6 + 0.4 * a), opacity: a }}
        />
      </div>
      <span style={{ opacity: a, ...move((1 - a) * 4) }}>Email verified</span>
    </div>
  );
}
function Pulse({ p }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className="panel wave">
      <div className="panel-title">
        <AudioLines size={19} />
        Signal monitor<span>2.4 s</span>
      </div>
      <svg width="295" height="118" viewBox="0 0 295 118">
        <defs>
          <linearGradient id={id + "wave"}>
            <stop stopColor="#87dbff" stopOpacity=".14" />
            <stop offset=".7" stopColor="#88f4fa" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
          <clipPath id={id + "slice"}>
            <rect width={295 * p} height="118" />
          </clipPath>
        </defs>
        {[15, 37, 59, 81, 103].map((v) => (
          <path
            key={v}
            d={"M0 " + v + "h295"}
            stroke="#303c53"
            strokeDasharray="2 3"
          />
        ))}
        <g clipPath={"url(#" + id + "slice)"}>
          {Array.from({ length: 73 }, (_, i) => {
            const h =
              4 +
              Math.abs(
                Math.sin(i * 0.54) * 6 +
                  Math.sin(i * 0.085 + 1) * Math.cos(i * 0.135) * 42,
              );
            return (
              <path
                key={i}
                d={"M" + (i * 4 + 2) + " " + (59 - h) + "v" + 2 * h}
                stroke={
                  "hsl(" +
                  (210 - i * 0.7) +
                  ",95%," +
                  (62 + 15 * Math.sin(i * 0.1)) +
                  "%)"
                }
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            );
          })}
        </g>
        <path
          d={"M" + 294 * p + " 7v104"}
          stroke="#ecffff"
          strokeWidth="1.4"
          opacity={p === 1 ? 0.65 : 1}
        />
      </svg>
    </div>
  );
}
function Expand({ p }) {
  const q = smooth(p);
  return (
    <div className="panel expansion">
      {["Order #2849", "Order #2848", "Order #2847"].map((n, i) => (
        <React.Fragment key={n}>
          <div className="order-line">
            <Package size={17} color="#697386" />
            {n}
            <b>${[148, 220, 340][i]}.00</b>
            <ChevronRight
              size={15}
              style={{ transform: i === 0 ? "rotate(" + q * 90 + "deg)" : "" }}
            />
          </div>
          {i === 0 && (
            <div className="shipping" style={{ height: q * 53, opacity: q }}>
              <Truck size={18} />
              In transit <small>Arrives Friday</small>
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
function Upload({ p }) {
  const q = part(p, 0, 0.77),
    a = spring(part(p, 0.76, 1));
  return (
    <div className="panel upload">
      <div className="file-head">
        <span style={move(0, 1 + Math.sin(a * Math.PI) * 0.2)}>
          {q < 1 ? <FileSpreadsheet size={24} /> : <Check size={23} />}
        </span>
        <div>
          <strong>Quarterly report.xlsx</strong>
          <small>{q === 1 ? "Upload complete" : "Uploading file…"}</small>
        </div>
        <b>{Math.floor(q * 100)}%</b>
      </div>
      <div className="progress">
        <i style={{ width: q * 100 + "%" }} />
      </div>
    </div>
  );
}
const Photo = ({ n, style = {} }) => (
  <div className={"photo ph" + n} style={style} />
);
function Mountain({ p }) {
  const q = out(p);
  return (
    <div className="website mountain">
      <Photo n={0} style={move(0, 1.23 - 0.23 * q)} />
      <div className="vignette" />
      <div className="mini-nav">
        <b>Nord.</b>
        <Menu size={17} />
      </div>
      <div className="view-title" style={{ ...move(26 * (1 - q)), opacity: q }}>
        Iceland<small>THE SOUTH COAST</small>
      </div>
    </div>
  );
}
function Product({ p }) {
  const q = out(p);
  return (
    <div className="website headphones">
      <Photo
        n={3}
        style={{ ...move(0, 1.06 + (1 - q) * 0.14, 45 + (1 - q) * 45) }}
      />
      <div
        style={{ ...move(0, 1, -18 * (1 - q)), opacity: q }}
        className="head-label"
      >
        <small>FORMA AUDIO</small>
        <b>H–01</b>
      </div>
    </div>
  );
}
function Poster({ p }) {
  const a = out(part(p, 0, 0.74)),
    b = out(part(p, 0.22, 0.97));
  return (
    <div className="website poster">
      <div
        className="burst"
        style={{
          transform: "rotate(" + a * 85 + "deg) scale(" + (0.4 + 0.6 * b) + ")",
        }}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ transform: "rotate(" + 20 * i + "deg)" }} />
        ))}
      </div>
      <div>
        <span style={move((1 - a) * 100)}>TYPE</span>
      </div>
      <div>
        <span style={move(0, 1, -350 * (1 - b))}>SHIFT</span>
      </div>
    </div>
  );
}
function Curtain({ p }) {
  const q = smooth(part(p, 0, 0.72));
  return (
    <div className="website curtain">
      <Photo n={1} />
      <div
        className="menu-panel"
        style={{ clipPath: "inset(0 " + (1 - q) * 100 + "% 0 0)" }}
      >
        {["Projects", "Studio", "Contact"].map((n, i) => (
          <b
            key={n}
            style={{
              ...move((1 - out(part(p, 0.28 + i * 0.1, 0.72 + i * 0.14))) * 40),
              opacity: part(p, 0.32 + i * 0.1, 0.65 + i * 0.14),
            }}
          >
            {n}
          </b>
        ))}
      </div>
      <div className="mini-nav">
        <b>Forma</b>
        {q > 0.65 ? <X size={17} /> : <Menu size={17} />}
      </div>
    </div>
  );
}
function Reaction({ p }) {
  const q = spring(part(p, 0, 0.9)),
    v = out(p);
  return (
    <div className="reaction">
      <div className="heartbtn" style={move(0, 0.9 + 0.1 * q)}>
        <Heart
          style={{ ...move(0, 0.35 + 0.65 * q), color: "#f34665" }}
          size={47}
          fill={p < 0.06 ? "transparent" : "currentColor"}
        />
      </div>
      {Array.from({ length: 12 }, (_, i) => (
        <i
          key={i}
          style={{
            transform:
              "rotate(" +
              i * 30 +
              "deg) translateY(-" +
              (32 + v * (i % 2 === 0 ? 64 : 87)) +
              "px) scale(" +
              (1 - p) +
              ")",
            background: ["#fa4363", "#fd9462", "#ba71f5"][i % 3],
          }}
        />
      ))}
    </div>
  );
}
function Look({ p }) {
  const a = smooth(part(p, 0, 0.95));
  return (
    <div className="website look">
      <Photo n={1} />
      <div
        className="photo-mask"
        style={{ clipPath: "inset(0 0 0 " + (1 - a) * 100 + "%)" }}
      >
        <Photo n={2} style={move(0, 1.06, (-1 + a) * 48)} />
      </div>
      <div className="mini-nav">
        <b>Atelier</b>
        <small>COLLECTION 04</small>
      </div>
      <b className="look-text">Form in blue</b>
    </div>
  );
}
function Underline({ p }) {
  const q = out(p);
  return (
    <div className="site-nav">
      <span style={{ opacity: 1 - q * 0.35 }}>Home</span>
      <span style={{ opacity: 0.65 + q * 0.35 }}>Work</span>
      <span>Studio</span>
      <span>About</span>
      <i
        style={{
          transform:
            "translateX(" +
            q * 81 +
            "px) scaleX(" +
            (1 + Math.sin(Math.PI * q) * 0.42) +
            ")",
        }}
      />
    </div>
  );
}
function AddCart({ p }) {
  const q = spring(p);
  return (
    <div className="buy">
      <div className="bag" style={move(0, 1 + Math.sin(Math.PI * q) * 0.22)}>
        <ShoppingBag size={32} />
        <b>{p > 0.33 ? 1 : 0}</b>
      </div>
      <div className="buy-label" style={move(-7 * Math.sin(Math.PI * q))}>
        <span style={move(-50 * out(p))}>Add to bag</span>
        <span style={move(50 - 50 * out(p))}>
          <Check size={20} />
          Added to bag
        </span>
      </div>
    </div>
  );
}
const scenes = {
  revenue: Revenue,
  ranking: Ranking,
  ticker: Ticker,
  steps: Steps,
  donut: Donut,
  toast: Toast,
  filter: Filter,
  bars: Bars,
  validate: Validate,
  pulse: Pulse,
  expand: Expand,
  upload: Upload,
  mountain: Mountain,
  headphones: Product,
  poster: Poster,
  menu: Curtain,
  heart: Reaction,
  look: Look,
  nav: Underline,
  cart: AddCart,
};
export default function Scene({ item, p }) {
  const Component = scenes[item.id];
  return (
    <div className={"scene sc-" + item.id}>
      <Component p={p} />
    </div>
  );
}
