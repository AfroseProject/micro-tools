import {
  GraduationCap,
  HeartPulse,
  Briefcase,
  Scale,
  Code2,
  Landmark,
} from 'lucide-react';
import type { VerticalIconName } from '@/config/verticals';

export function VerticalIcon({
  iconName,
  className = 'w-4 h-4',
}: {
  iconName: VerticalIconName;
  className?: string;
}) {
  switch (iconName) {
    case 'GraduationCap':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'HeartPulse':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'Briefcase':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'Scale':
      return <Scale className={className} aria-hidden="true" />;
    case 'Code2':
      return <Code2 className={className} aria-hidden="true" />;
    case 'Landmark':
      return <Landmark className={className} aria-hidden="true" />;
  }
}
