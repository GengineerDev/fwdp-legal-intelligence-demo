"use client";
import Home from "./home";
import { useState, useEffect } from "react";
import { get, set } from "idb-keyval";
import {
  LayoutDashboard,
  FolderOpen,
  Files,
  ScanLine,
  Sparkles,
  ShieldCheck,
  History,
  RotateCcw,
  Play,
  Search,
  ArrowRight,
  ChevronRight,
  FileText,
  Clock3,
  Menu,
  Layers,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { Editor, Select, Preview } from "./editor";
import {
  State,
  RecordItem,
  Entry,
  matters,
  types,
  seed,
  retrieve,
  digest,
  scan,
} from "./model";
const names = [
  "Overview",
  "Matters",
  "Documents",
  "Capture",
  "Ask AI",
  "Integrity",
  "Activity",
  "Document details",
  "Edit record",
];
const icons = [
  LayoutDashboard,
  FolderOpen,
  Files,
  ScanLine,
  Sparkles,
  ShieldCheck,
  History,
];
const steps = [
  [
    "Explore the workspace",
    "Look at recent files and the review queue. Select Next to scan a document.",
  ],
  [
    "Capture a page",
    "Invite the attorney to select Use sample scanned document.",
  ],
  [
    "Review the scan",
    "Select Process OCR. Check the text, keep Luntian Trading and select Save reviewed document.",
  ],
  [
    "Find the saved record",
    "Open Storage addendum and compare the scan with its text.",
  ],
  [
    "Ask about notice",
    "Choose the first suggested question, then open the page 2 citation.",
  ],
  [
    "Check the source",
    "Read the termination clause. Does it confirm 30 days of written notice?",
  ],
  [
    "Compare two files",
    "Select Verify original, then Compare altered sample. Look for Match followed by Mismatch.",
  ],
  [
    "Review the activity",
    "Trace the scan, question and two comparisons. Finish returns to the overview.",
  ],
];
const questions = [
  "What is the notice period in the Luntian service agreement?",
  "Summarize the contract and show its major obligations.",
  "Which documents mention the disputed delivery date?",
  "Find the payment deadline in this matter.",
  "What does the document say about lunar mining?",
];
const date = (s: string) =>
  new Date(s).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const key = "fwdp-v1";
export default function Page() {
  const [state, update] = useState<State>(),
    [error, err] = useState(""),
    [screen, show] = useState(0),
    [guide, step] = useState(-1),
    [menu, toggle] = useState(false);
  const [id, pick] = useState("0"),
    [page, P] = useState(0),
    [version, V] = useState(0),
    [search, Q] = useState(""),
    [matter, M] = useState("All matters"),
    [type, T] = useState("All types"),
    [day, D] = useState(""),
    [onlyPending, filterPending] = useState(false),
    [status, H] = useState("All proofs");
  const [question, ask] = useState(""),
    [submitted, submit] = useState(""),
    [hash, calc] = useState(""),
    [action, A] = useState("All actions"),
    [actor, U] = useState("All actors");
  useEffect(() => {
    async function load() {
      let s = await get<State>(key);
      if (!s) {
        s = await seed();
        await set(key, s);
      }
      update(s);
    }
    load().catch(() =>
      err("Enable browser storage and open over HTTPS, then refresh."),
    );
  }, []);
  const [home, setHome] = useState(true);
  if (home)
    return (
      <Home
        enter={(guided) => {
          setHome(false);
          step(guided ? 0 : -1);
          show(0);
          toggle(false);
          window.scrollTo(0, 0);
        }}
      />
    );
  if (!state)
    return <main role="status">{error || "Opening local records…"}</main>;
  const { docs, events } = state;
  const current = docs.find((d) => d.id === id) ?? docs[0],
    record = [current, ...current.history][version] ?? current;
  const pages = record.sources.flatMap((s) =>
    s.text.map((text, j) => ({ s, j, text })),
  );
  const pending = docs.filter((d) => d.pending);
  function persist(next: State) {
    update(next);
    set(key, next)
      .then(() => err(""))
      .catch(() =>
        err(
          "Storage failed. Changes may be lost on reload. Check browser space.",
        ),
      );
  }
  function log(actions: string[], doc?: RecordItem, list = docs) {
    const entries = actions.map((action) => ({
      action,
      time: new Date().toISOString(),
      actor:
        list === docs || action === "Reviewed" ? "Demo reviewer" : doc!.actor,
      id: doc?.id,
    }));
    persist({ docs: list, events: [...entries, ...events] });
  }
  function go(n: number, doc?: RecordItem, p = 0, m = "All matters") {
    step(-1);
    show(n);
    toggle(false);
    pick(doc?.id || "0");
    V(0);
    P(p);
    M(m);
    T("All types");
    D("");
    H("All proofs");
    filterPending(false);
    Q("");
    A("All actions");
    U("All actors");
    calc("");
    submit("");
    ask("");
    window.scrollTo(0, 0);
  }
  function tour(i: number) {
    if (i === 5)
      go(
        7,
        docs.find((d) => d.id === "0"),
        1,
      );
    else go([0, 3, 3, 2, 4, 7, 5, 6][i]);
    step(i);
    window.scrollTo(0, 0);
  }
  function result(d: RecordItem) {
    return (
      events
        .find(
          (e) =>
            e.id === d.id &&
            ["Mismatch", "Match", "Proof registration"].includes(e.action),
        )
        ?.action.replace("Proof registration", "Registered") || "Registered"
    );
  }
  const matched = docs.filter((d) => result(d) === "Match").length;
  function row(d: RecordItem, small = false) {
    return (
      <button
        key={d.id}
        className={"row " + (small ? "small" : "")}
        onClick={() => {
          go(7, d);
          if (guide === 3) step(3);
        }}
      >
        <span className="file">
          <FileText />
        </span>
        <span className="grow min-w-0">
          {d.title}
          <small>{d.matter}</small>
        </span>
        {!small && (
          <>
            <span className="stamp">{date(d.time)}</span>
            <span className={"badge " + (d.pending ? "amber" : "")}>
              {d.pending ? "Needs review" : "Reviewed"}
            </span>
          </>
        )}
        <ChevronRight />
      </button>
    );
  }
  function timeline(entries: Entry[]) {
    return entries.length ? (
      entries.map((e, i) => (
        <div className="event" key={i}>
          <Clock3 />
          <div>
            <b>{e.action}</b> {docs.find((d) => d.id === e.id)?.title}
            <small>
              {e.actor} · {new Date(e.time).toLocaleString()}{" "}
              {e.sample && "· Sample history"}
            </small>
          </div>
        </div>
      ))
    ) : (
      <p>No events match these filters.</p>
    );
  }
  const filtered = docs.filter(
    (d) =>
      (!onlyPending || d.pending) &&
      (matter === "All matters" || d.matter === matter) &&
      (type === "All types" || type === d.type) &&
      (!day || d.time.startsWith(day)) &&
      (status === "All proofs" || result(d) === status) &&
      [d.title, d.matter, d.type, ...d.sources.flatMap((s) => s.text)]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const scope = (
    <Select
      label="Matter"
      value={matter}
      options={["All matters", ...matters]}
      on={(s) => {
        M(s);
        submit("");
      }}
    />
  );
  const time = (
    <label>
      Date (UTC)
      <input type="date" value={day} onChange={(e) => D(e.target.value)} />
    </label>
  );
  const hits = retrieve(filtered, submitted);
  function query(q: string) {
    if (q.trim()) {
      ask(q);
      submit(q);
      log(["Query"]);
    }
  }
  async function compare(files: Blob[]) {
    const value = await digest(files);
    calc(value);
    log([value === current.hash ? "Match" : "Mismatch"], current);
  }
  return (
    <>
      <aside className={menu ? "open" : ""}>
        <button
          aria-label="Homepage"
          className="brand"
          onClick={() => setHome(true)}
        >
          <Layers />
          <div>
            FWDP<small>Legal Intelligence</small>
          </div>
        </button>
        <div className="eyebrow">Workspace</div>
        {icons.map((Icon, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            className={(screen > 6 ? 2 : screen) === i ? "active" : ""}
          >
            <Icon />
            {names[i]}
          </button>
        ))}
        <footer>
          Powered by
          <br />
          <b>Filipino Web Development Peers</b>
        </footer>
      </aside>
      <header>
        <button
          className="mobile"
          aria-label="Menu"
          onClick={() => toggle(!menu)}
        >
          <Menu />
        </button>
        <span className="crumb">
          Workspace <ChevronRight /> <b>{names[screen]}</b>
        </span>
        <span className="notice">Demo — fictional data only</span>
        <button
          className="link"
          onClick={async () => {
            if (
              confirm(
                "Remove all local demo changes and restore fictional records?",
              )
            ) {
              persist(await seed());
              step(-1);
              go(0);
            }
          }}
        >
          <RotateCcw />
          Reset demo
        </button>
      </header>
      <main>
        {error && <p role="alert">{error}</p>}
        {guide >= 0 && (
          <section className="tour" aria-label="Guided demo">
            <div aria-live="polite">
              <b>
                Step {guide + 1} of 8 · {steps[guide][0]}
              </b>
              <div>
                {guide === 3 &&
                screen === 2 &&
                !docs.some((d) => d.title === "Storage addendum")
                  ? "Choose a sample record to inspect its original and text."
                  : guide === 3 && screen === 7
                    ? "Compare the page and transcript, then select Next."
                    : steps[guide][1]}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                disabled={!guide}
                onClick={() => tour(guide === 3 ? 1 : guide - 1)}
              >
                Back
              </button>
              <button onClick={() => step(-1)}>Exit tour</button>
              <button
                className="pink"
                onClick={() =>
                  guide === 7 ? go(0) : tour(guide === 1 ? 3 : guide + 1)
                }
              >
                {guide === 7
                  ? "Finish"
                  : guide === 1 || guide === 2 || guide === 4
                    ? "Skip step"
                    : "Next"}
              </button>
            </div>
          </section>
        )}
        <div className="heading">
          <div>
            <h1>{screen === 7 ? record.title : names[screen]}</h1>
            {!screen && <p>Your document workspace at a glance.</p>}
          </div>
          {!screen && guide < 0 && (
            <button className="pink" onClick={() => tour(0)}>
              <Play fill="currentColor" />
              Start Guided Demo
            </button>
          )}
          {screen === 2 && (
            <button className="primary" onClick={() => go(3)}>
              <ScanLine />
              Scan document
            </button>
          )}
          {screen === 7 && <button onClick={() => go(2)}>All documents</button>}
        </div>
        {screen === 0 && (
          <>
            <div className="stats">
              {[Files, FolderOpen, Clock3, ShieldCheck].map((Icon, i) => (
                <button
                  key={i}
                  onClick={() => {
                    go([2, 1, 2, 5][i]);
                    filterPending(i === 2);
                  }}
                >
                  <span>
                    <small>
                      {
                        [
                          "Total documents",
                          "Active matters",
                          "Needs review",
                          "Proofs registered",
                        ][i]
                      }
                    </small>
                    <strong>
                      {
                        [
                          docs.length,
                          matters.length,
                          pending.length,
                          docs.filter((d) => d.hash).length,
                        ][i]
                      }
                    </strong>
                  </span>
                  <i>
                    <Icon />
                  </i>
                </button>
              ))}
            </div>
            <div className="actions">
              {[ScanLine, Search, Sparkles, ShieldCheck].map((Icon, i) => (
                <button
                  className={i ? "" : "primary"}
                  key={i}
                  onClick={() => go([3, 2, 4, 5][i])}
                >
                  <Icon />
                  {
                    [
                      "Scan document",
                      "Search records",
                      "Ask AI",
                      "Verify document",
                    ][i]
                  }
                </button>
              ))}
            </div>
            <div className="split">
              <section>
                <div className="bar">
                  <h2>Recent documents</h2>
                  <button className="link" onClick={() => go(2)}>
                    View all <ArrowRight />
                  </button>
                </div>
                <div className="labels">
                  <span>Document</span>
                  <span>Date added</span>
                  <span>Status</span>
                </div>
                {docs.slice(0, 5).map((d) => row(d))}
              </section>
              <div>
                <section>
                  <div className="bar">
                    <h2>Needs review</h2>
                    <span className="badge amber">
                      {pending.length} pending
                    </span>
                  </div>
                  {pending.length ? (
                    pending.map((d) => row(d, true))
                  ) : (
                    <p>All records reviewed.</p>
                  )}
                </section>
                <section>
                  <h2 className="flex items-center gap-2">
                    <ShieldCheck color="#087761" />
                    Document integrity
                  </h2>
                  <p>
                    {matched} matched ·{" "}
                    {docs.filter((d) => result(d) === "Mismatch").length}{" "}
                    mismatched ·{" "}
                    {docs.filter((d) => result(d) === "Registered").length}{" "}
                    unchecked
                  </p>
                  <button className="link" onClick={() => go(5)}>
                    Open simulated registry <ArrowRight />
                  </button>
                </section>
              </div>
            </div>
          </>
        )}
        {screen === 1 &&
          matters.map((m) => (
            <section key={m}>
              <div className="bar">
                <h2>{m}</h2>
                <button onClick={() => go(2, undefined, 0, m)}>
                  View records <ArrowRight />
                </button>
              </div>
              {docs.filter((d) => d.matter === m).length} documents
            </section>
          ))}
        {screen === 2 && (
          <section>
            <label>
              Search records
              <input
                type="search"
                placeholder="Search titles, matters or extracted text…"
                value={search}
                onChange={(e) => Q(e.target.value)}
              />
            </label>
            <div className="filters">
              {scope}
              <Select
                label="Type"
                value={type}
                options={["All types", ...types]}
                on={T}
              />
              {time}
              <Select
                label="Integrity"
                options={["All proofs", "Registered", "Match", "Mismatch"]}
                value={status}
                on={H}
              />
            </div>
            {onlyPending && (
              <button onClick={() => filterPending(false)}>
                Needs review ×
              </button>
            )}
            {filtered.length ? (
              filtered.map((d) => row(d))
            ) : (
              <p>No records found. Try a broader search.</p>
            )}
          </section>
        )}
        {(screen === 3 || screen === 8) && (
          <Editor
            onSample={() => {
              if (guide === 1) step(2);
            }}
            initial={screen === 8 ? current : undefined}
            save={(v) => {
              const { history, ...old } = current;
              const d = {
                ...v,
                id: screen === 8 ? id : crypto.randomUUID(),
                pending: false,
                history: screen === 8 ? [old, ...history] : [],
              };
              log(
                [
                  "Proof registration",
                  "Text / OCR review",
                  "Uploaded original",
                  screen === 8 ? "Revision" : "Scan",
                ],
                d,
                [d, ...docs.filter((x) => x.id !== d.id)],
              );
              if (guide === 1 || guide === 2) tour(3);
              else go(7, d);
            }}
          />
        )}
        {screen === 7 && (
          <>
            <section>
              <p>
                {record.matter} · {record.type} · {record.actor} ·{" "}
                {new Date(record.time).toLocaleString()}
              </p>
              <details>
                <summary>Versions and review tools</summary>
                <div className="flex items-end gap-2 flex-wrap">
                  <Select
                    label="Revisions · 0 is latest"
                    value={String(version)}
                    options={[current, ...current.history].map((_, i) =>
                      String(i),
                    )}
                    on={(v) => {
                      V(+v);
                      P(0);
                    }}
                  />
                  <button
                    onClick={() => {
                      V(current.history.length);
                      P(0);
                    }}
                  >
                    Original version
                  </button>
                  <button onClick={() => go(8, current)}>Edit latest</button>
                  <button onClick={() => go(5, current)}>Verify latest</button>
                  {current.pending && !version && (
                    <button
                      className="primary"
                      onClick={() =>
                        log(
                          ["Reviewed"],
                          current,
                          docs.map((d) =>
                            d === current ? { ...d, pending: false } : d,
                          ),
                        )
                      }
                    >
                      <CheckCircle2 />
                      Mark reviewed
                    </button>
                  )}
                </div>
              </details>
              <details>
                <summary>File fingerprint</summary>
                <p>SHA-256 · {record.hash}</p>
              </details>
            </section>
            <section>
              <div className="bar">
                <button disabled={!page} onClick={() => P(page - 1)}>
                  Previous
                </button>
                <b>
                  Page {page + 1} of {pages.length}
                </b>
                <button
                  disabled={page === pages.length - 1}
                  onClick={() => P(page + 1)}
                >
                  Next page
                </button>
              </div>
              <div className="pair">
                <Preview s={pages[page].s} page={pages[page].j} />
                <div>
                  <h2>Extracted text</h2>
                  <p>{pages[page].s.method}</p>
                  <div className="whitespace-pre-wrap">
                    {pages[page].text || "No transcript"}
                  </div>
                </div>
              </div>
            </section>
            <section>
              <h2>Activity</h2>
              {timeline(events.filter((e) => e.id === id))}
            </section>
          </>
        )}
        {screen === 4 && (
          <>
            <section>
              <div className="bar">
                <h2>Ask about your records</h2>
                {scope}
              </div>
              <p>
                Demo retrieval mode uses text search. AI assistance is for
                document review. Verify the cited sources; legal judgment
                remains with the lawyer.
              </p>
              <form
                className="flex gap-2 my-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  query(question);
                }}
              >
                <input
                  aria-label="Question"
                  placeholder="Ask a question about your records…"
                  value={question}
                  onChange={(e) => ask(e.target.value)}
                />
                <button className="primary">Ask</button>
              </form>
              {submitted && (
                <article>
                  <h2>{submitted}</h2>
                  {hits.length ? (
                    <>
                      <p>
                        {/summar|obligations/i.test(submitted)
                          ? hits.map((h) => h.body.split(". ")[0]).join(" · ")
                          : hits[0].body
                              .split(/(?<=\.) /)
                              .find((s) => /days|deadline/.test(s)) ||
                            hits[0].body.slice(0, 300)}
                      </p>
                      {hits.map(({ d, i, body }) => (
                        <div key={d.id + i}>
                          <button
                            className="link"
                            onClick={() => {
                              go(7, d, i);
                              if (guide === 4) step(5);
                            }}
                          >
                            {d.title} · Page {i + 1}
                            <ArrowRight />
                          </button>
                          <blockquote>{body}</blockquote>
                        </div>
                      ))}
                    </>
                  ) : (
                    <p>Insufficient evidence in the selected records.</p>
                  )}
                </article>
              )}
              <h2>Suggested questions</h2>
              {questions.map((q) => (
                <div key={q}>
                  <button className="suggestion" onClick={() => query(q)}>
                    {q}
                  </button>
                </div>
              ))}
            </section>
          </>
        )}
        {screen === 5 && (
          <>
            <section>
              <h2>Check a file for changes</h2>
              <p>
                Simulated registry · The comparison runs on this device. No
                blockchain transaction.
              </p>
              <Select
                label="Registered original"
                value={current.title + " · " + id.slice(0, 6)}
                options={docs.map((d) => d.title + " · " + d.id.slice(0, 6))}
                on={(s) =>
                  go(
                    5,
                    docs.find((d) => s === d.title + " · " + d.id.slice(0, 6)),
                  )
                }
              />
              <p>
                {new Date(current.time).toLocaleString()} · {result(current)}
              </p>
              <details>
                <summary>Compare digital fingerprints (SHA-256)</summary>
                {["Registered", "Calculated"].map((label, i) => (
                  <div key={label}>
                    <b>{label} SHA-256</b>
                    <article>
                      <code>
                        {(i ? hash : current.hash) ||
                          "Select a comparison below"}
                      </code>
                      {(!i || hash) && (
                        <button
                          aria-label={"Copy " + label}
                          onClick={() =>
                            navigator.clipboard.writeText(
                              i ? hash : current.hash,
                            )
                          }
                        >
                          <Copy />
                        </button>
                      )}
                    </article>
                  </div>
                ))}
              </details>
              {hash && (
                <h2
                  role="status"
                  className={
                    hash === current.hash ? "text-emerald-700" : "text-red-700"
                  }
                >
                  {hash === current.hash ? "Match" : "Mismatch"}
                </h2>
              )}
              <div className="flex gap-3 flex-wrap my-4">
                <button
                  className={
                    guide === 6 && hash === current.hash ? "" : "primary"
                  }
                  onClick={() => compare(current.sources.map((s) => s.file))}
                >
                  Verify original
                </button>
                {id === "0" && !current.history.length && (
                  <button
                    className={
                      guide === 6 && hash === current.hash ? "primary" : ""
                    }
                    onClick={async () =>
                      compare([
                        current.sources[0].file,
                        await scan(
                          current.title,
                          current.sources[1].text[0].replace("30", "60"),
                          2,
                        ),
                      ])
                    }
                  >
                    Compare altered sample
                  </button>
                )}
                <label className="btn relative">
                  Compare local files
                  <input
                    type="file"
                    multiple
                    className="absolute inset-0 opacity-0"
                    onChange={(e) => {
                      if (e.target.files?.length)
                        compare(Array.from(e.target.files));
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              {id === "0" && hash && hash !== current.hash && (
                <p>
                  For the altered sample, the notice period on page 2 changes
                  from 30 days to 60 days.
                </p>
              )}
              <p>
                {hash
                  ? hash === current.hash
                    ? "The file matches the saved original."
                    : "The file differs from the saved original. The original is unchanged."
                  : "For a multi-page scan, select all files in the original order."}{" "}
                A match cannot establish authorship, truth or admissibility.
              </p>
            </section>
          </>
        )}
        {screen === 6 && (
          <section>
            <h2>Recent actions</h2>
            <p>
              Saved in this browser. A private pilot would need authenticated
              storage and a protected audit log.
            </p>
            <div className="filters">
              <Select
                label="Action"
                options={[
                  "All actions",
                  ...new Set(events.map((e) => e.action)),
                ]}
                value={action}
                on={A}
              />
              <Select
                label="Actor / device"
                value={actor}
                options={["All actors", ...new Set(events.map((e) => e.actor))]}
                on={U}
              />
              {time}
            </div>
            {timeline(
              events.filter(
                (e) =>
                  (action === "All actions" || e.action === action) &&
                  (actor === "All actors" || e.actor === actor) &&
                  e.time.startsWith(day),
              ),
            )}
          </section>
        )}
      </main>
    </>
  );
}
