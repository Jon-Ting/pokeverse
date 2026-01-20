import { Toaster } from "@/shared/components/ui/sonner";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import NotFound from "@/shared/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "@/shared/components/ErrorBoundary";
import { ThemeProvider } from "@/shared/contexts/ThemeContext";
import PokemonPage from "@/features/pokemon/PokemonPage";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";


function Router() {
    return (
        <Switch>
            <Route path={"/"} component={PokemonPage} />
            <Route path={"/404"} component={NotFound} />
            {/* Final fallback route */}
            <Route component={NotFound} />
        </Switch>
    );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
    return (
        <ErrorBoundary>
            <ThemeProvider defaultTheme="light">
                <TooltipProvider>
                    <Toaster />
                    <Analytics />
                    <SpeedInsights />
                    <Router />
                </TooltipProvider>
            </ThemeProvider>
        </ErrorBoundary>
    );
}

export default App;
