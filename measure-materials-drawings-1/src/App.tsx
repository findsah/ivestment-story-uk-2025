import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { AppProvider } from "@/contexts/AppContext";
import UploadPage from "@/components/pages/UploadPage";
import EnhancedMeasurePage from "@/components/pages/EnhancedMeasurePage";
import MultiDrawingMeasurePage from "@/components/pages/MultiDrawingMeasurePage";
import IntegrationPage from "@/components/pages/IntegrationPage";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider defaultTheme="light">
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <Router>
            <Toaster />
            <Sonner />
            <Routes>
              <Route path="/" element={<UploadPage />} />
              <Route path="/measure" element={<EnhancedMeasurePage />} />
              <Route path="/multi-measure" element={<MultiDrawingMeasurePage />} />
              <Route path="/integration" element={<IntegrationPage />} />
            </Routes>
          </Router>
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;