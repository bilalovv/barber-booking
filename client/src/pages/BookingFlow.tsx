import { useState } from "react";
import { Link } from "wouter";
import { useBarbers } from "@/hooks/use-barbers";
import { useServices } from "@/hooks/use-services";
import { useAvailability } from "@/hooks/use-schedule";
import { useCreateAppointment } from "@/hooks/use-appointments";
import { StepIndicator } from "@/components/ui/step-indicator";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { Loader2, ArrowLeft, Clock, Calendar as CalendarIcon, CheckCircle2, User, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function BookingFlow() {
  const [step, setStep] = useState(1);
  const [selectedBarberId, setSelectedBarberId] = useState<number | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", phone: "" });
  const [isSuccess, setIsSuccess] = useState(false);

  const barbers = useBarbers();
  const services = useServices(selectedBarberId || undefined);
  const availability = useAvailability(
    selectedBarberId, 
    selectedDate ? format(selectedDate, "yyyy-MM-dd") : "", 
    selectedServiceId
  );
  const createAppointment = useCreateAppointment();

  const handleBarberSelect = (id: number) => {
    setSelectedBarberId(id);
    setStep(2);
  };

  const handleServiceSelect = (id: number) => {
    setSelectedServiceId(id);
    setStep(3);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBarberId || !selectedServiceId || !selectedDate || !selectedTime) return;

    createAppointment.mutate({
      barberId: selectedBarberId,
      serviceId: selectedServiceId,
      date: format(selectedDate, "yyyy-MM-dd"),
      time: selectedTime,
      clientName: formData.name,
      clientPhone: formData.phone,
      status: "booked",
    }, {
      onSuccess: () => setIsSuccess(true)
    });
  };

  const selectedBarber = barbers.data?.find(b => b.id === selectedBarberId);
  const selectedService = services.data?.find(s => s.id === selectedServiceId);

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md p-8 text-center border-primary/20 bg-card/50 backdrop-blur-xl">
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-3xl font-display font-bold mb-4 text-foreground">Запись подтверждена!</h2>
          <p className="text-muted-foreground mb-8">
            Спасибо, {formData.name}. Ваша запись успешно зарегистрирована.
          </p>
          
          <div className="bg-secondary/50 rounded-xl p-6 mb-8 text-left space-y-4">
            <div className="flex justify-between items-center border-b border-border/50 pb-3">
              <span className="text-muted-foreground text-sm">Мастер</span>
              <span className="font-semibold">{selectedBarber?.fullName}</span>
            </div>
            <div className="flex justify-between items-center border-b border-border/50 pb-3">
              <span className="text-muted-foreground text-sm">Услуга</span>
              <span className="font-semibold">{selectedService?.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm">Когда</span>
              <span className="font-semibold">
                {selectedDate && format(selectedDate, "d MMM")} в {selectedTime}
              </span>
            </div>
          </div>

          <Link href="/">
            <Button className="w-full h-12 rounded-xl text-lg font-medium">На главную</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="py-6 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Back</span>
            </div>
          </Link>
          <h1 className="text-xl font-display font-bold text-primary tracking-wider">ЗАПИСЬ НА ПРИЁМ</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <StepIndicator 
          currentStep={step} 
          totalSteps={4} 
          labels={["Выберите барбера", "Выберите услугу", "Выберите время", "Подтверждение"]} 
        />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {barbers.isLoading ? (
                <div className="col-span-full flex justify-center py-20"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>
              ) : (
                barbers.data?.map((barber) => (
                  <div 
                    key={barber.id}
                    onClick={() => handleBarberSelect(barber.id)}
                    className="group bg-card hover:bg-card/80 border border-border hover:border-primary/50 rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1"
                  >
                    <div className="flex flex-col items-center text-center">
                      <Avatar className="w-24 h-24 mb-4 border-2 border-primary/20 group-hover:border-primary group-hover:scale-105 transition-all">
                        <AvatarImage src={barber.photoUrl || undefined} />
                        <AvatarFallback className="text-2xl font-display bg-secondary">{barber.fullName[0]}</AvatarFallback>
                      </Avatar>
                      <h3 className="text-xl font-bold font-display mb-2">{barber.fullName}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{barber.bio || "Опытный мастер"}</p>
                      <Button variant="ghost" className="mt-4 text-primary hover:text-primary hover:bg-primary/10 w-full">
                        Выбрать
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 max-w-2xl mx-auto"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-display font-bold">Выберите услугу</h2>
                <p className="text-muted-foreground">Выберите услугу из меню {selectedBarber?.fullName}</p>
              </div>

              {services.isLoading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>
              ) : services.data?.length === 0 ? (
                <p className="text-center text-muted-foreground py-10">Услуги для этого мастера недоступны.</p>
              ) : (
                services.data?.map((service) => (
                  <div 
                    key={service.id}
                    onClick={() => handleServiceSelect(service.id)}
                    className="flex items-center justify-between p-6 bg-card hover:bg-card/80 border border-border hover:border-primary/50 rounded-xl cursor-pointer transition-all duration-200 group"
                  >
                    <div>
                      <h3 className="text-lg font-bold font-display group-hover:text-primary transition-colors">{service.name}</h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {service.duration} мин</span>
                      </div>
                    </div>
                    <div className="text-xl font-bold text-primary">
                      {(service.price / 100).toFixed(0)} KZT
                    </div>
                  </div>
                ))
              )}
              <Button variant="ghost" className="w-full mt-8" onClick={() => setStep(1)}>Изменить мастера</Button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-4xl mx-auto"
            >
               <div className="grid md:grid-cols-2 gap-8">
                 <div className="bg-card p-6 rounded-2xl border border-border">
                   <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                     <CalendarIcon className="w-5 h-5 text-primary" /> Выберите дату
                   </h3>
                   <Calendar
                     mode="single"
                     selected={selectedDate}
                     onSelect={setSelectedDate}
                     className="rounded-md mx-auto"
                     disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                   />
                 </div>

                 <div className="bg-card p-6 rounded-2xl border border-border flex flex-col">
                   <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                     <Clock className="w-5 h-5 text-primary" /> Доступное время
                   </h3>
                   
                   {!selectedDate ? (
                     <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm italic">
                       Сначала выберите дату
                     </div>
                   ) : availability.isLoading ? (
                     <div className="flex-1 flex items-center justify-center">
                       <Loader2 className="animate-spin w-8 h-8 text-primary" />
                     </div>
                   ) : availability.data?.length === 0 ? (
                      <div className="flex-1 flex items-center justify-center text-muted-foreground">
                        В этот день нет свободных слотов.
                      </div>
                   ) : (
                     <div className="grid grid-cols-3 gap-3">
                       {availability.data?.map((slot) => (
                         <Button
                           key={slot.time}
                           variant={selectedTime === slot.time ? "default" : "outline"}
                           disabled={!slot.available}
                           onClick={() => setSelectedTime(slot.time)}
                           className={cn(
                             "w-full",
                             selectedTime === slot.time && "bg-primary text-primary-foreground hover:bg-primary/90",
                             !slot.available && "opacity-50 cursor-not-allowed hover:bg-transparent"
                           )}
                         >
                           {slot.time}
                         </Button>
                       ))}
                     </div>
                   )}
                 </div>
               </div>

               <div className="flex justify-between mt-8">
                 <Button variant="ghost" onClick={() => setStep(2)}>Назад</Button>
                 <Button 
                   onClick={() => setStep(4)} 
                   disabled={!selectedDate || !selectedTime}
                   className="px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                 >
                   Далее
                 </Button>
               </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-2xl mx-auto"
            >
              <Card className="p-8 bg-card border-border shadow-xl">
                <h2 className="text-2xl font-display font-bold mb-6 text-center">Подтверждение записи</h2>
                
                <div className="bg-secondary/30 rounded-xl p-6 mb-8 grid grid-cols-2 gap-y-4 text-sm">
                  <div className="text-muted-foreground">Мастер</div>
                  <div className="font-semibold text-right">{selectedBarber?.fullName}</div>
                  
                  <div className="text-muted-foreground">Услуга</div>
                  <div className="font-semibold text-right">{selectedService?.name}</div>
                  
                  <div className="text-muted-foreground">Цена</div>
                  <div className="font-semibold text-right">{((selectedService?.price || 0) / 100).toFixed(0)} KZT</div>
                  
                  <div className="text-muted-foreground">Дата и время</div>
                  <div className="font-semibold text-right text-primary">
                    {selectedDate && format(selectedDate, "d MMM yyyy")} в {selectedTime}
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Ваше имя</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input 
                        id="name" 
                        required 
                        className="pl-10 h-11 bg-background"
                        placeholder="Иван Петров"
                        value={formData.name}
                        onChange={e => setFormData(prev => ({...prev, name: e.target.value}))}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="phone">Номер телефона</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input 
                        id="phone" 
                        required 
                        type="tel"
                        className="pl-10 h-11 bg-background"
                        placeholder="+7 (999) 999-99-99"
                        value={formData.phone}
                        onChange={e => setFormData(prev => ({...prev, phone: e.target.value}))}
                      />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(3)}>
                      Назад
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11"
                      disabled={createAppointment.isPending}
                    >
                      {createAppointment.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Обработка...
                        </>
                      ) : (
                        "Подтвердить запись"
                      )}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
