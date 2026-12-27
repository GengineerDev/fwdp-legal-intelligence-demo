export const matters = [
  "Luntian Trading",
  "Bayani Logistics",
  "Amihan Holdings",
].map((x) => x + " (Demo)");
export const types = [
  "Service agreement",
  "Signed contract",
  "Demand letter",
  "Case memorandum",
  "Correspondence",
  "Receipt",
  "Engagement letter",
  "Scanned page",
];
export const stations = [
  "Intake • Phone 01",
  "Records • Phone 02",
  "Archive • Phone 03",
  "Field • Phone 04",
];
export type Source = {
  file: Blob;
  name: string;
  text: string[];
  method: string;
};
export type Version = {
  sources: Source[];
  hash: string;
  time: string;
  actor: string;
  title: string;
  matter: string;
  type: string;
};
export type RecordItem = Version & {
  id: string;
  history: Version[];
  pending: boolean;
};
export type Entry = {
  action: string;
  actor: string;
  time: string;
  id?: string;
  sample?: boolean;
};
export type State = { docs: RecordItem[]; events: Entry[] };
export async function digest(files: Blob[]) {
  const data =
    files.length === 1
      ? files[0]
      : new Blob([
          "FWDP1\n",
          JSON.stringify(files.map((f) => f.size)),
          "\n",
          ...files,
        ]);
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", await data.arrayBuffer()),
    ),
    (n) => n.toString(16).padStart(2, "0"),
  ).join("");
}
const rows: [number, string, ...string[]][] = [
  [
    0,
    "Warehouse service agreement",
    "Scope of services. The provider maintains inventory records and submits a monthly storage report.",
    "Termination. Either party may end this service agreement by giving 30 days of written notice.",
  ],
  [
    1,
    "Freight transport contract",
    "The carrier must deliver sealed crates by 12 May and obtain a signed receipt.",
    "Payment is due within 15 days of delivery. Cancellation requires 10 days of written notice. Signed by Demo Agent B.",
  ],
  [
    0,
    "Demand for outstanding payment",
    "Payment deadline: settle the outstanding storage fee by 25 May 2026.",
  ],
  [
    1,
    "Delivery dispute memorandum",
    "The disputed delivery date is 12 May. The warehouse log records arrival on 14 May.",
  ],
  [
    1,
    "Dispatch correspondence",
    "Regarding the disputed delivery date, dispatch confirms the truck left on 11 May.",
  ],
  [
    2,
    "Filing fee receipt",
    "Received PHP 850 for filing and certified copies. Reference AH-004.",
  ],
  [
    2,
    "Counsel engagement letter",
    "Scope covers review of the fictional lease only. Fees are billed monthly.",
  ],
  [
    0,
    "Inventory ledger scan",
    "Intake tally: twelve crates and two sealed envelopes.",
  ],
];
export function scan(
  title: string,
  body: string,
  page = 1,
  matter = matters[0],
) {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 1500;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fffef9";
  g.fillRect(0, 0, 1200, 1500);
  g.fillStyle = "#17253c";
  g.font = "32px Arial";
  g.fillText(matter, 100, 140);
  g.fillRect(100, 180, 1000, 3);
  g.font = "bold 52px Georgia";
  g.fillText(title, 100, 310, 1000);
  g.font = "38px Arial";
  let line = "",
    y = 450;
  for (const w of body.split(" ")) {
    if (g.measureText(line + w).width > 990) {
      g.fillText(line, 100, y);
      line = "";
      y += 65;
    }
    line += w + " ";
  }
  g.fillText(line, 100, y);
  g.font = "28px Arial";
  g.fillText("FICTIONAL RECORD    /    PAGE " + page, 100, 1380);
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) =>
      b ? resolve(b) : reject(Error("Image generation failed")),
    ),
  );
}
export async function seed(): Promise<State> {
  const docs = await Promise.all(
    rows.map(async ([m, title, ...pages], i) => {
      const matter = matters[m],
        sources = await Promise.all(
          pages.map(async (body, j) => ({
            name: "page-" + (j + 1) + ".png",
            file: await scan(title, body, j + 1, matter),
            text: [body],
            method: "Sample transcript",
          })),
        );
      return {
        sources,
        title,
        matter,
        type: types[i],
        id: String(i),
        time: new Date(Date.UTC(2026, 4, 22 - i, 7, 30)).toISOString(),
        actor: stations[i % 4],
        pending: [0, 2, 4].includes(i),
        history: [],
        hash: await digest(sources.map((s) => s.file)),
      };
    }),
  );
  return {
    docs,
    events: docs.map(({ id, time, actor }) => ({
      id,
      time,
      actor,
      action: "Proof registration",
      sample: true,
    })),
  };
}
export function retrieve(docs: RecordItem[], query: string) {
  const q = query.toLowerCase();
  const matter = matters.find((m) => q.includes(m.split(" ")[0].toLowerCase()));
  const words = (q.match(/[a-z0-9]+/g) || []).filter(
    (w) =>
      !"what when how long much does do is are was who show me find which documents document mention in this matter the a an and of for about say on to its major obligations summarize summary please period deadline demo"
        .split(" ")
        .includes(w),
  );
  const summary = /summar|obligations/.test(q);
  if (!words.length && !summary) return [];
  const hits = docs
    .filter((d) => !matter || d.matter === matter)
    .flatMap((d) =>
      d.sources.flatMap((s) => s.text).map((body, i) => ({ d, i, body })),
    )
    .filter(({ d, body }) => {
      const meta = [d.matter, d.title, d.type].join(" ").toLowerCase();
      return (
        body.trim() &&
        words.every((w) => (meta + " " + body.toLowerCase()).includes(w)) &&
        (!summary || words.length || d.type === types[1])
      );
    });
  return hits.slice(0, 8);
}
