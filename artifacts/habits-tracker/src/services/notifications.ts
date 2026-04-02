export type ReminderHabit = {
  id: number;
  name: string;
  icon: string;
  color: string;
  reminderTime: string | null;
};

export type AlarmEvent = {
  habit: ReminderHabit;
  firedAt: Date;
};

type AlarmListener = (event: AlarmEvent) => void;

class NotificationService {
  private listeners: AlarmListener[] = [];
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private firedToday: Set<string> = new Set();
  private lastDay: string = "";

  subscribe(listener: AlarmListener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private emit(event: AlarmEvent) {
    this.listeners.forEach((l) => l(event));
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!("Notification" in window)) return "denied";
    if (Notification.permission === "granted") return "granted";
    if (Notification.permission !== "denied") {
      return await Notification.requestPermission();
    }
    return Notification.permission;
  }

  private fireAlarm(habit: ReminderHabit) {
    const event: AlarmEvent = { habit, firedAt: new Date() };
    this.emit(event);

    if (Notification.permission === "granted") {
      const notif = new Notification(`Time for ${habit.name}`, {
        body: "Tap to mark it as done in your daily tracker.",
        icon: "/favicon.ico",
        tag: `habit-${habit.id}`,
        requireInteraction: false,
      });
      notif.onclick = () => {
        window.focus();
        notif.close();
      };
      setTimeout(() => notif.close(), 8000);
    }
  }

  start(getHabits: () => ReminderHabit[]) {
    if (this.intervalId !== null) return;

    const check = () => {
      const now = new Date();
      const today = now.toISOString().split("T")[0];
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const currentTime = `${hh}:${mm}`;

      if (this.lastDay !== today) {
        this.firedToday.clear();
        this.lastDay = today;
      }

      const habits = getHabits();
      for (const habit of habits) {
        if (!habit.reminderTime) continue;
        const key = `${habit.id}-${today}-${habit.reminderTime}`;
        if (this.firedToday.has(key)) continue;
        if (habit.reminderTime === currentTime) {
          this.firedToday.add(key);
          this.fireAlarm(habit);
        }
      }
    };

    check();
    this.intervalId = setInterval(check, 30_000);
  }

  stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const notificationService = new NotificationService();
