import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { format } from "date-fns";
import { Link } from "wouter";
import { useGetHabits, useGetTodayStats, useGetHabitCompletions, useCreateCompletion, useDeleteCompletion, getGetTodayStatsQueryKey, getGetHabitCompletionsQueryKey, getGetWeeklyStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, BookOpen, ArrowRight, Bell, BellOff, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icons } from "@/components/icons";
import { Progress } from "@/components/ui/progress";
import { AlarmBanner } from "@/components/alarm-banner";
import { notificationService, type AlarmEvent } from "@/services/notifications";
import { useToast } from "@/hooks/use-toast";

export default function TodayPage() {
  const queryClient = useQueryClient();
  const todayDateStr = format(new Date(), "yyyy-MM-dd");
  const { toast } = useToast();

  const { data: habits, isLoading: habitsLoading } = useGetHabits();
  const { data: stats, isLoading: statsLoading } = useGetTodayStats();

  const [activeAlarm, setActiveAlarm] = useState<AlarmEvent | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );

  const habitsRef = useRef(habits ?? []);
  useEffect(() => { habitsRef.current = habits ?? []; }, [habits]);

  const createCompletion = useCreateCompletion({
    mutation: {
      onSuccess: (_, variables) => {
        const habitId = variables.data.habitId;
        queryClient.invalidateQueries({ queryKey: getGetHabitCompletionsQueryKey(habitId) });
        queryClient.invalidateQueries({ queryKey: getGetTodayStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetWeeklyStatsQueryKey() });
      }
    }
  });

  const deleteCompletion = useDeleteCompletion({
    mutation: {
      onSuccess: (_, variables) => {
        const habitId = variables.data.habitId;
        queryClient.invalidateQueries({ queryKey: getGetHabitCompletionsQueryKey(habitId) });
        queryClient.invalidateQueries({ queryKey: getGetTodayStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetWeeklyStatsQueryKey() });
      }
    }
  });

  const markDoneForHabit = useCallback((habitId: number) => {
    createCompletion.mutate({ data: { habitId, completedDate: todayDateStr } });
  }, [createCompletion, todayDateStr]);

  useEffect(() => {
    const unsub = notificationService.subscribe((event) => {
      setActiveAlarm(event);
    });
    notificationService.start(() => habitsRef.current);
    return () => {
      unsub();
      notificationService.stop();
    };
  }, []);

  const handleRequestPermission = async () => {
    const perm = await notificationService.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      toast({ title: "Reminders enabled!", description: "You'll get alerts when it's time for your habits." });
    }
  };

  const handleAlarmDone = () => {
    if (activeAlarm) {
      markDoneForHabit(activeAlarm.habit.id);
      toast({ title: `Great job! ${activeAlarm.habit.name} marked as done.` });
    }
    setActiveAlarm(null);
  };

  if (habitsLoading || statsLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
      </div>
    );
  }

  return (
    <>
      <AlarmBanner
        alarm={activeAlarm}
        onDismiss={() => setActiveAlarm(null)}
        onMarkDone={handleAlarmDone}
      />

      <div className="max-w-2xl mx-auto space-y-8">
        <header className="space-y-4">
          <div>
            <h2 className="text-muted-foreground font-medium uppercase tracking-wider text-sm mb-1">Today</h2>
            <h1 className="text-4xl md:text-5xl font-serif text-foreground font-bold">{format(new Date(), "EEEE, MMMM do")}</h1>
          </div>

          {stats && (
            <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm">
              <div className="flex justify-between items-end mb-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Daily Progress</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {stats.completed} <span className="text-muted-foreground text-lg font-normal">/ {stats.total}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-serif text-primary">{Math.round(stats.percentage)}%</span>
                </div>
              </div>
              <Progress value={stats.percentage} className="h-3 bg-muted" />
            </div>
          )}
        </header>

        {/* Notification permission banner */}
        {notifPermission === "default" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl dark:bg-amber-950/20 dark:border-amber-800/40"
          >
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-600">
              <Bell className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">Enable habit reminders</p>
              <p className="text-xs text-amber-700 dark:text-amber-500 mt-0.5">Get notified when it's time to do your habits</p>
            </div>
            <button
              onClick={handleRequestPermission}
              className="flex-shrink-0 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Enable
            </button>
          </motion.div>
        )}

        {notifPermission === "denied" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-2xl"
          >
            <BellOff className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <p className="text-xs text-muted-foreground">Notifications blocked. In-app reminders will still appear here.</p>
          </motion.div>
        )}

        {/* Guide CTA */}
        <Link href="/guide">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="group flex items-center gap-4 p-4 bg-primary/5 border border-primary/20 rounded-2xl cursor-pointer hover:bg-primary/10 hover:border-primary/40 transition-all duration-300"
            data-testid="link-guide-cta"
          >
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center text-primary">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">Explore Asanas & Exercises</p>
              <p className="text-xs text-muted-foreground mt-0.5">Step-by-step guides for meditation poses and workouts</p>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
          </motion.div>
        </Link>

        {habits?.length === 0 ? (
          <div className="text-center py-16 bg-card/50 rounded-2xl border border-dashed border-border">
            <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icons.leaf className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-serif font-medium mb-2 text-foreground">A fresh start</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-6">You haven't set up any habits yet. Start small with something you can commit to daily.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {habits?.map((habit, index) => (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, ease: "easeOut" }}
                >
                  <HabitRow
                    habit={habit}
                    todayStr={todayDateStr}
                    onToggle={(isCompleted) => {
                      if (isCompleted) {
                        deleteCompletion.mutate({ data: { habitId: habit.id, completedDate: todayDateStr } });
                      } else {
                        createCompletion.mutate({ data: { habitId: habit.id, completedDate: todayDateStr } });
                      }
                    }}
                    isPending={createCompletion.isPending || deleteCompletion.isPending}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </>
  );
}

const GUIDE_LABELS: Record<string, string> = {
  sun: "meditation", moon: "meditation", leaf: "meditation",
  heart: "meditation", droplet: "meditation", wind: "meditation",
  zap: "exercises", flame: "exercises", running: "exercises",
};

function HabitRow({ habit, todayStr, onToggle, isPending }: { habit: any, todayStr: string, onToggle: (val: boolean) => void, isPending: boolean }) {
  const { data: completions } = useGetHabitCompletions(habit.id);
  const isCompleted = useMemo(() => {
    return completions?.some((c: any) => c.completedDate === todayStr) || false;
  }, [completions, todayStr]);

  const IconComponent = (Icons as any)[habit.icon] || Icons.star;
  const guideTab = GUIDE_LABELS[habit.icon] || null;

  return (
    <div
      className={cn(
        "group relative flex items-center gap-4 p-4 md:p-5 bg-card rounded-2xl border transition-all duration-300",
        isCompleted ? "border-primary/30 shadow-sm bg-primary/5" : "border-card-border hover:border-primary/50 hover:shadow-md"
      )}
    >
      <button
        onClick={() => onToggle(isCompleted)}
        disabled={isPending}
        className={cn(
          "flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
          isCompleted
            ? "bg-primary text-primary-foreground shadow-inner scale-100"
            : "bg-muted text-muted-foreground hover:bg-primary/20 hover:text-primary hover:scale-105"
        )}
        style={!isCompleted ? { color: habit.color } : { backgroundColor: habit.color }}
      >
        <AnimatePresence mode="wait">
          {isCompleted ? (
            <motion.div
              key="check"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Check strokeWidth={3} className="w-6 h-6 text-white" />
            </motion.div>
          ) : (
            <motion.div
              key="icon"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <IconComponent strokeWidth={2.5} className="w-6 h-6" />
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      <div className="flex-1 min-w-0">
        <h3 className={cn(
          "text-lg font-medium transition-colors duration-300",
          isCompleted ? "text-foreground/70 line-through" : "text-foreground"
        )}>
          {habit.name}
        </h3>
        {habit.description && (
          <p className={cn(
            "text-sm mt-0.5 truncate transition-colors duration-300",
            isCompleted ? "text-muted-foreground/50" : "text-muted-foreground"
          )}>
            {habit.description}
          </p>
        )}
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          {habit.reminderTime && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              {formatTime(habit.reminderTime)}
            </span>
          )}
          {guideTab && (
            <Link
              href="/guide"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs text-primary/70 hover:text-primary font-medium transition-colors"
              data-testid={`link-guide-habit-${habit.id}`}
            >
              <BookOpen className="w-3 h-3" />
              View {guideTab} guide
            </Link>
          )}
        </div>
      </div>

      {/* Decorative side color strip */}
      <div
        className="absolute left-0 top-4 bottom-4 w-1.5 rounded-r-full opacity-20 transition-opacity group-hover:opacity-100"
        style={{ backgroundColor: habit.color }}
      />
    </div>
  );
}

function formatTime(time: string): string {
  const [hh, mm] = time.split(":").map(Number);
  const period = hh >= 12 ? "PM" : "AM";
  const h = hh % 12 || 12;
  return `${h}:${String(mm).padStart(2, "0")} ${period}`;
}
