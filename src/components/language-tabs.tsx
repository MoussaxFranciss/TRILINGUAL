import { motion } from 'framer-motion';
import { languageMeta } from '../lib/utils';
import type { Language } from '../types';

interface Props {
  value: Language;
  onChange: (language: Language) => void;
}

export function LanguageTabs({ value, onChange }: Props) {
  return (
    <div className="mx-auto flex w-fit gap-3 rounded-full border border-white/20 bg-slate-950/60 p-2 backdrop-blur-xl">
      {(Object.keys(languageMeta) as Language[]).map((language) => {
        const active = value === language;
        return (
          <button
            key={language}
            aria-label={`Switch to ${languageMeta[language].label}`}
            onClick={() => onChange(language)}
            className="relative rounded-full px-6 py-3 text-lg font-semibold text-white transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            {active && (
              <motion.span
                layoutId="active-language"
                className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-violet to-brand-blue"
                transition={{ duration: 0.3, ease: [0.25, 0.8, 0.25, 1] }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <span>{languageMeta[language].flag}</span>
              <span>{languageMeta[language].label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
