import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
createRoot(document.getElementById("root")!).render(
  <main>
    <nav>
      <b>Relay　 /　 Support inbox</b> Local session
    </nav>
    <App />
    <footer>
      Mehul Gupta{" "}
      <a href="https://github.com/mgupta646/relay-support-graph">
        Source and methods ↗
      </a>
    </footer>
  </main>,
);
