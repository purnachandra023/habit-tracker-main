import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Check } from "lucide-react";
import { Icons } from "@/components/icons";
import { cn } from "@/lib/utils";
import type { AlarmEvent } from "@/services/notifications";

interface AlarmBannerProps {
  alarm: AlarmEvent | null;
  onDismiss: () => void;
  onMarkDone: () => void;
}

export function AlarmBanner({ alarm, onDismiss, onMarkDone }: AlarmBannerProps) {
  const IconComp = alarm ? ((Icons as any)[alarm.habit.icon] || Icons.star) : null;

  return (
    <AnimatePresence>
      {alarm && (
        <motion.div
          key={`alarm-${alarm.habit.id}-${alarm.firedAt.getTime()}`}
          initial={{ y: -80, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -80, opacity: 0, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4"
          data-testid="alarm-banner"
        >
          <div
            className={cn(
              "relative flex items-center gap-3 p-4 rounded-2xl shadow-xl border overflow-hidden",
              "bg-card border-primary/30"
            )}
          >
            {/* Animated pulsing background */}
            <motion.div
              className="absolute inset-0 rounded-2xl"
              style={{ backgroundColor: alarm.habit.color + "10" }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Bell ring animation */}
            <motion.div
              className="relative flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: alarm.habit.color + "20", color: alarm.habit.color }}
              animate={{ rotate: [-8, 8, -6, 6, -4, 4, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2 }}
            >
              <Bell className="w-5 h-5 absolute top-0.5 right-0.5 text-foreground/70 w-3 h-3" />
              {IconComp && <IconComp className="w-5 h-5" />}
            </motion.div>

            <div className="relative flex-1 min-w-0">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Time for your habit</p>
              <p className="text-base font-semibold text-foreground truncate">{alarm.habit.name}</p>
            </div>

            <div className="relative flex items-center gap-1.5">
              <button
                data-testid="button-alarm-done"
                onClick={onMarkDone}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: alarm.habit.color }}
              >
                <Check className="w-3.5 h-3.5" />
                Done
              </button>
              <button
                data-testid="button-alarm-dismiss"
                onClick={onDismiss}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
