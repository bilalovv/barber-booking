import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertServiceSchema, insertScheduleSchema, insertAppointmentSchema } from "@shared/schema";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import MemoryStore from "memorystore";
import type { User as DbUser } from "@shared/schema";

declare global {
  namespace Express {
    interface User extends DbUser {}
  }
}

const scryptAsync = promisify(scrypt);

function publicUser<T extends { password?: string }>(user: T) {
  const { password: _password, ...rest } = user;
  return rest;
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derivedKey.toString("hex")}`;
}

async function comparePasswords(password: string, storedHash: string) {
  const [salt, key] = storedHash.split(":");
  const keyBuffer = Buffer.from(key, "hex");
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
  return timingSafeEqual(derivedKey, keyBuffer);
}

async function getAvailableSlots(barberId: number, date: string, serviceDuration: number) {
  const dateObj = new Date(date);
  const dayOfWeek = dateObj.getDay();
  
  const schedules = await storage.getScheduleByBarberId(barberId);
  const dailySchedule = schedules.find(s => s.dayOfWeek === dayOfWeek);

  if (!dailySchedule || dailySchedule.isDayOff) {
    return [];
  }

  const appointments = await storage.getAppointmentsByBarberAndDate(barberId, date);
  const activeAppointments = appointments.filter(a => a.status !== 'cancelled');

  const slots: { time: string; available: boolean }[] = [];
  const startMinutes = parseTime(dailySchedule.startTime);
  const endMinutes = parseTime(dailySchedule.endTime);

  const step = 30; 

  for (let time = startMinutes; time + serviceDuration <= endMinutes; time += step) {
    const slotStart = time;
    const slotEnd = time + serviceDuration;
    
    let isTaken = false;
    for (const appt of activeAppointments) {
      const apptStart = parseTime(appt.time);
      const service = await storage.getService(appt.serviceId);
      const apptDuration = service ? service.duration : 30;
      const apptEnd = apptStart + apptDuration;

      if (slotStart < apptEnd && slotEnd > apptStart) {
        isTaken = true;
        break;
      }
    }

    slots.push({
      time: formatTime(slotStart),
      available: !isTaken
    });
  }

  return slots;
}

function parseTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}


export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const SessionStore = MemoryStore(session);
  app.use(
    session({
      secret: process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
      resave: false,
      saveUninitialized: false,
      cookie: { maxAge: 86400000 },
      store: new SessionStore({ checkPeriod: 86400000 }),
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });


  app.post(api.barbers.login.path, passport.authenticate("local"), (req, res) => {
    res.json(req.user ? publicUser(req.user) : null);
  });

  app.post(api.barbers.logout.path, (req, res) => {
    req.logout(() => {
      res.sendStatus(200);
    });
  });

  app.get(api.barbers.me.path, (req, res) => {
    res.json(req.user ? publicUser(req.user) : null);
  });

  app.put(api.barbers.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const { username, password, ...data } = req.body;
      const updated = await storage.updateUser(req.user!.id, data);
      res.json(updated ? publicUser(updated) : updated);
    } catch (e) {
      res.status(400).json(e);
    }
  });

  app.get(api.barbers.list.path, async (req, res) => {
    const barbers = await storage.getAllBarbers();
    res.json(barbers.map(publicUser));
  });

  app.get(api.barbers.get.path, async (req, res) => {
    const barber = await storage.getUser(Number(req.params.id));
    if (!barber) return res.sendStatus(404);
    res.json(publicUser(barber));
  });

  app.get(api.services.list.path, async (req, res) => {
    const services = await storage.getServicesByBarberId(Number(req.params.barberId));
    res.json(services);
  });

  app.post(api.services.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const input = insertServiceSchema.parse({ ...req.body, barberId: req.user!.id });
      const service = await storage.createService(input);
      res.status(201).json(service);
    } catch (e) {
      res.status(400).json(e);
    }
  });

  app.put(api.services.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const service = await storage.getService(Number(req.params.id));
    if (!service) return res.sendStatus(404);
    if (service.barberId !== req.user!.id) return res.sendStatus(401);

    const updated = await storage.updateService(service.id, req.body);
    res.json(updated);
  });

  app.delete(api.services.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const service = await storage.getService(Number(req.params.id));
    if (!service) return res.sendStatus(404);
    if (service.barberId !== req.user!.id) return res.sendStatus(401);

    await storage.deleteService(service.id);
    res.sendStatus(200);
  });

  app.get(api.schedule.get.path, async (req, res) => {
    const schedule = await storage.getScheduleByBarberId(Number(req.params.barberId));
    res.json(schedule);
  });

  app.post(api.schedule.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const input = z.array(insertScheduleSchema).parse(req.body);
    const safeInput = input.map(s => ({ ...s, barberId: req.user!.id }));
    
    const updated = await storage.updateSchedule(req.user!.id, safeInput);
    res.json(updated);
  });

  app.get(api.availability.list.path, async (req, res) => {
    const { date, serviceId } = req.query;
    if (!date || !serviceId) return res.status(400).send("Missing date or serviceId");
    
    const service = await storage.getService(Number(serviceId));
    if (!service) return res.status(404).send("Service not found");

    const slots = await getAvailableSlots(Number(req.params.barberId), String(date), service.duration);
    res.json(slots);
  });

  app.post(api.appointments.create.path, async (req, res) => {
    try {
      const input = insertAppointmentSchema.parse(req.body);
      const appt = await storage.createAppointment(input);
      res.status(201).json(appt);
    } catch (e) {
      res.status(400).json(e);
    }
  });

  app.get(api.appointments.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const appts = await storage.getAppointmentsByBarberId(req.user!.id);
    res.json(appts);
  });

  app.get(api.appointments.clientList.path, async (req, res) => {
    const { name, phone } = req.query;
    if (!name || !phone) return res.status(400).send("Missing name or phone");
    
    const appts = await storage.getAppointmentsByClientInfo(String(name), String(phone));
    res.json(appts);
  });

  app.patch(api.appointments.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const appt = await storage.getAppointment(Number(req.params.id));
    if (!appt) return res.sendStatus(404);
    if (appt.barberId !== req.user!.id) return res.sendStatus(401);

    const updated = await storage.updateAppointmentStatus(appt.id, req.body.status);
    res.json(updated);
  });

  const existingUsers = await storage.getAllBarbers();
  if (existingUsers.length === 0) {
    const demoPassword = process.env.DEMO_BARBER_PASSWORD || randomBytes(9).toString("base64url");
    if (!process.env.DEMO_BARBER_PASSWORD) console.log(`Demo barber account: barber / ${demoPassword}`);
    const passwordHash = await hashPassword(demoPassword);
    const barber = await storage.createUser({
      username: "barber",
      password: passwordHash,
      fullName: "Alex The Barber",
      bio: "Master barber with 10 years of experience. Specialist in fades and beard trims.",
      photoUrl: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      isAdmin: true
    });

    await storage.createService({
      barberId: barber.id,
      name: "Classic Haircut",
      description: "Scissors and clippers cut, wash and style.",
      price: 3000,
      duration: 45,
      isActive: true
    });
    
    await storage.createService({
      barberId: barber.id,
      name: "Beard Trim",
      description: "Shape up and trim with razor finish.",
      price: 2000,
      duration: 30,
      isActive: true
    });

    const scheduleData = [];
    for (let i = 1; i <= 5; i++) {
      scheduleData.push({
        barberId: barber.id,
        dayOfWeek: i,
        startTime: "09:00",
        endTime: "17:00",
        isDayOff: false
      });
    }
    scheduleData.push({ barberId: barber.id, dayOfWeek: 0, startTime: "09:00", endTime: "17:00", isDayOff: true });
    scheduleData.push({ barberId: barber.id, dayOfWeek: 6, startTime: "09:00", endTime: "17:00", isDayOff: true });
    
    await storage.updateSchedule(barber.id, scheduleData);
  }

  return httpServer;
}
