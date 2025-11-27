import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AsManagement from "./pages/AsManagement";
import AsStatusAdvanced from "./pages/AsStatusAdvanced";
import OfficerManagement from "./pages/OfficerManagement";
import AdminManagement from "./pages/AdminManagement";
import LegacyMeasurementInput from "./pages/LegacyMeasurementInput";
import AsLegacyInput from "./pages/AsLegacyInput";
import OrderManagement from "./pages/OrderManagement";
import ProductManagement from "./pages/ProductManagement";
import MeasurementHistory from "./pages/MeasurementHistory";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/officers" element={<OfficerManagement />} />
          <Route path="/admin" element={<AdminManagement />} />
          <Route path="/as" element={<AsStatusAdvanced />} />
          <Route path="/legacy-measurement-input" element={<LegacyMeasurementInput />} />
          <Route path="/as-legacy-input" element={<AsLegacyInput />} />
          <Route path="/orders" element={<OrderManagement />} />
          <Route path="/products" element={<ProductManagement />} />
          <Route path="/measurement-history" element={<MeasurementHistory />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
