import AdminLayout from "@/components/layout-admin";
import { useSchedule, useUpdateSchedule } from "@/hooks/use-schedule";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { InsertSchedule } from "@shared/routes";

const DAYS = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];

export default function SchedulePage() {
  const { user } = useAuth();
  const { data: scheduleData, isLoading } = useSchedule(user?.id);
  const updateSchedule = useUpdateSchedule();
  
  const [schedules, setSchedules] = useState<InsertSchedule[]>([]);

  useEffect(() => {
    if (scheduleData && user?.id) {
      const scheduleMap = new Map(scheduleData.map(s => [s.dayOfWeek, s]));
      
      const fullWeek: InsertSchedule[] = Array.from({ length: 7 }).map((_, index) => {
        const existing = scheduleMap.get(index);
        return {
          barberId: user.id,
          dayOfWeek: index,
          startTime: existing?.startTime || "09:00",
          endTime: existing?.endTime || "17:00",
          isDayOff: existing ? existing.isDayOff : index === 0,
        };
      });
      
      setSchedules(fullWeek);
    }
  }, [scheduleData, user]);

  const handleUpdate = (index: number, field: keyof InsertSchedule, value: any) => {
    const newSchedules = [...schedules];
    newSchedules[index] = { ...newSchedules[index], [field]: value };
    setSchedules(newSchedules);
  };

  const handleSave = () => {
    updateSchedule.mutate(schedules);
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="animate-spin w-8 h-8 text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Недельный график</h1>
          <p className="text-muted-foreground">Установите рабочие часы и выходные</p>
        </div>
        <Button onClick={handleSave} disabled={updateSchedule.isPending} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
          {updateSchedule.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Сохранить
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl divide-y divide-border">
        {schedules.map((day, index) => (
          <div key={index} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors hover:bg-secondary/20">
            <div className="flex items-center gap-4 w-40">
              <Switch 
                checked={!day.isDayOff}
                onCheckedChange={(checked) => handleUpdate(index, "isDayOff", !checked)}
              />
              <span className={`font-medium ${day.isDayOff ? "text-muted-foreground line-through" : "text-foreground"}`}>
                {DAYS[index]}
              </span>
            </div>

            <div className={`flex-1 flex gap-4 items-center ${day.isDayOff ? "opacity-30 pointer-events-none" : ""}`}>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground uppercase">Начало</Label>
                <Input 
                  type="time" 
                  className="w-32 bg-background"
                  value={day.startTime}
                  onChange={(e) => handleUpdate(index, "startTime", e.target.value)}
                />
              </div>
              <span className="text-muted-foreground">-</span>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground uppercase">Конец</Label>
                <Input 
                  type="time" 
                  className="w-32 bg-background"
                  value={day.endTime}
                  onChange={(e) => handleUpdate(index, "endTime", e.target.value)}
                />
              </div>
            </div>

            <div className="text-sm text-muted-foreground w-24 text-right">
              {day.isDayOff ? "Выходной" : "Работает"}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
