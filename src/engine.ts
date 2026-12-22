import { Annotation, StateGraph, START, END } from "@langchain/langgraph";
export const policies = [
  {
    id: "B01",
    terms:
      "refund refunds charge charged billing duplicate payment twice money invoice subscription cancel",
    answer:
      "Open Billing, select the invoice and request a review. A specialist must verify the charge before any adjustment.",
    review: true,
  },
  {
    id: "A02",
    terms: "login password forgot sign reset locked access account",
    answer:
      "Choose Forgot password on the sign in screen. Use the newest link in your registered inbox. Never share the code.",
    review: false,
  },
  {
    id: "D03",
    terms: "delete erase remove privacy close data personal",
    answer:
      "Open Privacy and request account deletion. The privacy team must verify identity and confirm scope first.",
    review: true,
  },
  {
    id: "E04",
    terms: "export download report csv spreadsheet",
    answer:
      "Open Reports, select the date range, then choose Export CSV. Workspace owners can enable downloads.",
    review: false,
  },
];
export function retrieve(text: string) {
  const words = new Set(text.toLowerCase().match(/[a-z]+/g) ?? []);
  return policies
    .map((p) => ({
      ...p,
      hits: p.terms.split(" ").filter((w) => words.has(w)),
    }))
    .filter((p) => p.hits.length)
    .sort((a, b) => b.hits.length - a.hits.length);
}
const State = Annotation.Root({
  text: Annotation<string>(),
  sources: Annotation<ReturnType<typeof retrieve>>(),
  route: Annotation<string>(),
  draft: Annotation<string>(),
  reason: Annotation<string>(),
});
export const graph = new StateGraph(State)
  .addNode("retrieve", (s) => ({ sources: retrieve(s.text) }))
  .addNode("triage", (s) => {
    const [top] = s.sources;
    if (!top) return { route: "clarify", reason: "No policy matched" };
    if (s.sources.length > 1)
      return { route: "review", reason: "Multiple policies matched" };
    if (top.review) return { route: "review", reason: "Restricted request" };
    if (top.hits.length < 2)
      return { route: "clarify", reason: "Only one term matched" };
    return {
      route: "draft",
      reason: "Single routine policy with multiple matches",
    };
  })
  .addNode("clarify", () => ({
    draft:
      "Could you describe what you were trying to do and which screen you reached? Please omit private details.",
  }))
  .addNode("review", (s) => ({
    draft:
      s.sources.length === 1
        ? s.sources[0].answer
        : "A specialist should separate the requests and verify each policy before responding.",
  }))
  .addNode("compose", (s) => ({ draft: s.sources[0].answer }))
  .addEdge(START, "retrieve")
  .addEdge("retrieve", "triage")
  .addConditionalEdges("triage", (s) => s.route, {
    review: "review",
    draft: "compose",
    clarify: "clarify",
  })
  .addEdge("review", END)
  .addEdge("compose", END)
  .addEdge("clarify", END)
  .compile();
export const run = (text: string) => graph.invoke({ text });
