import { useEffect, useRef, useState } from "react";
import {
  Source,
  Version,
  RecordItem,
  scan,
  stations,
  types,
  matters,
  digest,
} from "./model";
import { Camera, Upload, ScanLine } from "lucide-react";

export function Select({
  label,
  value,
  options,
  on,
}: {
  label: string;
  value: string;
  options: string[];
  on: (s: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => on(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
async function pdf(file: Blob) {
  const lib = await import("pdfjs-dist");
  lib.GlobalWorkerOptions.workerSrc = "/local/pdf.worker.min.mjs";
  return lib.getDocument({ data: await file.arrayBuffer() }).promise;
}
export function Preview({ s, page }: { s: Source; page: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [err, error] = useState("");
  const [url, set] = useState("");
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext("2d")!,
      u = URL.createObjectURL(s.file);
    let active = true;
    set(u);
    error("");
    async function draw() {
      if (s.file.type === "application/pdf") {
        const doc = await pdf(s.file);
        try {
          const p = await doc.getPage(page + 1);
          if (!active) return;
          const v = p.getViewport({
            scale: 1100 / Math.max(1, ...[p.view[2], p.view[3]]),
          });
          c.width = v.width;
          c.height = v.height;
          await p.render({ canvas: c, viewport: v }).promise;
        } finally {
          await doc.destroy();
        }
      } else {
        const img = await createImageBitmap(s.file);
        if (active) {
          const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
          c.width = img.width * scale;
          c.height = img.height * scale;
          g.drawImage(img, 0, 0, c.width, c.height);
          if (img.width < 700)
            error("Possible low resolution (width heuristic)");
        }
        img.close();
      }
    }
    draw().catch(() => active && error("Unable to render page"));
    return () => {
      active = false;
      URL.revokeObjectURL(u);
    };
  }, [s.file, page]);
  return (
    <div>
      <canvas ref={ref} className="w-full border border-slate-200" />
      <a download={s.name} href={url}>
        Download original · {s.name}
      </a>
      <p>{err}</p>
    </div>
  );
}
export function Editor({
  onSample,
  initial,
  save,
}: {
  onSample: () => void;
  initial?: RecordItem;
  save: (v: Version) => void;
}) {
  const [title, T] = useState(initial?.title || ""),
    [matter, M] = useState(initial?.matter || matters[0]),
    [type, Y] = useState(initial?.type || types[7]),
    [actor, A] = useState(initial?.actor || stations[0]);
  const [sources, S] = useState<Source[]>(initial?.sources || []),
    [busy, B] = useState(""),
    [msg, E] = useState("");
  const run = useRef(0),
    stop = useRef(() => {});
  useEffect(
    () => () => {
      run.current++;
      stop.current();
    },
    [],
  );
  async function add(files: File[]) {
    E("");
    B("Reading…");
    try {
      const list = [...sources];
      for (const file of files) {
        if (file.size > 10 * 1024 * 1024 || !file.size)
          throw Error("Choose a nonempty file up to 10 MB.");
        let text = [""],
          method = "Awaiting OCR";
        if (file.type === "application/pdf") {
          const doc = await pdf(file);
          try {
            if (doc.numPages > 20) throw Error("Maximum 20 pages per PDF.");
            text = [];
            for (let i = 1; i <= doc.numPages; i++) {
              const content = await (await doc.getPage(i)).getTextContent();
              text.push(
                content.items
                  .map((t) => ("str" in t ? t.str : ""))
                  .join(" ")
                  .trim(),
              );
            }
            method = "PDF embedded text · enter missing pages manually";
          } finally {
            await doc.destroy();
          }
        } else {
          if (!/^image\/(jpeg|png|webp)$/.test(file.type))
            throw Error("Use JPEG, PNG, WebP or PDF.");
          const img = await createImageBitmap(file);
          img.close();
        }
        list.push({ file, name: file.name, text, method });
      }
      S(list);
      if (!title && files.length) T(files[0].name);
    } catch (e) {
      E(
        e instanceof Error
          ? e.message
          : "Unreadable file. Try a different image or PDF.",
      );
    } finally {
      B("");
    }
  }
  async function processFiles() {
    const key = ++run.current;
    B("Loading OCR…");
    E("");
    const next = [...sources];
    for (const [i, s] of sources.entries()) {
      if (s.method !== "Awaiting OCR") continue;
      let worker: import("tesseract.js").Worker | undefined;
      let fail!: () => void;
      const interrupted = new Promise<never>((_, reject) => {
        fail = () => reject(Error("OCR interrupted"));
      });
      stop.current = fail;
      const timer = setTimeout(fail, 60000);
      try {
        const { createWorker } = await import("tesseract.js");
        const base = location.origin + "/local/";
        const loading = createWorker("eng", 1, {
          errorHandler: fail,
          workerPath: base + "worker.min.js",
          corePath: base + "tesseract-core-lstm.wasm.js",
          langPath: base,
          logger: (m) => {
            if (key === run.current)
              B(m.status + " " + Math.round(m.progress * 100) + "%");
          },
        });
        try {
          worker = await Promise.race([loading, interrupted]);
        } catch (e) {
          void loading.then((w) => w.terminate()).catch(() => {});
          throw e;
        }
        if (key !== run.current) return;
        const result = await Promise.race([
          worker.recognize(s.file),
          interrupted,
        ]);
        next[i] = {
          ...s,
          text: [result.data.text],
          method: result.data.text.trim()
            ? "Local OCR · review required"
            : "No text detected · manual review",
        };
      } catch {
        next[i] = { ...s, method: "OCR unavailable · manual entry" };
      } finally {
        clearTimeout(timer);
        await worker?.terminate();
      }
      if (key !== run.current) return;
    }
    S(next);
    B("");
  }
  function move(i: number, n: number) {
    const list = [...sources];
    list.splice(i, 1);
    if (n >= 0) list.splice(n, 0, sources[i]);
    S(list);
  }
  const waiting = sources.some((s) => s.method === "Awaiting OCR");
  return (
    <div className="split">
      <section>
        <h2>{initial ? "Append revision" : "Capture pages"}</h2>
        <p>
          {initial
            ? "Update the details or text. A new version keeps the previous copy."
            : sources.length
              ? waiting
                ? "Use OCR to turn the image into editable text."
                : "Check the text against the original, then save the reviewed document."
              : "Start with a sample or add a fictional file. OCR reads text from images."}
        </p>
        <fieldset disabled={!!busy} className="flex flex-wrap gap-2">
          <button
            className="primary"
            onClick={async () => {
              const file = await scan(
                "Storage addendum",
                "The provider will send a stock report every Friday. Payment is due within 20 days.",
              );
              S([
                ...sources,
                {
                  file,
                  name: "addendum.png",
                  text: [""],
                  method: "Awaiting OCR",
                },
              ]);
              if (!title) T("Storage addendum");
              onSample();
            }}
          >
            <ScanLine />
            Use sample scanned document
          </button>
          {[true, false].map((cam) => (
            <label key={String(cam)} className="btn relative">
              {cam ? (
                <>
                  <Camera />
                  Camera
                </>
              ) : (
                <>
                  <Upload />
                  Upload files
                </>
              )}
              <input
                className="absolute inset-0 opacity-0"
                type="file"
                multiple={!cam}
                accept={cam ? "image/*" : "image/*,application/pdf"}
                capture={cam ? "environment" : undefined}
                onChange={(e) => {
                  add(Array.from(e.target.files || []));
                  e.target.value = "";
                }}
              />
            </label>
          ))}
        </fieldset>
        <p>Fictional files only · 10 MB each · PDFs move as a single file</p>
        <strong role="status">{msg || busy}</strong>
        {busy && busy !== "Reading…" && busy !== "Saving…" && (
          <button
            onClick={() => {
              run.current++;
              stop.current();
              B("");
              E("Cancelled. Retry or enter manually.");
            }}
          >
            Cancel
          </button>
        )}
        {!busy && waiting && (
          <div className="flex gap-2 my-4">
            <button className="primary" onClick={processFiles}>
              Process OCR
            </button>
            <button
              onClick={() =>
                S(
                  sources.map((s) =>
                    s.method === "Awaiting OCR"
                      ? { ...s, method: "Manual entry" }
                      : s,
                  ),
                )
              }
            >
              Enter manually
            </button>
          </div>
        )}
        {sources.map((s, i) => (
          <fieldset
            disabled={!!busy}
            key={i}
            className="border-t border-slate-200 mt-4 pt-4"
          >
            <div className="flex gap-2 items-center flex-wrap">
              {s.text.length} page(s)
              <button disabled={!i} onClick={() => move(i, i - 1)}>
                Up
              </button>
              <button
                disabled={i === sources.length - 1}
                onClick={() => move(i, i + 1)}
              >
                Down
              </button>
              <button onClick={() => move(i, -1)}>Remove</button>
            </div>
            {s.text.map((t, j) => (
              <div className="pair my-4" key={j}>
                <Preview s={s} page={j} />
                <label>
                  Page {j + 1} · {s.method}
                  <textarea
                    disabled={s.method === "Awaiting OCR"}
                    value={t}
                    onChange={(e) =>
                      S(
                        sources.map((x) =>
                          x === s
                            ? {
                                ...s,
                                text: s.text.map((a, k) =>
                                  k === j ? e.target.value : a,
                                ),
                              }
                            : x,
                        ),
                      )
                    }
                  />
                </label>
              </div>
            ))}
          </fieldset>
        ))}
      </section>
      <div>
        <section className="grid gap-4">
          <h2>Record details</h2>
          <label>
            Title
            <input value={title} onChange={(e) => T(e.target.value)} />
          </label>
          <Select label="Matter" value={matter} options={matters} on={M} />
          <Select label="Document type" value={type} options={types} on={Y} />
          <Select
            label="Capture station"
            options={stations}
            value={actor}
            on={A}
          />
          <button
            className="primary"
            disabled={!sources.length || waiting || !!busy || !title.trim()}
            onClick={async () => {
              B("Saving…");
              try {
                save({
                  title,
                  matter,
                  type,
                  actor,
                  sources,
                  time: new Date().toISOString(),
                  hash: await digest(sources.map((s) => s.file)),
                });
              } catch {
                E("Hash failed. Use HTTPS.");
              } finally {
                B("");
              }
            }}
          >
            Save reviewed {initial ? "revision" : "document"}
          </button>
        </section>
        <section>
          <details>
            <summary>Phone stations and safe handling</summary>
            <p>Illustrative storage capacity</p>
            {stations.map((s, i) => (
              <div className="flex justify-between py-2" key={s}>
                {s}
                <b>{[128, 256, 128, 64][i]} GB</b>
              </div>
            ))}
            <p>
              Use firm-owned phones with passcodes and encryption. Transfer
              securely, verify backups and follow retention rules. This demo
              stays on this browser.
            </p>
          </details>
        </section>
      </div>
    </div>
  );
}
