import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  memo,
} from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import {
  LayoutGrid,
  Bookmark,
  LibraryBig,
  Search,
  Sun,
  Moon,
  Globe2,
  SlidersHorizontal,
  ChevronDown,
  Check,
  RotateCcw,
  Grid2x2,
  Grid3x3,
  X,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Link2,
  CheckCircle2,
  MinusCircle,
  Compass,
  CodeXml,
  Layers3,
  LayoutDashboard,
  Download,
} from "lucide-react";
import Scene from "./Scenes.jsx";
import { resources, styles, categories, items } from "./data";
import "./main.css";
function useLocal(key, fallback) {
  const [v, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {}
  }, [v, key]);
  return [v, set];
}
// Respect the OS setting for automatic previews. Explicit replay is always available.
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Normalised time keeps the same scene scrubbable at any playback rate.
function usePlayback(item, speed = 1) {
  const [p, setP] = useState(1),
    [playing, setPlaying] = useState(false);
  const frame = useRef(0),
    pos = useRef(1),
    rate = useRef(speed);
  rate.current = speed;
  const pause = () => {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  };
  const seek = (value) => {
    pause();
    pos.current = value;
    setP(value);
  };
  const start = useCallback(
    (from = 0) => {
      cancelAnimationFrame(frame.current);
      let t0 = null;
      pos.current = from;
      setP(from);
      setPlaying(true);
      function advance(t) {
        if (t0 === null) t0 = t;
        const v = Math.min(
          1,
          pos.current + (rate.current * (t - t0)) / item.duration,
        );
        pos.current = v;
        t0 = t;
        setP(v);
        if (v < 1) frame.current = requestAnimationFrame(advance);
        else setPlaying(false);
      }
      frame.current = requestAnimationFrame(advance);
    },
    [item],
  );
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return { p, playing, start, pause, seek };
}
// Scale each miniature composition as one unit, both in cards and in the player.
const Canvas = memo(function Canvas({ item, p }) {
  const box = useRef(null);
  useLayoutEffect(() => {
    const el = box.current;
    // Read the width already measured by the browser. Reading clientWidth
    // after writing styles on every card can force repeated layout work.
    const observer = new ResizeObserver(([entry]) => {
      el.style.setProperty("--sc", entry.contentRect.width / 400);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={box} className="canvas" aria-hidden="true">
      <Scene item={item} p={p} />
    </div>
  );
});
function Save({ yes, onClick, title }) {
  return (
    <button
      type="button"
      aria-pressed={yes}
      className={"iconbtn save" + (yes ? " saved" : "")}
      onClick={onClick}
      title={yes ? "Remove from saved" : "Save example"}
      aria-label={(yes ? "Unsave " : "Save ") + title}
    >
      <Bookmark
        size={20}
        strokeWidth={1.75}
        fill={yes ? "currentColor" : "none"}
      />
    </button>
  );
}
function Card({ item, save, yes, open }) {
  const { p, start, playing } = usePlayback(item);
  const root = useRef(null);
  useEffect(() => {
    if (reduce()) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          observer.disconnect();
          if (!document.querySelector("dialog[open]")) start();
        }
      },
      { threshold: 0.32 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [start]);
  return (
    <article className="card" ref={root}>
      <div
        className="media"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !reduce() && !playing) start();
        }}
      >
        {/* Demo text is an illustration. Give the overlaid button a separate accessible name. */}
        <Canvas item={item} p={p} />
        <button
          className="media-open"
          aria-label={"Open " + item.name}
          onClick={open}
        />
        <button
          className="replay"
          title="Replay"
          aria-label={"Replay " + item.name}
          onClick={() => start()}
        >
          <RotateCcw size={15} strokeWidth={2.1} />
        </button>
      </div>
      <div className="caption">
        <div>
          <h2>
            <button onClick={open}>{item.name}</button>
          </h2>
          <div className="meta">
            <span>{item.category}</span>
            <i />
            <span>{item.style}</span>
            <i />
            {item.duration}ms
          </div>
        </div>
        <Save yes={yes} onClick={save} title={item.name} />
      </div>
    </article>
  );
}
function StyleFilter({ value, set }) {
  const [open, setOpen] = useState(false),
    root = useRef(null),
    btn = useRef(null);
  useEffect(() => {
    if (!open) return;
    function click(e) {
      if (!root.current.contains(e.target)) setOpen(false);
    }
    function key(e) {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current.focus();
      }
    }
    document.addEventListener("pointerdown", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", click);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div
      className="style-filter"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={btn}
        className={"style-btn " + (value ? "applied" : "")}
        onClick={() => setOpen(!open)}
        aria-label={"Filter by style: " + (value || "All styles")}
        aria-expanded={open}
      >
        <SlidersHorizontal size={16} />
        {value || "All styles"}
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="style-list">
          {["", ...Object.keys(styles)].map((s) => (
            <button
              key={s}
              aria-pressed={s === value}
              onClick={() => {
                set(s);
                setOpen(false);
                btn.current.focus();
              }}
            >
              <span>
                <strong>{s || "All styles"}</strong>
                {s && <small>{styles[s]}</small>}
              </span>
              {s === value && <Check size={17} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Player({ item }) {
  const [speed, setSpeed] = useState(1);
  const { p, start, seek, pause, playing } = usePlayback(item, speed);
  // Start before the first paint so autoplay never flashes the end frame.
  useLayoutEffect(() => {
    if (!reduce()) start();
  }, [start]);
  const action = playing ? "Pause" : p === 1 ? "Replay" : "Play";
  const play = () => (playing ? pause() : start(p === 1 ? 0 : p));
  return (
    <div className="player">
      <div className="media">
        <Canvas item={item} p={p} />
        <button
          className="player-image"
          onClick={play}
          aria-label={action + " animation"}
        />
      </div>
      <div className="transport">
        <button
          className="main-play"
          type="button"
          title={action}
          aria-label={action}
          onClick={play}
        >
          {playing ? (
            <Pause size={16} fill="currentColor" />
          ) : p === 1 ? (
            <RotateCcw size={17} />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        <input
          type="range"
          aria-label="Animation position"
          min="0"
          max={item.duration}
          step="1"
          value={Math.round(p * item.duration)}
          onChange={(e) => seek(+e.target.value / item.duration)}
          style={{ "--played": 100 * p + "%" }}
        />
        <span>{Math.round(p * item.duration)}ms</span>
        <label className="speed">
          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(e) => setSpeed(+e.target.value)}
          >
            {[0.25, 0.5, 1, 1.5, 2].map((v) => (
              <option key={v} value={v}>
                {v}×
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
    </div>
  );
}
function Reference({ code, short = false }) {
  const [name, info, url] = resources[code];
  return (
    <a
      className={short ? "ref mini" : "ref"}
      target="_blank"
      rel="noreferrer"
      href={"https://" + url}
    >
      <div>
        <strong>{name}</strong>
        {!short && <p>{info}</p>}
      </div>
      <Link2 size={17} />
    </a>
  );
}
function Detail({ item, collection, close, setId, yes, save }) {
  const d = useRef(null),
    scroll = useRef(null);
  const index = collection.findIndex((x) => x.id === item.id);
  function step(v) {
    setId(collection[(index + v + collection.length) % collection.length].id);
  }
  useLayoutEffect(() => {
    const el = d.current;
    el.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = old;
    };
  }, []);
  useEffect(() => {
    scroll.current.scrollTop = 0;
  }, [item]);
  return (
    <dialog
      ref={d}
      aria-labelledby="demo-title"
      className="detail"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === d.current) close();
      }}
      onKeyDown={(e) => {
        if (["INPUT", "SELECT"].includes(e.target.tagName)) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div className="detail-body">
        <div className="dialog-top">
          <div className="pair-actions">
            {collection.length > 1 && (
              <>
                <button
                  className="iconbtn"
                  aria-label="Previous example"
                  onClick={() => step(-1)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  className="iconbtn"
                  aria-label="Next example"
                  onClick={() => step(1)}
                >
                  <ChevronRight size={20} />
                </button>
                <span>
                  {index + 1} / {collection.length}
                </span>
              </>
            )}
          </div>
          <div className="pair-actions">
            <Save title={item.name} yes={yes} onClick={save} />
            <button className="iconbtn" aria-label="Close" onClick={close}>
              <X size={22} />
            </button>
          </div>
        </div>
        <div className="detail-scroll" ref={scroll}>
          <div className="detail-grid">
            <div>
              <Player key={item.id} item={item} />
              <div className="specs">
                <span>{item.category}</span>
                <span>{item.style}</span>
                <span>{item.curve}</span>
                <span>{item.duration}ms</span>
              </div>
              <SourceLink />
            </div>
            <div className="notes">
              <h2 id="demo-title">{item.name}</h2>
              <p>{item.notice}</p>
              <h3>
                <CheckCircle2 size={16} color="#15966a" />
                When to use it
              </h3>
              <p>{item.use}</p>
              <h3>
                <MinusCircle size={16} color="#e87739" />
                When to hold back
              </h3>
              <p>{item.avoid}</p>
              <div className="reads">
                <h3>Further reading</h3>
                <Reference short code={item.resource} />
                <Reference short code={item.related} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
function SourceLink() {
  return (
    <a
      className="source"
      href="./motion-index-react.zip"
      download="motion-index-react.zip"
    >
      <Download size={16} />
      Download React source
    </a>
  );
}
export function ResourcePage({ query }) {
  const codes = Object.keys(resources).filter((code) =>
    resources[code]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  return (
    <div className="resources">
      <div className="page-head">
        <h1>Resources</h1>
        <SourceLink />
      </div>
      {codes.length === 0 && (
        <p className="no-ref">
          No matching resources. Try “charts” or “scroll”.
        </p>
      )}
      {["Inspiration", "Principles", "Implementation"].map((g, i) => {
        const Icon = [Compass, Layers3, CodeXml][i],
          links = codes.filter((code) => resources[code][3] === g);
        return (
          links.length > 0 && (
            <section key={g}>
              <h2>
                <Icon size={21} />
                {g}
              </h2>
              <div className="ref-grid">
                {links.map((k) => (
                  <Reference key={k} code={k} />
                ))}
              </div>
            </section>
          )
        );
      })}
    </div>
  );
}
const pages = [
  ["Gallery", LayoutGrid],
  ["Saved", Bookmark],
  ["Resources", LibraryBig],
];
export function App() {
  const [page, setPage] = useState("Gallery"),
    [section, setSection] = useState(0),
    [category, setCategory] = useState("All"),
    [style, setStyle] = useState(""),
    [query, setQuery] = useState(""),
    [selected, setId] = useState(null);
  const [saved, setSaved] = useLocal("mi-saves", []),
    [density, setDensity] = useLocal("mi-layout", 3),
    [dark, setDark] = useLocal("mi-dark", false);
  const search = useRef(null);
  useEffect(() => {
    document.documentElement.dataset.mode = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = dark
      ? "#161618"
      : "#ffffff";
  }, [dark]);
  useEffect(() => {
    const keys = (e) => {
      if (selected) return;
      if (
        (e.key === "/" && document.activeElement !== search.current) ||
        ((e.metaKey || e.ctrlKey) && e.key === "k")
      ) {
        e.preventDefault();
        search.current?.focus();
        search.current?.select();
      }
      if (e.key === "Escape" && document.activeElement === search.current) {
        setQuery("");
        search.current.blur();
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [selected]);
  const toggle = (id) =>
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  const reset = () => {
    setCategory("All");
    setStyle("");
    setQuery("");
  };
  const navigate = (n) => {
    reset();
    setPage(n);
    if (n === "Gallery") setSection(0);
    window.scrollTo(0, 0);
  };
  const showAll = page === "Saved" || !!query.trim();
  const current = items.filter(
    (i) =>
      (page !== "Saved" || saved.includes(i.id)) &&
      (showAll || i.section === section) &&
      (category === "All" || category === i.category) &&
      (!style || i.style === style) &&
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((q) =>
          [
            i.name,
            i.category,
            i.style,
            i.curve,
            i.section ? "websites" : "data apps",
            i.notice,
            i.use,
          ]
            .join(" ")
            .toLowerCase()
            .includes(q),
        ),
  );
  // The player and the gallery share a single filtered list. An independent
  // snapshot would still contain entries removed while the dialog was open.
  const selectedItem = current.find((i) => i.id === selected);
  function toggleInPlayer() {
    if (page === "Saved") {
      const index = current.findIndex((item) => item.id === selected);
      const neighbor = current[index + 1] ?? current[index - 1];
      setId(neighbor?.id ?? null);
    }
    toggle(selected);
  }
  const isEmpty = page === "Saved" && saved.length === 0;
  return (
    <>
      <header className="site-header">
        <div className="wrap top">
          <button className="logo" onClick={() => navigate("Gallery")}>
            <img src="./mark.svg" width="37" height="34" alt="" />
            Motion Index
          </button>
          <nav aria-label="Primary">
            {pages.map(([n, I]) => (
              <button
                key={n}
                className={page === n ? "selected" : ""}
                aria-current={page === n ? "page" : undefined}
                onClick={() => navigate(n)}
              >
                <I size={17} strokeWidth={1.9} />
                {n}
                {n === "Saved" && saved.length > 0 && (
                  <small>{saved.length}</small>
                )}
              </button>
            ))}
          </nav>
          <div className="utilities">
            <div className="search">
              <Search size={17} />
              <input
                type="text"
                aria-label="Search"
                ref={search}
                placeholder={
                  page === "Resources"
                    ? "Search resources…"
                    : "Search animations…"
                }
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCategory("All");
                  setStyle("");
                }}
              />
              {query ? (
                <button
                  aria-label="Clear search"
                  className="iconbtn"
                  onClick={() => {
                    setQuery("");
                    search.current.focus();
                  }}
                >
                  <X size={15} />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
            <button
              className="iconbtn theme"
              title={dark ? "Light mode" : "Dark mode"}
              aria-label={dark ? "Light mode" : "Dark mode"}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {page === "Resources" ? (
          <ResourcePage query={query} />
        ) : (
          <>
            <div className="page-head">
              <h1>
                {page === "Saved"
                  ? "Saved animations"
                  : query.trim()
                    ? "Search results"
                    : "Motion gallery"}
              </h1>
              {!showAll && (
                <div className="switcher" role="group" aria-label="Collection">
                  {[
                    ["Data apps", LayoutDashboard],
                    ["Websites", Globe2],
                  ].map(([n, I], i) => (
                    <button
                      key={n}
                      aria-pressed={section === i}
                      onClick={() => {
                        setSection(i);
                        reset();
                      }}
                    >
                      <I size={17} />
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {!isEmpty && (
              <div className="filterbar">
                {!showAll ? (
                  <div className="chips" role="group" aria-label="Category">
                    {["All", ...categories[section]].map((n) => (
                      <button
                        key={n}
                        aria-pressed={category === n}
                        onClick={() => setCategory(n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="result-count">
                    {current.length}{" "}
                    {current.length === 1 ? "animation" : "animations"}
                  </div>
                )}
                <div className="controls">
                  <StyleFilter value={style} set={setStyle} />
                  <span className="vertical" />
                  <div className="density">
                    {[3, 2].map((n) => (
                      <button
                        className="iconbtn"
                        key={n}
                        aria-label={n + " columns"}
                        title={n + " columns"}
                        aria-pressed={density === n}
                        onClick={() => setDensity(n)}
                      >
                        {n === 3 ? (
                          <Grid3x3 size={19} />
                        ) : (
                          <Grid2x2 size={19} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {current.length ? (
              <div className={"gallery grid-" + density}>
                {current.map((i) => (
                  <Card
                    key={i.id}
                    item={i}
                    save={() => toggle(i.id)}
                    yes={saved.includes(i.id)}
                    open={() => setId(i.id)}
                  />
                ))}
              </div>
            ) : (
              <section className="empty">
                {isEmpty ? <Bookmark size={32} /> : <Search size={32} />}
                <h2>
                  {isEmpty ? "No saved animations yet" : "No animations found"}
                </h2>
                <p>
                  {isEmpty
                    ? "Use the bookmark on any example to save it in this browser."
                    : "Try a different term, category or motion style."}
                </p>
                <button onClick={isEmpty ? () => navigate("Gallery") : reset}>
                  {isEmpty ? "Browse gallery" : "Clear filters"}
                </button>
              </section>
            )}
          </>
        )}
      </main>
      {selectedItem && (
        <Detail
          item={selectedItem}
          collection={current}
          close={() => setId(null)}
          setId={setId}
          save={toggleInPlayer}
          yes={saved.includes(selected)}
        />
      )}
    </>
  );
}
if (typeof document !== "undefined")
  createRoot(document.getElementById("root")).render(<App />);
