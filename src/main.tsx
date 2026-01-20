import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { injectAnalytics } from "@/shared/lib/analytics";

injectAnalytics();
createRoot(document.getElementById("root")!).render(<App />);
