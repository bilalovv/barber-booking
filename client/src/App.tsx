import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/Home";
import BookingFlow from "@/pages/BookingFlow";
import Login from "@/pages/Login";
import Dashboard from "@/pages/admin/Dashboard";
import ServicesPage from "@/pages/admin/Services";
import SchedulePage from "@/pages/admin/Schedule";
import AppointmentsPage from "@/pages/admin/Appointments";
import ProfilePage from "@/pages/admin/Profile";
import MyAppointmentsPage from "@/pages/MyAppointments";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  if (!user) {
    window.location.href = "/login";
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/book" component={BookingFlow} />
      <Route path="/login" component={Login} />
      
      <Route path="/admin">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/admin/services">
        <ProtectedRoute component={ServicesPage} />
      </Route>
      <Route path="/admin/schedule">
        <ProtectedRoute component={SchedulePage} />
      </Route>
      <Route path="/admin/appointments">
        <ProtectedRoute component={AppointmentsPage} />
      </Route>
      <Route path="/admin/profile">
        <ProtectedRoute component={ProfilePage} />
      </Route>

      <Route path="/my-appointments" component={MyAppointmentsPage} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
