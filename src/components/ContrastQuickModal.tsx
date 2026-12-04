import React from 'react';
import { Check, Eye, X } from 'lucide-react';
import { ContrastModeOption } from '../types/literacy';

interface ContrastQuickModalProps {
  isOpen: boolean;
  currentMode: ContrastModeOption;
  onSelect: (mode: ContrastModeOption) => void;
  onClose: () => void;
}

const CONTRAST_MODES: {
  id: ContrastModeOption;
  label: string;
  description: string;
  bg: string;
  fg: string;
  border: string;
}[] = [
  {
    id: 'default',
    label: '기본 모드',
    description: '밝은 크림색 바탕 · 진한 글씨',
    bg: '#F5F3EC',
    fg: '#1A1E1A',
    border: '#B8C2B9',
  },
  {
    id: 'hc1',
    label: '고대비 1',
    description: '흰색 바탕 · 검정색 글씨',
    bg: '#FFFFFF',
    fg: '#000000',
    border: '#000000',
  },
  {
    id: 'hc2',
    label: '고대비 2',
    description: '검정색 바탕 · 흰색 글씨',
    bg: '#000000',
    fg: '#FFFFFF',
    border: '#FFFFFF',
  },
  {
    id: 'hc3',
    label: '고대비 3',
    description: '검정색 바탕 · 노란색 글씨',
    bg: '#000000',
    fg: '#FFFF00',
    border: '#FFFF00',
  },
];

export const ContrastQuickModal: React.FC<ContrastQuickModalProps> = ({
  isOpen,
  currentMode,
  onSelect,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.56)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contrast-modal-title"
    >
      <div className="cd-page w-full max-w-lg rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 id="contrast-modal-title" className="text-lg sm:text-xl font-bold">
              화면 대비 설정
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cd-btn-secondary min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="화면 대비 설정 닫기"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="화면 대비 모드">
          {CONTRAST_MODES.map((mode) => {
            const isSelected = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelect(mode.id)}
                className="min-h-[78px] rounded-xl p-4 text-left flex flex-col justify-between cursor-pointer"
                style={{
                  backgroundColor: mode.bg,
                  color: mode.fg,
                  border: isSelected ? `3px solid ${mode.border}` : `1.5px solid ${mode.border}`,
                  outline: isSelected ? '2px solid var(--focus-ring)' : undefined,
                  outlineOffset: isSelected ? '2px' : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="font-bold text-sm sm:text-base">{mode.label}</span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      선택됨
                    </span>
                  )}
                </div>
                <span className="text-xs sm:text-sm opacity-90">{mode.description}</span>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cd-btn-primary min-h-[44px] px-5 rounded-lg font-bold text-sm cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
