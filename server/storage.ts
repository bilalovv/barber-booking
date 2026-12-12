import { 
  users, services, schedules, appointments,
  type User, type InsertUser, 
  type Service, type InsertService,
  type Schedule, type InsertSchedule,
  type Appointment, type InsertAppointment
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;
  getAllBarbers(): Promise<User[]>;

  getServicesByBarberId(barberId: number): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, service: Partial<InsertService>): Promise<Service>;
  deleteService(id: number): Promise<void>;

  getScheduleByBarberId(barberId: number): Promise<Schedule[]>;
  updateSchedule(barberId: number, schedulesList: InsertSchedule[]): Promise<Schedule[]>;

  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  getAppointmentsByBarberId(barberId: number): Promise<Appointment[]>;
  getAppointmentsByBarberAndDate(barberId: number, date: string): Promise<Appointment[]>;
  updateAppointmentStatus(id: number, status: string): Promise<Appointment>;
  getAppointment(id: number): Promise<Appointment | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, user: Partial<InsertUser>): Promise<User> {
    const [updated] = await db.update(users).set(user).where(eq(users.id, id)).returning();
    return updated;
  }

  async getAllBarbers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getServicesByBarberId(barberId: number): Promise<Service[]> {
    return await db.select().from(services).where(and(eq(services.barberId, barberId), eq(services.isActive, true)));
  }

  async getService(id: number): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async updateService(id: number, service: Partial<InsertService>): Promise<Service> {
    const [updated] = await db.update(services).set(service).where(eq(services.id, id)).returning();
    return updated;
  }

  async deleteService(id: number): Promise<void> {
    await db.update(services).set({ isActive: false }).where(eq(services.id, id));
  }

  async getScheduleByBarberId(barberId: number): Promise<Schedule[]> {
    return await db.select().from(schedules).where(eq(schedules.barberId, barberId));
  }

  async updateSchedule(barberId: number, schedulesList: InsertSchedule[]): Promise<Schedule[]> {
    return await db.transaction(async (tx) => {
      await tx.delete(schedules).where(eq(schedules.barberId, barberId));
      if (schedulesList.length === 0) return [];
      return await tx.insert(schedules).values(schedulesList).returning();
    });
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }

  async getAppointmentsByBarberId(barberId: number): Promise<Appointment[]> {
    return await db.select().from(appointments).where(eq(appointments.barberId, barberId));
  }

  async getAppointmentsByBarberAndDate(barberId: number, date: string): Promise<Appointment[]> {
    return await db.select().from(appointments).where(and(eq(appointments.barberId, barberId), eq(appointments.date, date)));
  }

  async updateAppointmentStatus(id: number, status: string): Promise<Appointment> {
    const [updated] = await db.update(appointments).set({ status }).where(eq(appointments.id, id)).returning();
    return updated;
  }
  
  async getAppointment(id: number): Promise<Appointment | undefined> {
    const [appt] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appt;
  }

  async getAppointmentsByClientInfo(clientName: string, clientPhone: string): Promise<Appointment[]> {
    return await db.select().from(appointments).where(
      and(eq(appointments.clientName, clientName), eq(appointments.clientPhone, clientPhone))
    );
  }
}

export const storage = new DatabaseStorage();
