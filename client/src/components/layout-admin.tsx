import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Scissors, 
  CalendarDays, 
  Clock, 
  LogOut, 
  Menu,
  User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  const navItems = [
    { href: "/admin", label: "Панель управления", icon: LayoutDashboard },
    { href: "/admin/appointments", label: "Записи", icon: CalendarDays },
    { href: "/admin/services", label: "Услуги", icon: Scissors },
    { href: "/admin/schedule", label: "График", icon: Clock },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-6">
      <div className="px-6 mb-8">
        <h2 className="text-2xl font-bold font-display text-primary tracking-wider">
          БАРБЕРШОП
        </h2>
        <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Панель барбера</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 h-12 text-base font-normal",
                location === item.href 
                  ? "bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary" 
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
              onClick={() => setOpen(false)}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Button>
          </Link>
        ))}
      </nav>

      <div className="px-4 mt-auto pt-6 border-t border-border">
        <Link href="/admin/profile">
          <Button variant="ghost" className="w-full justify-start gap-3 h-12 text-base mb-4">
            <Avatar className="h-8 w-8 border border-primary/20">
              <AvatarImage src={user?.photoUrl || undefined} />
              <AvatarFallback className="bg-secondary text-primary">
                <User className="w-4 h-4" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-medium truncate">{user?.fullName}</p>
              <p className="text-xs text-muted-foreground truncate">Профиль</p>
            </div>
          </Button>
        </Link>
        <Button 
          variant="outline" 
          className="w-full gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4" />
          Выход
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden md:block w-72 border-r border-border bg-card/50 backdrop-blur-sm fixed inset-y-0">
        <SidebarContent />
      </aside>

      <main className="flex-1 md:ml-72 min-h-screen flex flex-col">
        <header className="md:hidden h-16 border-b border-border flex items-center justify-between px-4 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <h2 className="text-lg font-bold font-display text-primary">БАРБЕРШОП</h2>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 border-r border-border bg-card">
              <SidebarContent />
            </SheetContent>
          </Sheet>
        </header>

        <div className="flex-1 p-4 md:p-8 lg:p-12 overflow-auto">
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
