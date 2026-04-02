import { Loader2, Flame, TrendingUp, Target } from "lucide-react";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  useGetStreaks,
  useGetWeeklyStats,
  useGetTodayStats,
} from "@workspace/api-client-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Icons } from "@/components/icons";
import { cn } from "@/lib/utils";

export default function StatsPage() {
  const { data: streaks, isLoading: streaksLoading } = useGetStreaks();
  const { data: weeklyStats, isLoading: weeklyLoading } = useGetWeeklyStats();
  const { data: todayStats, isLoading: todayLoading } = useGetTodayStats();

  const isLoading = streaksLoading || weeklyLoading || todayLoading;

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
      </div>
    );
  }

  const maxStreak = Math.max(...(streaks?.map((s) => s.currentStreak) ?? [0]));
  const totalHabits = todayStats?.total ?? 0;
  const avgCompletion =
    weeklyStats && weeklyStats.length > 0
      ? Math.round(
          weeklyStats.reduce((sum, d) => sum + d.percentage, 0) /
            weeklyStats.length
        )
      : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header>
        <h2 className="text-muted-foreground font-medium uppercase tracking-wider text-sm mb-1">
          Overview
        </h2>
        <h1 className="text-4xl font-serif font-bold text-foreground">
          Your Progress
        </h1>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Total Habits",
            value: totalHabits,
            icon: Target,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Best Streak",
            value: `${maxStreak}d`,
            icon: Flame,
            color: "text-orange-500",
            bg: "bg-orange-500/10",
          },
          {
            label: "7-Day Avg",
            value: `${avgCompletion}%`,
            icon: TrendingUp,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
          },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-card border border-card-border rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm"
            data-testid={`stat-card-${card.label.toLowerCase().replace(/\s/g,"-")}`}
          >
            <div className={cn("w-10 h-10 rounded-full flex items-center justify-center mb-2", card.bg)}>
              <card.icon className={cn("w-5 h-5", card.color)} />
            </div>
            <p className="text-2xl font-bold text-foreground">{card.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Weekly Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-card-border rounded-2xl p-6 shadow-sm"
      >
        <h3 className="text-lg font-serif font-semibold text-foreground mb-5">
          Last 7 Days
        </h3>
        {weeklyStats && weeklyStats.length > 0 ? (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyStats} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
              <XAxis
                dataKey="date"
                tickFormatter={(val) => format(parseISO(val), "EEE")}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value: number) => [`${Math.round(value)}%`, "Completion"]}
                labelFormatter={(label) => format(parseISO(label), "EEEE, MMM d")}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "12px",
                  fontSize: "13px",
                  color: "hsl(var(--foreground))",
                }}
                cursor={{ fill: "hsl(var(--muted))", radius: 6 }}
              />
              <Bar dataKey="percentage" radius={[6, 6, 2, 2]} maxBarSize={40}>
                {weeklyStats.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.percentage >= 80
                        ? "hsl(var(--primary))"
                        : entry.percentage >= 50
                        ? "hsl(var(--chart-2))"
                        : "hsl(var(--muted-foreground))"
                    }
                    opacity={0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-muted-foreground text-sm text-center py-8">
            No data yet. Start tracking to see your weekly progress.
          </p>
        )}
      </motion.div>

      {/* Habit Streaks */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-3"
      >
        <h3 className="text-lg font-serif font-semibold text-foreground">
          Habit Streaks
        </h3>
        {streaks?.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4">
            No habits tracked yet.
          </p>
        ) : (
          streaks?.map((streak, i) => (
            <motion.div
              key={streak.habitId}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 + i * 0.05 }}
              className="bg-card border border-card-border rounded-2xl p-4 flex items-center gap-4 shadow-sm"
              data-testid={`streak-habit-${streak.habitId}`}
            >
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-foreground truncate">{streak.habitName}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Best: {streak.longestStreak} day{streak.longestStreak !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {streak.currentStreak > 0 && (
                  <div className="flex items-center gap-1 text-orange-500 bg-orange-500/10 rounded-full px-3 py-1">
                    <Flame className="w-4 h-4" />
                    <span className="text-sm font-bold">{streak.currentStreak}</span>
                  </div>
                )}
                <div className="text-right">
                  <p className="text-2xl font-bold font-serif text-foreground">
                    {streak.currentStreak}
                  </p>
                  <p className="text-xs text-muted-foreground">day streak</p>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}
