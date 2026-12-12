import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

type Appointment = {
  id: number;
  barberId: number;
  serviceId: number;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  status: string;
};

export default function MyAppointmentsPage() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });
  const [searched, setSearched] = useState(false);

  const { data: appointments, isLoading } = useQuery({
    queryKey: ["/api/appointments/client", formData.name, formData.phone],
    queryFn: async () => {
      if (!formData.name || !formData.phone) return [];
      const response = await fetch(
        `/api/appointments/client?name=${encodeURIComponent(formData.name)}&phone=${encodeURIComponent(formData.phone)}`
      );
      return response.json();
    },
    enabled: searched && !!formData.name && !!formData.phone,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "booked":
        return <Badge variant="outline" className="border-primary text-primary">Записано</Badge>;
      case "completed":
        return <Badge className="bg-green-600 hover:bg-green-700">Завершено</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Отменено</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Назад
            </Button>
          </Link>
          <h1 className="text-2xl font-display font-bold text-primary">МОИ ЗАПИСИ</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Найдите свои записи</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Ваше имя</Label>
                <Input
                  id="name"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Иван Петров"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Номер телефона</Label>
                <Input
                  id="phone"
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      phone: e.target.value,
                    }))
                  }
                  placeholder="+7 (999) 999-99-99"
                />
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                Поиск
              </Button>
            </form>
          </CardContent>
        </Card>

        {searched && (
          <>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin w-8 h-8 text-primary" />
              </div>
            ) : !appointments || appointments.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  Записи не найдены. Проверьте имя и номер телефона.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {appointments.map((apt: Appointment) => (
                  <Card key={apt.id} className="hover:border-primary/30 transition-colors">
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Дата и время</p>
                          <p className="text-lg font-semibold">
                            {format(new Date(apt.date), "d MMMM yyyy", { locale: ru })} в {apt.time}
                          </p>
                        </div>
                        <div className="text-right md:text-left">
                          <p className="text-sm text-muted-foreground">Статус</p>
                          <div className="mt-1">{getStatusBadge(apt.status)}</div>
                        </div>
                      </div>
                      <div className="border-t border-border pt-4">
                        <p className="text-sm text-muted-foreground">Услуга</p>
                        <p className="font-medium">Услуга #{apt.serviceId}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
