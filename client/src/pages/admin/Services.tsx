import AdminLayout from "@/components/layout-admin";
import { useServices, useCreateService, useUpdateService, useDeleteService } from "@/hooks/use-services";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, Loader2, Scissors } from "lucide-react";
import { useState } from "react";
import { InsertService } from "@shared/routes";

export default function ServicesPage() {
  const { user } = useAuth();
  const { data: services, isLoading } = useServices(user?.id);
  
  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Услуги</h1>
          <p className="text-muted-foreground">Управляйте меню услуг и ценами</p>
        </div>
        <ServiceDialog mode="create" barberId={user?.id} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>
      ) : services?.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-xl">
          <Scissors className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">Услуг еще нет</h3>
          <p className="text-muted-foreground mb-6">Добавьте свою первую услугу, чтобы начать принимать записи.</p>
          <ServiceDialog mode="create" barberId={user?.id} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {services?.map((service) => (
            <div 
              key={service.id} 
              className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-all duration-200 group"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold font-display">{service.name}</h3>
                <span className="text-lg font-bold text-primary">{(service.price / 100).toFixed(0)} KZT</span>
              </div>
              
              <p className="text-muted-foreground text-sm mb-6 h-10 line-clamp-2">
                {service.description || "No description provided."}
              </p>
              
              <div className="flex items-center justify-between mt-auto">
                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold bg-secondary px-2 py-1 rounded">
                  {service.duration} мин
                </span>
                
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ServiceDialog mode="edit" service={service} barberId={user?.id} />
                  <DeleteServiceButton id={service.id} barberId={service.barberId} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}


function ServiceDialog({ 
  mode, 
  service, 
  barberId 
}: { 
  mode: "create" | "edit"; 
  service?: InsertService & { id: number }; 
  barberId?: number;
}) {
  const [open, setOpen] = useState(false);
  const create = useCreateService();
  const update = useUpdateService();
  
  const [formData, setFormData] = useState({
    name: service?.name || "",
    description: service?.description || "",
    price: service ? (service.price / 100).toString() : "",
    duration: service?.duration.toString() || "30",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barberId) return;

    const payload = {
      barberId,
      name: formData.name,
      description: formData.description,
      price: Math.round(parseFloat(formData.price) * 100),
      duration: parseInt(formData.duration),
    };

    if (mode === "create") {
      create.mutate(payload, { onSuccess: () => setOpen(false) });
    } else if (service) {
      update.mutate({ id: service.id, ...payload }, { onSuccess: () => setOpen(false) });
    }
  };

  const isPending = create.isPending || update.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {mode === "create" ? (
          <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="w-4 h-4" /> Добавить
          </Button>
        ) : (
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary">
            <Pencil className="w-4 h-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Добавить услугу" : "Редактировать услугу"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Название услуги</Label>
            <Input 
              id="name" 
              required 
              value={formData.name}
              onChange={e => setFormData(prev => ({...prev, name: e.target.value}))}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Цена ($)</Label>
              <Input 
                id="price" 
                type="number" 
                step="0.01" 
                required 
                value={formData.price}
                onChange={e => setFormData(prev => ({...prev, price: e.target.value}))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Длительность (мин)</Label>
              <Input 
                id="duration" 
                type="number" 
                required 
                value={formData.duration}
                onChange={e => setFormData(prev => ({...prev, duration: e.target.value}))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Описание</Label>
            <Textarea 
              id="description" 
              value={formData.description}
              onChange={e => setFormData(prev => ({...prev, description: e.target.value}))}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Сохранение..." : "Сохранить услугу"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteServiceButton({ id, barberId }: { id: number; barberId: number }) {
  const deleteService = useDeleteService();
  
  return (
    <Button 
      variant="ghost" 
      size="icon" 
      className="h-8 w-8 hover:text-destructive"
      onClick={() => {
        if (confirm("Вы уверены, что хотите удалить эту услугу?")) {
          deleteService.mutate({ id, barberId });
        }
      }}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  );
}
