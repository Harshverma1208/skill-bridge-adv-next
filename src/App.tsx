import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import Index from "./pages/Index";
import SkillAnalysis from "./pages/SkillAnalysis";
import Roadmaps from "./pages/Roadmaps";
import ResumeCheck from "./pages/ResumeCheck";
import JobTrends from "./pages/JobTrends";
import TechNews from "./pages/TechNews";
import GeminiTest from "./pages/GeminiTest";
import ApiTest from "./pages/ApiTest";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/analyze" element={<SkillAnalysis />} />
            <Route path="/roadmaps" element={<Roadmaps />} />
            <Route path="/resume" element={<ResumeCheck />} />
            <Route path="/trends" element={<JobTrends />} />
            <Route path="/news" element={<TechNews />} />
            <Route path="/gemini-test" element={<GeminiTest />} />
            <Route path="/api-test" element={<ApiTest />} />
            <Route path="/profile" element={<Profile />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
