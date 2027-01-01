import React from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Contact from "./pages/Contact";
import Apply from "./pages/Apply";
import About from "./pages/About";
import Media from "./pages/Media";
import Terms from "./pages/Terms";
import Rsvp from "./pages/Rsvp";
import Event from "./pages/Event";
import InfinityInvestment101 from "./pages/InfinityInvestment101";
import InvestmentPresentation from "./pages/InvestmentPresentation";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
          <Route path="/media" element={<Media />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/rsvp" element={<Rsvp />} />
          <Route path="/event" element={<Event />} />
          <Route path="/infinity-investment-101" element={<InfinityInvestment101 />} />
          <Route path="/investment-presentation" element={<InvestmentPresentation />} />
          <Route path="/terms" element={<Terms />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
