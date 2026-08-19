import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing.tsx";
import ImageTranslationInfo from "./pages/ImageTranslationInfo.tsx";
import VoiceTranslationInfo from "./pages/VoiceTranslationInfo.tsx";
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
import Translate from "./pages/Translate.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/image-translation" element={<ImageTranslationInfo />} />
          <Route path="/voice-translation" element={<VoiceTranslationInfo />} />
          <Route path="/speech" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/translate" element={<Translate />} />
          <Route path="/translate/:mode" element={<Translate />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
