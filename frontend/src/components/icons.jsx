import {
  Check, CircleCheck, BadgeCheck, Star, ShieldCheck, FlaskConical,
  Pill, Syringe, Leaf, Globe, Award, Heart, Lightbulb, Rocket,
  Target, Users, Clock, Zap, Microscope, Factory,Circle,
} from "lucide-react";

const FilledCircle = (props) => <Circle {...props} fill="currentColor" />;


// name saved in database -> icon component
export const ICONS = {
  check: Check,
   dot: FilledCircle,
  "circle-check": CircleCheck,
  "badge-check": BadgeCheck,
  star: Star,
  shield: ShieldCheck,
  flask: FlaskConical,
  pill: Pill,
  syringe: Syringe,
  leaf: Leaf,
  globe: Globe,
  award: Award,
  heart: Heart,
  lightbulb: Lightbulb,
  rocket: Rocket,
  target: Target,
  users: Users,
  clock: Clock,
  zap: Zap,
  microscope: Microscope,
  factory: Factory,
};