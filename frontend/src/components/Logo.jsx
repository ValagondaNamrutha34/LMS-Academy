import { GraduationCap } from 'lucide-react';

export default function Logo({ light = false }) {
  return (
    <span className={`brand ${light ? 'brand-white' : ''}`}>
      <span className="brand-mark">
        <GraduationCap size={20} strokeWidth={2.4} />
      </span>
      <span>LMS Academy</span>
    </span>
  );
}
