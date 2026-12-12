import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";


export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  bio: text("bio"),
  photoUrl: text("photo_url"),
  isAdmin: boolean("is_admin").default(false),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  barberId: integer("barber_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: integer("price").notNull(),
  duration: integer("duration").notNull(),
  isActive: boolean("is_active").default(true),
});

export const schedules = pgTable("schedules", {
  id: serial("id").primaryKey(),
  barberId: integer("barber_id").references(() => users.id).notNull(),
  dayOfWeek: integer("day_of_week").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  isDayOff: boolean("is_day_off").default(false),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  barberId: integer("barber_id").references(() => users.id).notNull(),
  serviceId: integer("service_id").references(() => services.id).notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone").notNull(),
  status: text("status").notNull().default("booked"),
  createdAt: timestamp("created_at").defaultNow(),
});


export const usersRelations = relations(users, ({ many }) => ({
  services: many(services),
  appointments: many(appointments),
  schedules: many(schedules),
}));

export const servicesRelations = relations(services, ({ one }) => ({
  barber: one(users, {
    fields: [services.barberId],
    references: [users.id],
  }),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  barber: one(users, {
    fields: [appointments.barberId],
    references: [users.id],
  }),
  service: one(services, {
    fields: [appointments.serviceId],
    references: [services.id],
  }),
}));

export const schedulesRelations = relations(schedules, ({ one }) => ({
  barber: one(users, {
    fields: [schedules.barberId],
    references: [users.id],
  }),
}));


export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export const insertScheduleSchema = createInsertSchema(schedules).omit({ id: true });
export const insertAppointmentSchema = createInsertSchema(appointments).omit({ id: true, createdAt: true });


export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;

export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;

export type CreateAppointmentRequest = InsertAppointment;
export type UpdateAppointmentStatusRequest = { status: string };

export type TimeSlot = {
  time: string;
  available: boolean;
};
