import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Clock, Flame, Wind, Leaf, Heart, Zap, Sun, Moon, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

type Difficulty = "Beginner" | "Intermediate" | "Advanced";
type Category = "Flexibility" | "Strength" | "Cardio" | "Balance" | "Core";

interface Asana {
  id: string;
  name: string;
  sanskrit: string;
  difficulty: Difficulty;
  duration: string;
  benefits: string[];
  steps: string[];
  description: string;
  accent: string;
  icon: typeof Leaf;
}

interface Exercise {
  id: string;
  name: string;
  category: Category;
  duration: string;
  reps: string;
  difficulty: Difficulty;
  description: string;
  steps: string[];
  benefits: string[];
  accent: string;
  icon: typeof Activity;
}

const ASANAS: Asana[] = [
  {
    id: "sukhasana",
    name: "Easy Pose",
    sanskrit: "Sukhasana",
    difficulty: "Beginner",
    duration: "5–10 min",
    accent: "#4ade80",
    icon: Leaf,
    description: "A comfortable seated cross-legged posture that forms the foundation of most meditation practice. It calms the mind and aligns the spine.",
    steps: [
      "Sit on a yoga mat or cushion with legs crossed comfortably.",
      "Rest your hands on your knees, palms facing upward or downward.",
      "Lengthen your spine, lifting the crown of your head toward the ceiling.",
      "Relax your shoulders away from your ears.",
      "Close your eyes softly and breathe naturally through your nose.",
      "Hold the position and focus on your breath for the duration.",
    ],
    benefits: ["Calms the mind", "Opens the hips", "Reduces anxiety", "Improves focus", "Strengthens the back"],
  },
  {
    id: "padmasana",
    name: "Lotus Pose",
    sanskrit: "Padmasana",
    difficulty: "Intermediate",
    duration: "10–20 min",
    accent: "#a78bfa",
    icon: Heart,
    description: "The classic meditation pose that represents enlightenment and spiritual awakening. It creates a stable foundation for deep meditative states.",
    steps: [
      "Begin in a seated position with legs extended in front of you.",
      "Bend your right knee and place the right foot on top of the left thigh, sole facing up.",
      "Bend your left knee and tuck the left foot under the right thigh or place it on top.",
      "Bring both knees as close to the floor as possible.",
      "Rest hands on knees in a mudra (Chin Mudra: touch index finger to thumb).",
      "Straighten the spine and breathe steadily for the full duration.",
    ],
    benefits: ["Deep hip opening", "Stimulates pelvis and abdomen", "Calms the nervous system", "Promotes focused awareness", "Strengthens the spine"],
  },
  {
    id: "balasana",
    name: "Child's Pose",
    sanskrit: "Balasana",
    difficulty: "Beginner",
    duration: "3–5 min",
    accent: "#34d399",
    icon: Moon,
    description: "A gentle resting posture that activates the parasympathetic nervous system, releasing tension in the back, shoulders, and chest.",
    steps: [
      "Kneel on the floor with your toes together and knees hip-width apart.",
      "Exhale and lower your torso down between your thighs.",
      "Extend your arms forward, palms resting on the floor, or lay them alongside your body.",
      "Let your forehead rest gently on the mat.",
      "Breathe deeply into your back body, feeling the ribcage expand.",
      "Remain still, surrendering tension with each exhale.",
    ],
    benefits: ["Relieves back tension", "Calms the brain", "Stretches hips and ankles", "Reduces fatigue", "Encourages self-reflection"],
  },
  {
    id: "savasana",
    name: "Corpse Pose",
    sanskrit: "Savasana",
    difficulty: "Beginner",
    duration: "5–15 min",
    accent: "#60a5fa",
    icon: Wind,
    description: "The ultimate relaxation posture that integrates all the benefits of your practice. It trains the body into complete stillness and surrender.",
    steps: [
      "Lie flat on your back, legs slightly apart, arms resting alongside the body.",
      "Let your feet fall open naturally to either side.",
      "Turn your palms face up, fingers loosely curled.",
      "Close your eyes and take a few deep breaths to settle in.",
      "Consciously release tension from each body part, starting at your feet.",
      "Allow your breath to become natural and let your mind become quiet.",
    ],
    benefits: ["Reduces blood pressure", "Calms the nervous system", "Relieves stress and fatigue", "Improves sleep quality", "Deepens body awareness"],
  },
  {
    id: "vrikshasana",
    name: "Tree Pose",
    sanskrit: "Vrikshasana",
    difficulty: "Beginner",
    duration: "1–2 min each side",
    accent: "#fb923c",
    icon: Leaf,
    description: "A standing balancing posture that cultivates focus, equanimity, and a rooted yet expansive presence — like a tree in a breeze.",
    steps: [
      "Stand tall with feet together, arms relaxed at your sides.",
      "Shift your weight onto your left foot, pressing it firmly into the ground.",
      "Bend your right knee and place the right foot on the inner left thigh or calf (avoid the knee).",
      "Bring palms together at your heart center or raise arms overhead.",
      "Fix your gaze on a still point directly in front of you.",
      "Breathe steadily, holding for the duration, then switch sides.",
    ],
    benefits: ["Improves balance and stability", "Strengthens legs and core", "Develops concentration", "Stretches the inner thighs", "Builds confidence"],
  },
  {
    id: "anulom-vilom",
    name: "Alternate Nostril Breathing",
    sanskrit: "Anulom Vilom Pranayama",
    difficulty: "Beginner",
    duration: "5–10 min",
    accent: "#c084fc",
    icon: Wind,
    description: "A foundational pranayama (breath control) technique that balances the left and right hemispheres of the brain, inducing deep calm.",
    steps: [
      "Sit in a comfortable position with your spine erect.",
      "Place your left hand on your left knee with palm upward.",
      "Raise your right hand and position your index and middle fingers between your brows.",
      "Close your right nostril with your right thumb and inhale slowly through the left nostril for 4 counts.",
      "Close both nostrils and retain breath for 4 counts.",
      "Open the right nostril, exhale slowly for 8 counts. Inhale right for 4, retain 4, exhale left for 8. This is one cycle. Repeat 10–15 times.",
    ],
    benefits: ["Balances nervous system", "Reduces anxiety and stress", "Improves lung capacity", "Enhances concentration", "Promotes emotional equilibrium"],
  },
];

const EXERCISES: Exercise[] = [
  {
    id: "sun-salutation",
    name: "Sun Salutation",
    category: "Flexibility",
    duration: "10–15 min",
    reps: "5–10 rounds",
    difficulty: "Beginner",
    accent: "#facc15",
    icon: Sun,
    description: "A dynamic sequence of 12 yoga poses that warms up the entire body, synchronizing breath with movement. The perfect morning ritual.",
    steps: [
      "Mountain Pose (Tadasana): Stand tall, hands at heart center, breathe.",
      "Upward Salute: Inhale, sweep arms overhead, slight backbend.",
      "Standing Forward Fold: Exhale, hinge at hips, hands to floor.",
      "Low Lunge: Inhale, step right foot back, lower knee.",
      "Plank Pose: Hold breath, step left foot back, body in a line.",
      "Eight-Limbed Pose: Exhale, lower knees, chest, and chin to mat.",
      "Cobra: Inhale, press up through hands, lift chest.",
      "Downward Dog: Exhale, push hips up and back, hold 5 breaths.",
      "Reverse the sequence back to standing. Repeat on the other side.",
    ],
    benefits: ["Full-body warm-up", "Improves flexibility", "Strengthens muscles", "Boosts circulation", "Energizes the body"],
  },
  {
    id: "bodyweight-circuit",
    name: "Bodyweight Circuit",
    category: "Strength",
    duration: "20–25 min",
    reps: "3 rounds",
    difficulty: "Intermediate",
    accent: "#fb923c",
    icon: Zap,
    description: "A complete no-equipment strength circuit targeting every major muscle group. Build functional strength, endurance, and lean muscle.",
    steps: [
      "Push-Ups × 12: Hands shoulder-width, lower chest to floor, press up.",
      "Bodyweight Squats × 15: Feet shoulder-width, lower until thighs parallel to floor.",
      "Reverse Lunges × 10 each leg: Step back and lower back knee to just above floor.",
      "Plank Hold × 30 sec: Forearms on floor, body straight from head to heels.",
      "Glute Bridges × 15: Lie on back, feet flat, push hips to ceiling, squeeze at the top.",
      "Mountain Climbers × 20 reps: Plank position, drive knees toward chest alternately.",
      "Rest 60 seconds between rounds.",
    ],
    benefits: ["Builds full-body strength", "No equipment needed", "Burns calories", "Improves core stability", "Increases muscular endurance"],
  },
  {
    id: "hiit-cardio",
    name: "HIIT Cardio Burst",
    category: "Cardio",
    duration: "15 min",
    reps: "4 rounds",
    difficulty: "Advanced",
    accent: "#f87171",
    icon: Flame,
    description: "High-intensity intervals that torch calories and spike your cardiovascular fitness in a fraction of the time of traditional cardio.",
    steps: [
      "Jumping Jacks × 30 sec: Arms and legs wide on the jump, return to start on land.",
      "High Knees × 30 sec: Run in place, driving knees up to hip height.",
      "Burpees × 30 sec: Jump up, drop to plank, do a push-up, jump back to feet.",
      "Jump Squats × 30 sec: Squat deep, then explode up into a jump.",
      "Rest 30 seconds actively (march in place).",
      "Repeat for 4 rounds. Cool down with 3–5 min of light stretching.",
    ],
    benefits: ["Maximum calorie burn", "Elevates metabolism for hours", "Improves cardiovascular health", "Builds explosive power", "Time-efficient"],
  },
  {
    id: "core-flow",
    name: "Core Flow",
    category: "Core",
    duration: "15 min",
    reps: "2–3 rounds",
    difficulty: "Intermediate",
    accent: "#34d399",
    icon: Activity,
    description: "A mindful core-strengthening sequence that builds a resilient, functional midsection without straining the lower back.",
    steps: [
      "Dead Bug × 10: Lie on back, arms/legs raised, slowly lower opposite arm and leg.",
      "Bicycle Crunches × 20: Rotate elbow toward opposite knee with control.",
      "Leg Raises × 12: Keep lower back pressed to floor, raise legs to 90°.",
      "Side Plank × 20 sec each side: Stack feet, lift hips, arm extended upward.",
      "Bird Dog × 10 each side: On all fours, extend opposite arm and leg.",
      "Hollow Body Hold × 20 sec: Lower back pressed into floor, legs and shoulders hovering.",
    ],
    benefits: ["Strengthens deep core", "Protects the lower back", "Improves posture", "Enhances athletic performance", "Reduces injury risk"],
  },
  {
    id: "morning-stretch",
    name: "Morning Mobility Flow",
    category: "Flexibility",
    duration: "10 min",
    reps: "1 round",
    difficulty: "Beginner",
    accent: "#60a5fa",
    icon: Wind,
    description: "A gentle wake-up sequence to lubricate your joints, release overnight stiffness, and prepare your body and mind for the day ahead.",
    steps: [
      "Neck Rolls × 5 each direction: Gently roll your head in slow circles.",
      "Cat-Cow × 10 reps: On all fours, arch and round the spine with breath.",
      "Supine Twist × 30 sec each side: Lie on back, draw knee to chest, twist across.",
      "Hip Flexor Stretch × 30 sec each: Low lunge, sink hips forward.",
      "Seated Hamstring Stretch × 30 sec each: Reach for feet with straight legs.",
      "Standing Side Stretch × 20 sec each: Reach one arm overhead and bend gently to the side.",
    ],
    benefits: ["Reduces morning stiffness", "Improves joint mobility", "Boosts circulation", "Prepares body for movement", "Sets a calm tone for the day"],
  },
  {
    id: "walking-meditation",
    name: "Walking Meditation",
    category: "Balance",
    duration: "15–20 min",
    reps: "Continuous",
    difficulty: "Beginner",
    accent: "#a78bfa",
    icon: Leaf,
    description: "A moving mindfulness practice that anchors attention to each step, making the ordinary act of walking a powerful form of meditation.",
    steps: [
      "Find a quiet path — indoors or outdoors — roughly 10–20 feet long.",
      "Stand still for a moment, take three deep breaths, and set an intention.",
      "Begin walking at a pace much slower than normal, noticing each sensation.",
      "Lift your heel, move your foot forward, lower it. Feel each micro-movement.",
      "When your mind wanders, gently return attention to the soles of your feet.",
      "At the end of your path, pause, turn slowly, and continue. Repeat for the full duration.",
    ],
    benefits: ["Grounds the mind in the body", "Accessible form of mindfulness", "Reduces rumination", "Improves proprioception", "Can be done anywhere"],
  },
];

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  Beginner: "bg-emerald-500/10 text-emerald-600",
  Intermediate: "bg-amber-500/10 text-amber-600",
  Advanced: "bg-red-500/10 text-red-600",
};

const CATEGORY_COLORS: Record<Category, string> = {
  Flexibility: "bg-blue-500/10 text-blue-600",
  Strength: "bg-orange-500/10 text-orange-600",
  Cardio: "bg-red-500/10 text-red-600",
  Balance: "bg-violet-500/10 text-violet-600",
  Core: "bg-teal-500/10 text-teal-600",
};

function AsanaCard({ asana, index }: { asana: Asana; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = asana.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, ease: "easeOut" }}
      className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
      data-testid={`card-asana-${asana.id}`}
    >
      <div
        className="h-1.5 w-full"
        style={{ backgroundColor: asana.accent }}
      />
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div
            className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: asana.accent + "22", color: asana.accent }}
          >
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap gap-2 mb-1">
              <h3 className="font-serif text-lg font-semibold text-foreground">{asana.name}</h3>
              <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", DIFFICULTY_COLORS[asana.difficulty])}>
                {asana.difficulty}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium italic mb-2">{asana.sanskrit}</p>
            <div className="flex items-center gap-1 text-muted-foreground mb-3">
              <Clock className="w-3.5 h-3.5" />
              <span className="text-sm">{asana.duration}</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{asana.description}</p>
          </div>
        </div>

        <button
          data-testid={`button-expand-${asana.id}`}
          onClick={() => setExpanded(!expanded)}
          className="mt-4 flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors w-full"
        >
          <span>{expanded ? "Hide details" : "View steps & benefits"}</span>
          <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              key="details"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="mt-5 space-y-5 border-t border-border pt-5">
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Step-by-step</h4>
                  <ol className="space-y-2">
                    {asana.steps.map((step, i) => (
                      <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                        <span
                          className="flex-shrink-0 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center mt-0.5"
                          style={{ backgroundColor: asana.accent + "22", color: asana.accent }}
                        >
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Benefits</h4>
                  <div className="flex flex-wrap gap-2">
                    {asana.benefits.map((b) => (
                      <span
                        key={b}
                        className="text-xs px-3 py-1.5 rounded-full font-medium"
                        style={{ backgroundColor: asana.accent + "18", color: asana.accent }}
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function ExerciseCard({ exercise, index }: { exercise: Exercise; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = exercise.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, ease: "easeOut" }}
      className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
      data-testid={`card-exercise-${exercise.id}`}
    >
      <div
        className="h-1.5 w-full"
        style={{ backgroundColor: exercise.accent }}
      />
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div
            className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: exercise.accent + "22", color: exercise.accent }}
          >
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap gap-2 mb-1">
              <h3 className="font-serif text-lg font-semibold text-foreground">{exercise.name}</h3>
              <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", DIFFICULTY_COLORS[exercise.difficulty])}>
                {exercise.difficulty}
              </span>
              <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", CATEGORY_COLORS[exercise.category])}>
                {exercise.category}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-2 mb-3">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                <span className="text-sm">{exercise.duration}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Zap className="w-3.5 h-3.5" />
                <span className="text-sm">{exercise.reps}</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{exercise.description}</p>
          </div>
        </div>

        <button
          data-testid={`button-expand-exercise-${exercise.id}`}
          onClick={() => setExpanded(!expanded)}
          className="mt-4 flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors w-full"
        >
          <span>{expanded ? "Hide details" : "View steps & benefits"}</span>
          <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              key="details"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="mt-5 space-y-5 border-t border-border pt-5">
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Step-by-step</h4>
                  <ol className="space-y-2">
                    {exercise.steps.map((step, i) => (
                      <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                        <span
                          className="flex-shrink-0 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center mt-0.5"
                          style={{ backgroundColor: exercise.accent + "22", color: exercise.accent }}
                        >
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Benefits</h4>
                  <div className="flex flex-wrap gap-2">
                    {exercise.benefits.map((b) => (
                      <span
                        key={b}
                        className="text-xs px-3 py-1.5 rounded-full font-medium"
                        style={{ backgroundColor: exercise.accent + "18", color: exercise.accent }}
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function GuidePage() {
  const [activeTab, setActiveTab] = useState<"meditation" | "exercises">("meditation");

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header className="space-y-1">
        <h2 className="text-muted-foreground font-medium uppercase tracking-wider text-sm">Library</h2>
        <h1 className="text-4xl font-serif font-bold text-foreground">Wellness Guide</h1>
        <p className="text-muted-foreground text-sm pt-1">
          Curated asanas, breathing techniques, and workouts to support your daily practice.
        </p>
      </header>

      {/* Tab Switcher */}
      <div className="flex bg-muted rounded-2xl p-1.5 gap-1">
        {[
          { id: "meditation", label: "Meditation & Asanas", icon: Leaf },
          { id: "exercises", label: "Exercises", icon: Zap },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              data-testid={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id as "meditation" | "exercises")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-300",
                isActive
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "meditation" ? (
          <motion.div
            key="meditation"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
              <p className="text-sm text-foreground/80 leading-relaxed">
                <span className="font-semibold text-foreground">Begin with breath.</span> Each practice below builds the foundation for deeper meditation. Start with beginner poses and progress gradually. Consistency for 5–10 minutes daily outweighs occasional long sessions.
              </p>
            </div>
            {ASANAS.map((asana, i) => (
              <AsanaCard key={asana.id} asana={asana} index={i} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="exercises"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4">
              <p className="text-sm text-foreground/80 leading-relaxed">
                <span className="font-semibold text-foreground">Move with intention.</span> These routines are designed to complement your meditation practice. Begin with a 5-minute warm-up, follow the steps at your own pace, and finish with a cool-down stretch.
              </p>
            </div>
            {EXERCISES.map((exercise, i) => (
              <ExerciseCard key={exercise.id} exercise={exercise} index={i} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
