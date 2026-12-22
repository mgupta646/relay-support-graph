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
      <section>
        <small>01 / Intake</small>
        <h2>Customer message</h2>
        <select
          aria-label="Example tickets"
          value={examples.indexOf(text)}
          onChange={(e) => set(examples[+e.target.value])}
        >
          <option disabled value="-1">
            Custom ticket
          </option>
          {examples.map((x, i) => (
            <option key={x} value={i}>
              {
                [
                  "Duplicate payment",
                  "Report export",
                  "Login problem",
                  "Mixed request",
                  "Unclear issue",
                ][i]
              }
            </option>
          ))}
        </select>
        <textarea
          aria-label="Message"
          rows={5}
          maxLength={2000}
          value={text}
          onChange={(e) => set(e.target.value)}
        />
        <p>Use fictional tickets. Routing runs locally and no reply is sent.</p>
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
            <button disabled={!draft.trim()} onClick={() => review("Approved")}>
              Approve draft
            </button>
            <button onClick={() => review("Escalated")}>Escalate</button>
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
