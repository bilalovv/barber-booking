import AdminLayout from "@/components/layout-admin";
import { useAppointments } from "@/hooks/use-appointments";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { CalendarDays, Clock, DollarSign, Users, ArrowUpRight } from "lucide-react";
import { Loader2 } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: appointments, isLoading } = useAppointments();

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="animate-spin w-8 h-8 text-primary" />
        </div>
      </AdminLayout>
    );
  }

  const today = format(new Date(), "yyyy-MM-dd");
  const todaysAppointments = appointments?.filter(a => a.date === today && a.status !== 'cancelled') || [];
  const upcomingAppointments = appointments?.filter(a => a.date >= today && a.status !== 'cancelled') || [];
  
  const totalBookings = appointments?.length || 0;

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">
          {new Date().getHours() < 12 ? "Добрый" : "Добрый"} день, {user?.fullName.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">Вот что происходит в вашем салоне сегодня.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Клиенты сегодня</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysAppointments.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Записаны на сегодня</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Предстоящие</CardTitle>
            <CalendarDays className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Будущие записи</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Всего записей</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBookings}</div>
            <p className="text-xs text-muted-foreground mt-1">За все время</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/20 to-card border-primary/20 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary">Доход</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">Смотреть отчет</div>
            <p className="text-xs text-muted-foreground mt-1">Нажмите для деталей</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-border h-full">
            <CardHeader>
              <CardTitle className="font-display">График на сегодня</CardTitle>
            </CardHeader>
            <CardContent>
              {todaysAppointments.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded-xl">
                  На сегодня нет запланированных записей.
                </div>
              ) : (
                <div className="space-y-4">
                  {todaysAppointments
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((apt) => (
                    <div key={apt.id} className="flex items-center p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors border border-transparent hover:border-primary/20">
                      <div className="w-16 text-center">
                        <span className="text-lg font-bold text-primary">{apt.time}</span>
                      </div>
                      <div className="h-10 w-px bg-border mx-4" />
                      <div className="flex-1">
                        <h4 className="font-semibold">{apt.clientName}</h4>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                           Service ID: {apt.serviceId} • {apt.clientPhone}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                          {apt.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="border-border h-full">
            <CardHeader>
              <CardTitle className="font-display">Недавняя активность</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {appointments?.slice(0, 5).map((apt, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Новая запись</p>
                      <p className="text-xs text-muted-foreground">
                        {apt.clientName} записался на {format(new Date(apt.date), "d MMM")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
