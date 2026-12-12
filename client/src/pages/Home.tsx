import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Scissors, Calendar, Clock, Star } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 z-0 bg-gradient-to-t from-background via-background/90 to-transparent" />
        
        <div className="relative z-10 container mx-auto px-4 text-center max-w-4xl">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm text-primary text-sm font-medium tracking-widest uppercase animate-in fade-in slide-in-from-bottom-8 duration-700">
            С 2024
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-8 leading-tight animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
            Мастерство в <br/>
            <span className="text-primary italic">каждой стрижке</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            Почувствуйте лучшие услуги ухода, подобранные для современного мужчины. 
            Точность, стиль и традиция в каждой детали.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
            <Link href="/book">
              <Button size="lg" className="h-14 px-8 text-lg rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_20px_rgba(197,160,89,0.25)] hover:shadow-[0_0_30px_rgba(197,160,89,0.4)] transition-all duration-300 transform hover:-translate-y-1">
                Записаться
              </Button>
            </Link>
            <Link href="/my-appointments">
              <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full border-muted-foreground/30 hover:border-primary hover:text-primary transition-all duration-300">
                Мои записи
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full border-muted-foreground/30 hover:border-primary hover:text-primary transition-all duration-300">
                Вход барбера
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="py-24 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-colors group">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Scissors className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-bold font-display mb-3">Опытные мастера</h3>
              <p className="text-muted-foreground leading-relaxed">
                Наши мастера виртуозны как в классических, так и в современных техниках.
              </p>
            </div>
            
            <div className="p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-colors group">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Star className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-bold font-display mb-3">Премиум-товары</h3>
              <p className="text-muted-foreground leading-relaxed">
                Используем только лучшие уходовые средства для идеального вида волос и кожи.
              </p>
            </div>
            
            <div className="p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-colors group">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-bold font-display mb-3">Простой выбор времени</h3>
              <p className="text-muted-foreground leading-relaxed">
                Записывайтесь онлайн за несколько секунд. Ваше время дорого нам.
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="py-12 border-t border-border mt-auto">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-display font-bold text-primary mb-4">БАРБЕРШОП</h2>
          <p className="text-muted-foreground mb-6">С 2024</p>
          <p className="text-sm text-muted-foreground/50">
            © 2024 Барбершоп. Все права защищены.
          </p>
        </div>
      </footer>
    </div>
  );
}
