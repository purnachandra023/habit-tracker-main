import { Router, type IRouter } from "express";
import { db, habitsTable, completionsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import {
  CreateHabitBody,
  UpdateHabitBody,
  GetHabitParams,
  UpdateHabitParams,
  DeleteHabitParams,
  GetHabitCompletionsParams,
  CreateCompletionBody,
  DeleteCompletionBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/habits", async (req, res) => {
  const habits = await db.select().from(habitsTable).orderBy(habitsTable.createdAt);
  res.json(habits);
});

router.post("/habits", async (req, res) => {
  const body = CreateHabitBody.parse(req.body);
  const [habit] = await db.insert(habitsTable).values(body).returning();
  res.status(201).json(habit);
});

router.get("/habits/:id", async (req, res) => {
  const { id } = GetHabitParams.parse({ id: Number(req.params.id) });
  const [habit] = await db.select().from(habitsTable).where(eq(habitsTable.id, id));
  if (!habit) {
    res.status(404).json({ error: "Habit not found" });
    return;
  }
  res.json(habit);
});

router.patch("/habits/:id", async (req, res) => {
  const { id } = UpdateHabitParams.parse({ id: Number(req.params.id) });
  const body = UpdateHabitBody.parse(req.body);
  const [habit] = await db.update(habitsTable).set(body).where(eq(habitsTable.id, id)).returning();
  if (!habit) {
    res.status(404).json({ error: "Habit not found" });
    return;
  }
  res.json(habit);
});

router.delete("/habits/:id", async (req, res) => {
  const { id } = DeleteHabitParams.parse({ id: Number(req.params.id) });
  const [habit] = await db.delete(habitsTable).where(eq(habitsTable.id, id)).returning();
  if (!habit) {
    res.status(404).json({ error: "Habit not found" });
    return;
  }
  res.status(204).send();
});

router.get("/habits/:id/completions", async (req, res) => {
  const { id } = GetHabitCompletionsParams.parse({ id: Number(req.params.id) });
  const completions = await db
    .select()
    .from(completionsTable)
    .where(eq(completionsTable.habitId, id))
    .orderBy(desc(completionsTable.completedDate));
  res.json(completions);
});

router.post("/completions", async (req, res) => {
  const body = CreateCompletionBody.parse(req.body);
  const [existing] = await db
    .select()
    .from(completionsTable)
    .where(and(
      eq(completionsTable.habitId, body.habitId),
      eq(completionsTable.completedDate, body.completedDate),
    ));
  if (existing) {
    res.status(201).json(existing);
    return;
  }
  const [completion] = await db.insert(completionsTable).values(body).returning();
  res.status(201).json(completion);
});

router.delete("/completions", async (req, res) => {
  const body = DeleteCompletionBody.parse(req.body);
  await db
    .delete(completionsTable)
    .where(and(
      eq(completionsTable.habitId, body.habitId),
      eq(completionsTable.completedDate, body.completedDate),
    ));
  res.status(204).send();
});

router.get("/stats/today", async (req, res) => {
  const today = new Date().toISOString().split("T")[0];
  const habits = await db.select().from(habitsTable);
  const completions = await db
    .select()
    .from(completionsTable)
    .where(eq(completionsTable.completedDate, today));
  const total = habits.length;
  const completed = completions.length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  res.json({ total, completed, percentage });
});

router.get("/stats/streaks", async (req, res) => {
  const habits = await db.select().from(habitsTable);
  const result = [];

  for (const habit of habits) {
    const completions = await db
      .select()
      .from(completionsTable)
      .where(eq(completionsTable.habitId, habit.id))
      .orderBy(desc(completionsTable.completedDate));

    const dates = completions.map((c) => c.completedDate);
    let currentStreak = 0;
    let longestStreak = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let streak = 0;
    let checkDate = new Date(today);
    let inCurrentStreak = true;

    for (let i = 0; i < 365; i++) {
      const dateStr = checkDate.toISOString().split("T")[0];
      if (dates.includes(dateStr)) {
        streak++;
        if (streak > longestStreak) longestStreak = streak;
        if (inCurrentStreak) currentStreak = streak;
      } else {
        if (i === 0) {
          inCurrentStreak = false;
        } else if (inCurrentStreak) {
          inCurrentStreak = false;
        }
        streak = 0;
      }
      checkDate.setDate(checkDate.getDate() - 1);
    }

    result.push({
      habitId: habit.id,
      habitName: habit.name,
      currentStreak,
      longestStreak,
    });
  }

  res.json(result);
});

router.get("/stats/weekly", async (req, res) => {
  const habits = await db.select().from(habitsTable);
  const total = habits.length;
  const result = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const date = d.toISOString().split("T")[0];
    const completions = await db
      .select()
      .from(completionsTable)
      .where(eq(completionsTable.completedDate, date));
    const completed = completions.length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    result.push({ date, total, completed, percentage });
  }

  res.json(result);
});

export default router;
