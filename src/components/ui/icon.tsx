import {
  ArrowRight,
  Banknote,
  Bell,
  Bike,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  Eye,
  EyeOff,
  Hourglass,
  House,
  Info,
  ListChecks,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  MessageSquareText,
  Navigation,
  Package,
  Phone,
  Power,
  ShieldCheck,
  Store,
  User,
  Wallet,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react-native';

import { palette, sizes, type PaletteColor } from '@/constants/tokens';

/** Add new icons here; screens refer to them by name. */
const icons = {
  'arrow-right': ArrowRight,
  banknote: Banknote,
  bell: Bell,
  bike: Bike,
  check: Check,
  'check-circle': CircleCheck,
  'chevron-right': ChevronRight,
  clock: Clock,
  eye: Eye,
  'eye-off': EyeOff,
  home: House,
  hourglass: Hourglass,
  info: Info,
  jobs: ListChecks,
  lock: Lock,
  login: LogIn,
  logout: LogOut,
  mail: Mail,
  navigation: Navigation,
  note: MessageSquareText,
  pin: MapPin,
  package: Package,
  phone: Phone,
  power: Power,
  shield: ShieldCheck,
  store: Store,
  user: User,
  wallet: Wallet,
  warning: TriangleAlert,
  'x-circle': CircleX,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

export function Icon({
  name,
  size = sizes.tabIcon,
  color = 'text',
  strokeWidth = sizes.iconStroke,
}: {
  name: IconName;
  size?: number;
  color?: PaletteColor | (string & {});
  strokeWidth?: number;
}) {
  const LucideComponent = icons[name];
  const resolved = color in palette ? palette[color as PaletteColor] : color;
  return <LucideComponent size={size} color={resolved} strokeWidth={strokeWidth} />;
}
