import DataPage, { DataPreview } from "./Data";
import { policies } from "./policies.js";
import Catalog from "./Catalog";
import ResearchCover from "./ResearchCover";
import { useEffect, useRef, useState } from "react";
import {
  navigation,
  organization,
  categories,
  systemCounts,
  systems,
  benchmarks,
  taskCategories,
  evaluationAreas,
  articles,
  routes,
} from "./content";
import { BrandMark } from "./Mark";
import Liquid from "./Liquid";
import { LogoLab } from "./LogoLab";
import { Icon, Decode, Pattern } from "./Visuals";
const href = (route = "") => "./" + (route ? route + "/" : "");
function Go({ to, children, primary = false }) {
  return (
    <a
      className={"button " + (primary ? "primary" : "")}
      href={to.startsWith("https") ? to : href(to)}
    >
      {children}
      <Icon name={to.startsWith("https") ? "out" : "arrow"} size={16} />
    </a>
  );
}
function Header({ page }) {
  const [open, toggle] = useState(false);
  const [resources, showResources] = useState(false);
  const trigger = useRef(null);
  const mobile = useRef(null);
  const nav = useRef(null);
  const resourcePaths = ["software", "data"];
  const pageLink = ([path, label]) => (
    <a
      key={path}
      href={href(path)}
      aria-current={page === path ? "page" : undefined}
    >
      {label}
    </a>
  );
  useEffect(() => {
    function dismiss(event) {
      if (!trigger.current?.parentElement.contains(event.target))
        showResources(false);
      if (
        !nav.current?.contains(event.target) &&
        !mobile.current?.contains(event.target)
      )
        toggle(false);
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      if (resources) {
        showResources(false);
        trigger.current?.focus();
      } else if (open) {
        toggle(false);
        mobile.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [resources, open]);
  function toggleMenu() {
    showResources(false);
    toggle(!open);
    if (!open)
      requestAnimationFrame(() => nav.current?.querySelector("a")?.focus());
  }
  return (
    <header>
      <a className="brand" aria-label="Hospital World" href="./">
        <BrandMark size={36} />
      </a>
      <nav id="main-nav" ref={nav} className={open ? "open" : ""}>
        {navigation.map((item) => {
          if (item[0] === "data") return null;
          if (item[0] !== "software") return pageLink(item);
          return (
            <div key="resources" className="resources">
              <button
                ref={trigger}
                className={
                  resourcePaths.includes(page)
                    ? "resource-toggle active"
                    : "resource-toggle"
                }
                aria-expanded={resources}
                aria-controls="resource-links"
                onClick={() => showResources(!resources)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    showResources(true);
                    requestAnimationFrame(() =>
                      document.querySelector("#resource-links a")?.focus(),
                    );
                  }
                }}
              >
                {"Resources"}
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  aria-hidden="true"
                >
                  <path
                    d="m2.5 4.5 3.5 3.5 3.5-3.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
              </button>
              <div id="resource-links" hidden={!resources}>
                {navigation
                  .filter(([path]) => resourcePaths.includes(path))
                  .map(pageLink)}
              </div>
            </div>
          );
        })}
      </nav>
      <div className="tools">
        <a href={organization} aria-label="GitHub">
          <Icon name="github" />
        </a>
        <a className="contact" href="mailto:rongshengwang@link.cuhk.edu.cn">
          Contact us
        </a>
        <button
          className="menu"
          ref={mobile}
          aria-controls="main-nav"
          aria-expanded={open}
          aria-label={"Menu"}
          onClick={toggleMenu}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
    </header>
  );
}
function Footer() {
  const contactLink = "mailto:rongshengwang@link.cuhk.edu.cn";
  const email = contactLink.split(":")[1];
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("footer-email"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }
  return (
    <footer>
      <div className="wrap">
        <div className="footer-brand">
          <a href={href()}>
            <strong>
              <BrandMark size={34} />
              Hospital World
            </strong>
          </a>
          <p>The real-world environment for healthcare AI.</p>
        </div>
        <div className="footer-group">
          <h2>Explore</h2>
          {navigation
            .filter(([path]) => path)
            .map(([path, label]) => (
              <a key={path} href={href(path)}>
                {label}
              </a>
            ))}
        </div>
        <div className="footer-group">
          <h2>Terms &amp; Privacy</h2>
          {Object.entries(policies).map(([path, doc]) => (
            <a key={path} href={href(path)}>
              {doc.title}
            </a>
          ))}
        </div>
        <div className="footer-group footer-contact">
          <h2>Contact</h2>
          <div className="footer-mail">
            <a id="footer-email" href={contactLink}>
              {email}
            </a>
            <button
              type="button"
              title={copied ? "Copied" : "Copy email address"}
              aria-label={copied ? "Email copied" : "Copy email address"}
              onClick={copyEmail}
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {copied ? (
                  <path d="m4 12 5 5L20 6" />
                ) : (
                  <>
                    <rect x="8" y="8" width="12" height="13" rx="2" />
                    <path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1" />
                  </>
                )}
              </svg>
            </button>
          </div>
          <a href={organization}>
            <Icon name="github" size={16} /> GitHub{" "}
            <Icon name="out" size={14} />
          </a>
        </div>
        <small>© 2026 Hospital World</small>
      </div>
    </footer>
  );
}
function Lead({ title, over, desc, back }) {
  return (
    <div className="lead">
      {back ? (
        <a className="eyebrow" href={href(back)}>
          ← {routes[back]}
        </a>
      ) : (
        <span className="eyebrow">{over}</span>
      )}
      <h1>{title}</h1>
      <p>{desc}</p>
    </div>
  );
}
function Heading({ children, to }) {
  return (
    <div className="heading">
      <h2>{children}</h2>
      {to && (
        <a href={href(to)}>
          {"View all"} <Icon name="arrow" size={16} />
        </a>
      )}
    </div>
  );
}
function BenchGrid() {
  return (
    <div className="grid">
      {evaluationAreas.map((b) => (
        <a key={b.id} className="bench" href={href("benchmarks/" + b.id)}>
          <div className="eyebrow">
            <i />
            {"In development"}
          </div>
          <Pattern id={b.pattern} />
          <h3>
            {b.name}
            <Icon name="out" />
          </h3>
          <p>{b.summary}</p>
        </a>
      ))}
    </div>
  );
}
function TaskCriteria({ task }) {
  const { label, scope, goal, criteria, evidence } = task;
  return (
    <div className="example-content" key={label}>
      <small>{label}</small>
      <h3>{goal}</h3>
      <p>{scope}</p>
      <h4>What counts as a pass?</h4>
      <ul>
        {criteria.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      <div className="example-evidence">
        <small>Evidence to check</small>
        {evidence}
      </div>
    </div>
  );
}

function EvaluationPage({ area }) {
  const tasks = taskCategories.filter((task) => task.area === area.id);
  return (
    <div className="evaluation-page">
      <div className="evaluation-intro">
        <Lead back="benchmarks" title={area.name} desc={area.summary} />
        <Pattern id={area.pattern} />
      </div>
      <div className="eyebrow">
        <i />
        In development
      </div>
      <section>
        <h2>What we evaluate</h2>
        <div className="evaluation-columns">
          {tasks.map((task) => (
            <TaskCriteria key={task.label} task={task} />
          ))}
        </div>
      </section>
      <section className="evaluation-columns" id="scoring">
        <div>
          <h2>Planned environment</h2>
          <p>{area.environment}</p>
        </div>
        <div>
          <h2>Proposed scoring</h2>
          <p>{area.scoring}</p>
        </div>
      </section>
    </div>
  );
}

function TaskCategories() {
  const [selected, choose] = useState(0);
  useEffect(() => {
    // Preserve previously shared links to a filtered view.
    const id = new URLSearchParams(window.location.search).get("area");
    if (evaluationAreas.some((area) => area.id === id)) {
      window.location.replace(
        new URL(href("benchmarks/" + id), document.baseURI),
      );
    }
  }, []);
  return (
    <section className="bench-examples" id="examples">
      <h2>Healthcare agent tasks</h2>
      <p>
        Explore the work healthcare agents can take on and how we propose to
        evaluate each task.
      </p>
      <div className="example-layout">
        <div
          className="example-options"
          role="group"
          aria-label="Choose a task category"
        >
          {taskCategories.map(({ label }, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={selected === i}
              aria-controls="example-outcomes"
              onClick={() => choose(i)}
            >
              <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
              {label}
              <Icon name="arrow" size={16} />
            </button>
          ))}
        </div>
        <div id="example-outcomes" aria-live="polite" aria-atomic="true">
          <TaskCriteria task={taskCategories[selected]} />
        </div>
      </div>
    </section>
  );
}
function ResearchRows({ list = articles }) {
  return list.map((a) => (
    <a key={a.slug} className="row article" href={href("blog/" + a.slug)}>
      <time>{a.date}</time>
      <div>
        <h3>{a.title}</h3>
        <p>{a.summary}</p>
      </div>
      <ResearchCover slug={a.slug} />
      <Icon name="out" />
    </a>
  ));
}
const systemDescriptions = {
  HIS: [
    "Hospital Information Systems",
    "Register patients, schedule visits, manage billing and track pharmacy stock.",
  ],
  EMR: [
    "Electronic Medical Records",
    "Review patient histories and document visits.",
  ],
  LIS: [
    "Laboratory Information Systems",
    "Track specimens and review lab results.",
  ],
  PACS: [
    "Medical Imaging Systems",
    "Find imaging studies and view related scans.",
  ],
  FHIR: [
    "Healthcare Data Exchange",
    "Query and exchange standardized clinical records.",
  ],
};
function SystemMap() {
  const [largest, next, ...rest] = [...categories].sort(
    (a, b) => systemCounts[b] - systemCounts[a],
  );
  const remaining = systems.length - systemCounts[largest];
  function tile(category) {
    const count = systemCounts[category];
    const [label, description] = systemDescriptions[category];
    return (
      <a
        key={category}
        data-kind={category}
        aria-describedby={"map-" + category}
        href={"./software/?category=" + category}
        aria-label={
          category + ", " + count + (count === 1 ? " system" : " systems")
        }
      >
        {category === largest && (
          <svg
            className="system-contours"
            viewBox="0 0 640 320"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {Array.from({ length: 36 }, (_, i) => (
              <path
                key={i}
                d={`M ${110 + i * 6} 360 C ${300 + i * 7} ${80 + i * 7}, ${330 + i * 4} ${450 - i * 12}, 680 ${-60 + i * 6}`}
              />
            ))}
          </svg>
        )}
        <span>
          {category}
          <Icon name="out" size={18} />
        </span>
        <div id={"map-" + category} className="map-copy">
          <b>{label}</b>
          <p>{description}</p>
        </div>
        <strong>{count}</strong>
      </a>
    );
  }
  return (
    <>
      <div
        className="system-map"
        role="group"
        aria-label="Systems by category"
        style={{
          "--split": systemCounts[largest] + "fr " + remaining + "fr",
        }}
      >
        {tile(largest)}
        <div
          className="map-side"
          style={{
            gridTemplateRows:
              systemCounts[next] +
              "fr " +
              (remaining - systemCounts[next]) +
              "fr",
          }}
        >
          {tile(next)}
          <div
            className="map-row"
            style={{
              gridTemplateColumns: rest
                .map((c) => systemCounts[c] + "fr")
                .join(" "),
            }}
          >
            {rest.map(tile)}
          </div>
        </div>
      </div>
      <div className="map-notes">
        {rest.map((c) => (
          <a key={c} href={"./software/?category=" + c}>
            <b>
              {c} · {systemDescriptions[c][0]}
            </b>
            <p>{systemDescriptions[c][1]}</p>
          </a>
        ))}
      </div>
    </>
  );
}
function Home() {
  const [lab, setLab] = useState(false);
  useEffect(() => {
    setLab(new URLSearchParams(location.search).has("logos"));
  }, []);
  return (
    <>
      <div className="hero">
        {lab ? <LogoLab /> : <Liquid />}
        <div className="intro">
          <div className="eyebrow">
            {"Healthcare AI  ·  Research & Evaluation"}
          </div>
          <h1>
            <Decode text="Hospital World" />
          </h1>
          <h2>{"The real-world environment for healthcare AI."}</h2>
          <p>
            {
              "We evaluate how well AI agents perform complex tasks in real-world healthcare settings and study how AI agents interact with hospital software, clinical workflows, and real-world medical data."
            }
          </p>
          <div className="actions">
            <Go primary to="benchmarks">
              {"Explore Benchmarks"}
            </Go>
            <Go to="software">Explore {routes.software}</Go>
          </div>
        </div>
      </div>
      <section>
        <Heading to="benchmarks">Healthcare Agent Evaluation</Heading>
        <BenchGrid />
      </section>
      <section className="systems-section">
        <Heading to="software">{routes.software}</Heading>
        <p className="map-intro">
          We study how AI agents use hospital software to complete everyday
          tasks, from scheduling a visit to finding the right lab result in a
          patient’s record.
        </p>
        <p>
          <strong>{systems.length}</strong> systems across{" "}
          <strong>{categories.length}</strong> categories
        </p>
        <SystemMap />
      </section>
      <section className="data-preview" id="real-world-data">
        <Heading to="data">Real-World Data</Heading>
        <p className="map-intro">
          We bring together clinical notes, medical images, diagnostic reports,
          laboratory results and treatment records to capture each patient’s
          journey from admission to discharge.
        </p>
        <DataPreview />
      </section>
      <section>
        <Heading to="blog">{routes.blog}</Heading>
        <ResearchRows />
      </section>
    </>
  );
}
function System({ s }) {
  return (
    <article>
      <Lead
        title={s.name}
        back="software"
        desc={systemDescriptions[s.category][0]}
      />
      <h2>About this category</h2>
      <p>{systemDescriptions[s.category][1]}</p>
      <a className="button" href={href("software") + "?category=" + s.category}>
        Browse {s.category} software <Icon name="arrow" size={16} />
      </a>
    </article>
  );
}
function Benchmark({ b }) {
  return (
    <>
      <article>
        <Lead back="benchmarks" title={b.name} desc={b.summary} />
        <div className="eyebrow">
          <i />
          {"In development"}
        </div>
        <h2>{"Task design"}</h2>
        <p>{b.tasks}</p>
        <blockquote>
          <small>{"Synthetic example"}</small>
          {b.example}
        </blockquote>
        <h2>{"Planned environment"}</h2>
        <p>{b.environment}</p>
        <div className="actions">
          {systems
            .filter((s) => s.status !== 3 && s.related.includes(b.slug))
            .slice(0, 4)
            .map((s) => (
              <Go key={s.slug} to={"software/" + s.slug}>
                {s.name}
              </Go>
            ))}
        </div>
        <h2 id="scoring">Proposed scoring</h2>
        {b.metrics.map(([en, desc]) => (
          <div className="metric" key={en}>
            <strong>{en}</strong>
            <p>{desc}</p>
          </div>
        ))}
        <p>
          {
            "Report each metric separately. A missing denominator is marked unavailable. Review failed steps alongside final states."
          }
        </p>
        <h2>{"Leaderboard"}</h2>
        {b.results.length ? (
          b.results.map((r) => (
            <p key={r.model + r.version + r.metric}>
              <a href={r.source}>
                {r.model} · {r.version} ↗
              </a>{" "}
              {r.metric} {r.score} ({r.interval}) · {r.cost} · {r.tokens} tokens
            </p>
          ))
        ) : (
          <p>
            {
              "No results published yet. Future releases will identify the benchmark version, models, scores, confidence intervals, cost and token use."
            }
          </p>
        )}
      </article>
      <section>
        <Heading>{"Related blog posts"}</Heading>
        <ResearchRows
          list={articles.filter((a) => a.related.includes(b.slug))}
        />
      </section>
    </>
  );
}
function PolicyPage({ doc }) {
  return (
    <article className="policy">
      <Lead
        over="Hospital World · Draft · 15 December 2026"
        title={doc.title}
        desc={doc.intro}
      />
      {doc.sections.map(([title, body]) => (
        <div key={title}>
          <h2>{title}</h2>
          <p>{body}</p>
        </div>
      ))}
      <h2>Contact Hospital World</h2>
      <p>
        Send questions about this draft to{" "}
        <a href="mailto:rongshengwang@link.cuhk.edu.cn">
          rongshengwang@link.cuhk.edu.cn
        </a>
        .
      </p>
      <div className="policy-links">
        {Object.entries(policies)
          .filter(([, other]) => other !== doc)
          .map(([path, other]) => (
            <a key={path} href={href(path)}>
              {other.title}
              <Icon name="arrow" />
            </a>
          ))}
      </div>
    </article>
  );
}
function Page({ page, slug }) {
  if (Object.hasOwn(policies, page)) return <PolicyPage doc={policies[page]} />;
  if (page === "software")
    return slug ? (
      <System s={systems.find((s) => s.slug === slug)} />
    ) : (
      <Catalog />
    );
  if (page === "benchmarks") {
    const area = evaluationAreas.find((item) => item.id === slug);
    if (area) return <EvaluationPage area={area} />;
    return slug ? (
      <Benchmark b={benchmarks.find((b) => b.slug === slug)} />
    ) : (
      <>
        <Lead
          title="Hospital World"
          over={"Benchmarks"}
          desc={
            "Four benchmarks in development for healthcare agents. Explore the proposed tasks, environments and scoring methods."
          }
        />
        <BenchGrid />
        <TaskCategories />
      </>
    );
  }
  if (page === "data") return <DataPage />;
  if (page === "blog") {
    if (!slug)
      return (
        <>
          <Lead
            over="Hospital World"
            title={routes.blog}
            desc={"Catch up on our latest progress."}
          />
          <ResearchRows />
        </>
      );
    const a = articles.find((item) => item.slug === slug);
    return (
      <article>
        <Lead back="blog" title={a.title} desc={a.summary} />
        <small>{a.date} · Hospital World</small>
        {a.sections.map(([heading, ...paragraphs]) => (
          <div key={heading}>
            <h2>{heading}</h2>
            {paragraphs.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
        ))}
        {a.references.length > 0 && (
          <div className="blog-sources">
            <h2>References</h2>
            <ol>
              {a.references.map(([title, url]) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        )}
        <section>
          <Heading>Explore Hospital World</Heading>
          {["benchmarks", "software", "data"].map((key) => (
            <a className="related" key={key} href={href(key)}>
              {routes[key]}
              <Icon name="arrow" />
            </a>
          ))}
        </section>
      </article>
    );
  }
  return <Home />;
}
function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    function update() {
      setVisible(window.scrollY > Math.min(240, window.innerHeight * 0.4));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  function returnToTop() {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    document.querySelector("header .brand")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
  }

  return (
    <button
      type="button"
      className="back-to-top"
      data-visible={visible}
      aria-label="Back to top"
      title="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={returnToTop}
    >
      <Icon name="arrow" size={21} />
    </button>
  );
}

export default function App({ route }) {
  const [page, slug] = route.split("/");
  return (
    <>
      <Header page={page} />
      <main className="wrap">
        <Page page={page} slug={slug} />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
