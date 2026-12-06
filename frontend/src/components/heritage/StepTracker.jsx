import React from 'react';
import { Check } from 'lucide-react';

/**
 * StepTracker — Clean Linear Progress & Step Pipeline
 */
export default function StepTracker({
  steps = [],
  currentStep = 1,
  className = '',
}) {
  return (
    <div className={`w-full py-3 ${className}`} aria-label="Progress steps">
      {/* Mobile Compact Progress Bar */}
      <div className="block sm:hidden">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-burgundy font-serif font-bold">
            Step {currentStep} of {steps.length}
          </span>
          <span className="text-charcoal-muted truncate max-w-[200px]">
            {steps[currentStep - 1]?.label}
          </span>
        </div>
        <div className="w-full bg-softstone rounded-full h-2 overflow-hidden border border-softstone-border">
          <div
            className="bg-burgundy h-full rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Desktop Step Pipeline */}
      <div className="hidden sm:flex items-center justify-between relative">
        <div className="absolute top-5 left-6 right-6 h-[2px] bg-softstone-border -z-0" />
        
        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isCompleted = stepNum < currentStep || step.status === 'completed';
          const isCurrent = stepNum === currentStep || step.status === 'current';

          return (
            <div
              key={step.id || stepNum}
              className="relative z-10 flex flex-col items-center flex-1 text-center px-1"
            >
              {/* Step Circle Indicator */}
              <div
                className={`w-9 h-9 rounded-heritage flex items-center justify-center font-bold text-xs transition-all duration-200 border-2 ${
                  isCompleted
                    ? 'bg-olive text-white border-olive shadow-xs'
                    : isCurrent
                    ? 'bg-burgundy text-white border-burgundy shadow-subtle ring-2 ring-burgundy/20'
                    : 'bg-white text-charcoal-muted border-softstone-border'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 stroke-[2.5]" />
                ) : (
                  <span>{stepNum}</span>
                )}
              </div>

              {/* Step Label */}
              <div className="mt-2">
                <span
                  className={`block text-xs font-bold leading-tight ${
                    isCurrent
                      ? 'text-burgundy'
                      : isCompleted
                      ? 'text-walnut'
                      : 'text-charcoal-muted'
                  }`}
                >
                  {step.label}
                </span>
                {step.description && (
                  <span className="hidden md:block text-[11px] text-charcoal-muted/80 mt-0.5 max-w-[120px] mx-auto leading-snug">
                    {step.description}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

