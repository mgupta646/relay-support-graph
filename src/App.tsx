import { useState, useEffect } from "react";
import { run, policies } from "./engine";
import { Export } from "./ui";
const examples = [
  "I was charged twice. Can I get a refund?",
  "How do I export a CSV report?",
  "I forgot my password.",
  "Delete my account and refund the payment.",
  "The app looks strange.",
];
export default function App() {
  const [queue, load] = useState(examples),
    [log, record] = useState<
      Record<string, { draft: string; decision: string }>
    >({}),
    [notice, message] = useState("");
  const [text, set] = useState(examples[0]),
    [result, show] = useState<Awaited<ReturnType<typeof run>>>(),
    [draft, edit] = useState(""),
    [decision, review] = useState("Pending"),
    [error, fail] = useState(false);
  useEffect(() => {
    let alive = true;
    show(undefined);
    review("Pending");
    fail(false);
    const timer = setTimeout(() => {
      if (text.trim())
        run(text)
          .then((r) => {
            if (alive) {
              show(r);
              edit(r.draft);
            }
          })
          .catch(() => alive && fail(true));
    }, 220);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [text]);
  return (
    <div className="grid">
      <aside>
        <h3>Queue · {Object.keys(log).length} reviewed</h3>
        <label>
          Load tickets (.txt)
          <input
            type="file"
            accept=".txt"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.size > 200000) return message("Use a smaller file.");
              const lines = [
                ...new Set(
                  (await f.text())
                    .split(/\r?\n/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                ),
              ];
              if (
                !lines.length ||
                lines.length > 100 ||
                lines.some((x) => x.length > 2000)
              )
                return message(
                  "Use 1 to 100 lines, each up to 2000 characters.",
                );
              if (
                Object.keys(log).length &&
                !confirm("Replace current reviews? Export first to keep them.")
              )
                return;
              load(lines);
              set(lines[0]);
              record({});
              message("");
            }}
          />
        </label>
        {notice}
        {queue.map((x, i) => (
          <button
            className={text === x ? "current" : ""}
            key={x}
            onClick={() => set(x)}
          >
            {Object.hasOwn(log, x) ? "✓ " : ""}
            {i + 1}. {x.slice(0, 48)}
          </button>
        ))}
        <Export name="reviews" data={log} />
      </aside>
      <section>
        <small>01 / Intake</small>
        <h2>Customer message</h2>
        <textarea
          aria-label="Message"
          rows={5}
          maxLength={2000}
          value={text}
          onChange={(e) => set(e.target.value)}
        />
        <p>
          Use anonymized tickets. Routing runs locally and no reply is sent.
        </p>
        <details>
          <summary>Policy library</summary>
          {policies.map((p) => (
            <p key={p.id}>
              <strong>{p.id}</strong> {p.answer}
            </p>
          ))}
        </details>
      </section>
      <section>
        <small>02 / LangGraph trace</small>
        <h2>
          {result
            ? "Retrieve → Triage → " + result.route
            : error
              ? "Workflow failed"
              : text.trim()
                ? "Routing…"
                : "Enter a message"}
        </h2>
        {result && (
          <>
            <p>{result.reason}</p>
            {result.sources.map((s) => (
              <details key={s.id}>
                <summary>
                  {s.id} · {s.hits.join(", ")}
                </summary>
                {s.answer}
              </details>
            ))}
            <h3>Proposed response</h3>
            <textarea
              aria-label="Response"
              value={draft}
              onChange={(e) => {
                edit(e.target.value);
                review("Pending");
              }}
              rows={4}
            />
            <button
              disabled={!draft.trim()}
              onClick={() => {
                review("Approved");
                record({ ...log, [text]: { draft, decision: "Approved" } });
              }}
            >
              Approve draft
            </button>
            <button
              onClick={() => {
                review("Escalated");
                record({ ...log, [text]: { draft, decision: "Escalated" } });
              }}
            >
              Escalate
            </button>
            <p>Reviewer decision · {decision}</p>
            {decision !== "Pending" && (
              <Export name="review" data={{ ...result, draft, decision }} />
            )}
          </>
        )}
      </section>
    </div>
  );
}
