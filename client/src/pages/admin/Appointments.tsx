import AdminLayout from "@/components/layout-admin";
import { useAppointments, useUpdateAppointmentStatus } from "@/hooks/use-appointments";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, X, Clock } from "lucide-react";
import { format } from "date-fns";

export default function AppointmentsPage() {
  const { data: appointments, isLoading } = useAppointments();
  const updateStatus = useUpdateAppointmentStatus();

  const handleStatusChange = (id: number, status: string) => {
    updateStatus.mutate({ id, status });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "booked": return <Badge variant="outline" className="border-primary text-primary">Записано</Badge>;
      case "completed": return <Badge className="bg-green-600 hover:bg-green-700">Завершено</Badge>;
      case "cancelled": return <Badge variant="destructive">Отменено</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <AdminLayout>
       <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Записи</h1>
        <p className="text-muted-foreground">Управляйте всеми запросами на запись</p>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>
        ) : appointments?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Записи не найдены.</div>
        ) : (
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>Дата и время</TableHead>
                <TableHead>Клиент</TableHead>
                <TableHead>Услуга</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead className="text-right">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments?.sort((a,b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()).map((apt) => (
                <TableRow key={apt.id}>
                  <TableCell>
                    <div className="font-medium">{format(new Date(apt.date), "MMM d, yyyy")}</div>
                    <div className="text-sm text-muted-foreground">{apt.time}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{apt.clientName}</div>
                    <div className="text-sm text-muted-foreground">{apt.clientPhone}</div>
                  </TableCell>
                  <TableCell>
                     Услуга #{apt.serviceId}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(apt.status)}
                  </TableCell>
                  <TableCell className="text-right">
                    {apt.status === "booked" && (
                      <div className="flex justify-end gap-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-8 w-8 p-0 text-green-500 hover:text-green-600 hover:bg-green-500/10"
                          onClick={() => handleStatusChange(apt.id, "completed")}
                          title="Complete"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleStatusChange(apt.id, "cancelled")}
                          title="Cancel"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </AdminLayout>
  );
}
