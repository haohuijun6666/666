import React from 'react';
import { BookOpen, Brain, Languages, Layers, UserCheck } from 'lucide-react';
import { TabKey } from '../types';

interface BottomNavProps {
  activeTab: TabKey;
  onSelect: (tab: TabKey) => void;
  dueCount: number;
  mistakeCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelect,
  dueCount,
  mistakeCount
}) => {
  const items: {
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeTone?: 'indigo' | 'rose';
  }[] = [
    {
      key: 'learn',
      label: '背词',
      icon: Layers,
      badge: dueCount > 0 ? dueCount : undefined,
      badgeTone: 'indigo'
    },
    {
      key: 'read',
      label: '外刊',
      icon: BookOpen
    },
    {
      key: 'translate',
      label: '查词翻译',
      icon: Languages
    },
    {
      key: 'quiz',
      label: '测验',
      icon: Brain,
      badge: mistakeCount > 0 ? mistakeCount : undefined,
      badgeTone: 'rose'
    },
    {
      key: 'profile',
      label: '词库',
      icon: UserCheck
    }
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-md"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="主导航"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 px-1.5 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelect(item.key)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 transition active:scale-95 ${
                isActive ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 transition ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {item.badge !== undefined && (
                  <span
                    className={`absolute -right-2.5 -top-1.5 min-w-[16px] rounded-full px-1 text-center text-[10px] font-bold leading-4 text-white ${
                      item.badgeTone === 'rose' ? 'bg-rose-500' : 'bg-indigo-600'
                    }`}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'font-semibold' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
