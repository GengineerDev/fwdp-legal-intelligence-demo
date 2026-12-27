import {
  Play,
  ArrowRight,
  Files,
  ScanLine,
  TextSearch,
  FolderLock,
  MessagesSquare,
  ShieldCheck,
  Smartphone,
  Check,
} from "lucide-react";
const flow = [
  [Files, "Physical documents", "Choose a contract, letter or receipt."],
  [
    Smartphone,
    "Scanning phones",
    "Capture pages on a dedicated firm smartphone.",
  ],
  [TextSearch, "OCR", "Review the text read from each page."],
  [
    FolderLock,
    "Secure records vault",
    "Search by matter and manage who can access files.",
  ],
  [
    MessagesSquare,
    "AI Legal Assistant",
    "Ask a question and check the cited page.",
  ],
  [
    ShieldCheck,
    "Blockchain Verification",
    "Compare a file with its registered fingerprint.",
  ],
] as const;
export default function Home({ enter }: { enter: (guided: boolean) => void }) {
  return (
    <div className="home">
      <nav>
        <div className="brand">
          <span role="img" aria-label="FWDP" className="logo" />
          Legal Intelligence
        </div>
        <a href="#workflow">How it works</a>
        <button onClick={() => enter(false)}>
          Open workspace <ArrowRight />
        </button>
      </nav>
      <div className="hero">
        <div>
          <h1>
            From piles of paper to <em>intelligent legal records.</em>
          </h1>
          <p>
            Turn paper files into a searchable library for your firm. Find the
            clause you need, open the exact page and check whether the file has
            changed.
          </p>
          <div className="ctas">
            <button className="pink" onClick={() => enter(true)}>
              <Play fill="currentColor" />
              Start Guided Demo
            </button>
            <button onClick={() => enter(false)}>
              Explore Platform <ArrowRight />
            </button>
          </div>
          <small>Eight guided steps · Fictional records only</small>
        </div>
        <div className="scene" aria-hidden="true">
          <div className="paper">
            <b>LUNTIAN TRADING</b>
            <hr />
            Service Agreement
            <div className="lines" />
            <strong>04 &nbsp; Termination</strong>
            <span>
              Either party may end this service agreement by giving{" "}
              <mark>30 days of written notice.</mark>
            </span>
            <div className="lines" /> <small>02 &nbsp; / &nbsp; 02</small>
          </div>
          <div className="phone">
            <ScanLine /> <b>Capture</b>
            <div className="lens">
              <div>
                Service Agreement
                <div className="lines" />
                <div className="lines" />
              </div>
            </div>
            <span>
              <Check /> Text recognized
            </span>
          </div>
        </div>
      </div>
      <div id="workflow">
        <h2>How a document moves through your firm</h2>
        <div className="flow">
          {flow.map(([Icon, title, desc], i) => (
            <div key={title}>
              <Icon />
              <strong>{title}</strong>
              <p>{desc}</p>
              {i < 4 && <ArrowRight />}
            </div>
          ))}
        </div>
        <p>
          Production design includes managed access, AI-powered consultation and
          blockchain verification. This browser demo uses local records, cited
          text search and a simulated registry with real file comparisons.
        </p>
      </div>
      <div className="credit">Powered by Filipino Web Development Peers</div>
    </div>
  );
}
