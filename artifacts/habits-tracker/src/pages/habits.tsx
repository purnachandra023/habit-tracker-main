import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Loader2, X, Check, Clock, Bell } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetHabits,
  useCreateHabit,
  useUpdateHabit,
  useDeleteHabit,
  getGetHabitsQueryKey,
  getGetTodayStatsQueryKey,
  getGetStreaksQueryKey,
} from "@workspace/api-client-react";
import { Icons } from "@/components/icons";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const PRESET_COLORS = [
  "#4ade80", "#fb923c", "#60a5fa", "#34d399",
  "#a78bfa", "#f472b6", "#facc15", "#f87171",
  "#38bdf8", "#c084fc",
];

const ICON_OPTIONS = [
  "sun", "moon", "heart", "star", "zap",
  "droplet", "flame", "leaf", "coffee", "book",
  "music", "running", "wind",
] as const;

type HabitFormData = {
  name: string;
  description: string;
  color: string;
  icon: string;
  reminderTime: string;
};

const defaultForm: HabitFormData = {
  name: "",
  description: "",
  color: "#4ade80",
  icon: "star",
  reminderTime: "",
};

export default function HabitsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<HabitFormData>(defaultForm);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const { data: habits, isLoading } = useGetHabits();

  const createHabit = useCreateHabit({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetHabitsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTodayStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStreaksQueryKey() });
        setShowForm(false);
        setForm(defaultForm);
        toast({ title: "Habit created", description: "Your new habit has been added." });
      },
    },
  });

  const updateHabit = useUpdateHabit({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetHabitsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStreaksQueryKey() });
        setEditingId(null);
        setForm(defaultForm);
        toast({ title: "Habit updated" });
      },
    },
  });

  const deleteHabit = useDeleteHabit({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetHabitsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTodayStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStreaksQueryKey() });
        setDeleteConfirmId(null);
        toast({ title: "Habit removed" });
      },
    },
  });

  function openEdit(habit: any) {
    setEditingId(habit.id);
    setForm({
      name: habit.name,
      description: habit.description || "",
      color: habit.color,
      icon: habit.icon,
      reminderTime: habit.reminderTime || "",
    });
    setShowForm(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      name: form.name,
      description: form.description || null,
      color: form.color,
      icon: form.icon,
      reminderTime: form.reminderTime || null,
    };
    if (editingId !== null) {
      updateHabit.mutate({ id: editingId, data: payload });
    } else {
      createHabit.mutate({ data: payload });
    }
  }

  function cancelForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(defaultForm);
  }

  const isFormOpen = showForm || editingId !== null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header className="flex items-end justify-between">
        <div>
          <h2 className="text-muted-foreground font-medium uppercase tracking-wider text-sm mb-1">Manage</h2>
          <h1 className="text-4xl font-serif font-bold text-foreground">My Habits</h1>
        </div>
        {!isFormOpen && (
          <Button
            data-testid="button-add-habit"
            onClick={() => { setShowForm(true); setEditingId(null); setForm(defaultForm); }}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Habit
          </Button>
        )}
      </header>

      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="bg-card border border-card-border rounded-2xl p-6 shadow-sm"
          >
            <h3 className="text-lg font-serif font-semibold mb-5 text-foreground">
              {editingId !== null ? "Edit Habit" : "New Habit"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Name</label>
                <Input
                  data-testid="input-habit-name"
                  placeholder="e.g. Morning walk"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Description (optional)</label>
                <Input
                  data-testid="input-habit-description"
                  placeholder="A short note about this habit"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Color</label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      data-testid={`button-color-${c.replace("#","")}`}
                      onClick={() => setForm({ ...form, color: c })}
                      className={cn(
                        "w-9 h-9 rounded-full transition-all duration-200 border-2",
                        form.color === c ? "border-foreground scale-110 shadow-md" : "border-transparent hover:scale-105"
                      )}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map((iconName) => {
                    const IconComp = (Icons as any)[iconName];
                    return (
                      <button
                        key={iconName}
                        type="button"
                        data-testid={`button-icon-${iconName}`}
                        onClick={() => setForm({ ...form, icon: iconName })}
                        className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 border",
                          form.icon === iconName
                            ? "bg-primary/10 border-primary/30 text-primary scale-110"
                            : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <IconComp className="w-5 h-5" />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                  Daily Reminder (optional)
                </label>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <input
                      type="time"
                      data-testid="input-reminder-time"
                      value={form.reminderTime}
                      onChange={(e) => setForm({ ...form, reminderTime: e.target.value })}
                      className="pl-9 pr-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40"
                    />
                  </div>
                  {form.reminderTime && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, reminderTime: "" })}
                      className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                    >
                      <X className="w-3 h-3" /> Clear
                    </button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">An alarm will ring each day at this time as a reminder.</p>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  data-testid="button-submit-habit"
                  disabled={createHabit.isPending || updateHabit.isPending || !form.name.trim()}
                  className="gap-2"
                >
                  {(createHabit.isPending || updateHabit.isPending) ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  {editingId !== null ? "Save Changes" : "Create Habit"}
                </Button>
                <Button type="button" variant="ghost" onClick={cancelForm}>
                  <X className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
        </div>
      ) : habits?.length === 0 ? (
        <div className="text-center py-16 bg-card/50 rounded-2xl border border-dashed border-border">
          <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icons.leaf className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-serif font-medium mb-2 text-foreground">Nothing yet</h3>
          <p className="text-muted-foreground max-w-sm mx-auto">Add your first habit to begin building your daily rituals.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {habits?.map((habit, index) => {
              const IconComp = (Icons as any)[habit.icon] || Icons.star;
              const isDeleting = deleteConfirmId === habit.id;
              const isEditingThis = editingId === habit.id;

              return (
                <motion.div
                  key={habit.id}
                  data-testid={`card-habit-${habit.id}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ delay: index * 0.04, ease: "easeOut" }}
                  className={cn(
                    "relative flex items-center gap-4 p-4 bg-card rounded-2xl border transition-all duration-200",
                    isEditingThis ? "border-primary/40 ring-2 ring-primary/10" : "border-card-border hover:shadow-md"
                  )}
                >
                  <div
                    className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: habit.color + "22", color: habit.color }}
                  >
                    <IconComp className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground truncate">{habit.name}</h3>
                    {habit.description && (
                      <p className="text-sm text-muted-foreground truncate mt-0.5">{habit.description}</p>
                    )}
                    {habit.reminderTime && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Bell className="w-3 h-3" />
                        {formatTime(habit.reminderTime)}
                      </span>
                    )}
                  </div>
                  <div className="absolute left-0 top-4 bottom-4 w-1.5 rounded-r-full" style={{ backgroundColor: habit.color + "66" }} />

                  {isDeleting ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground mr-1">Delete?</span>
                      <Button
                        size="sm"
                        variant="destructive"
                        data-testid={`button-confirm-delete-${habit.id}`}
                        onClick={() => deleteHabit.mutate({ id: habit.id })}
                        disabled={deleteHabit.isPending}
                        className="h-8 px-3"
                      >
                        {deleteHabit.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Yes"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteConfirmId(null)}
                        className="h-8 px-3"
                      >
                        No
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        data-testid={`button-edit-${habit.id}`}
                        onClick={() => openEdit(habit)}
                        className="h-9 w-9 text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        data-testid={`button-delete-${habit.id}`}
                        onClick={() => setDeleteConfirmId(habit.id)}
                        className="h-9 w-9 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function formatTime(time: string): string {
  const [hh, mm] = time.split(":").map(Number);
  const period = hh >= 12 ? "PM" : "AM";
  const h = hh % 12 || 12;
  return `${h}:${String(mm).padStart(2, "0")} ${period}`;
}
