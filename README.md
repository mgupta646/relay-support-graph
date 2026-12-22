# Relay

[Open live demo](https://mgupta646.github.io/relay-support-graph/) · [Build and tests](https://github.com/mgupta646/relay-support-graph/actions) · [Core logic](src/engine.ts)

**A support desk simulator for deciding when a human should take over.** Try a CSV request and then add a refund request to the same ticket. The second message takes a different branch even if the first policy is a strong match.

## Working with your data

Load a UTF8 text file with one anonymized message per line. Up to 100 messages are kept in memory. Record decisions as you switch tickets and export the reviewed batch. Reopening a ticket starts a new draft. A subsequent approval replaces its previous decision.

## Method

A typed LangGraph state passes through retrieval and triage, then branches to compose, clarify or specialist review. The library contains four fictional policies. Retrieval counts distinct matching terms. Any mixed match or restricted policy requires review. A single routine match needs two terms. Reviewers can edit, approve or escalate and export a JSON record.

The decision is intentionally deterministic. All responses come from policy templates. There is no generative model call, customer integration, identity verification or automatic sending. The review log is local and includes the entered message. Use fictional data only.

## Success criteria

Track restricted tickets routed incorrectly before optimizing routine draft coverage. A pilot should sample paraphrases and mixed intents, record specialist overrides, then compare rule retrieval with semantic retrieval on the same labeled tickets. The included routing tests cover seven examples, not production accuracy.

## Run locally

Use Node.js 24. The application uses TypeScript, React and Vite. No API key is required.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` for a static bundle. GitHub Actions checks tests and builds before publishing the main branch to Pages.

## More projects by Mehul Gupta

[Kepler Transit Lab](https://github.com/mgupta646/kepler-transit-lab) · [Echo Discovery](https://github.com/mgupta646/echo-discovery) · [Lift Lab](https://github.com/mgupta646/lift-experiment-lab) · [Release Bench](https://github.com/mgupta646/model-release-bench)
