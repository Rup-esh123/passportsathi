import React from 'react';
import { Check, Circle } from 'lucide-react';

export const Timeline = ({ items = [], className = '' }) => {
  return (
    <ol className={`relative ${className}`}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isCompleted = item.status === 'completed';
        const isCurrent = item.status === 'current';
        const isPending = item.status === 'pending';

        return (
          <li key={item.id || index} className="relative flex gap-4 pb-6 last:pb-0">
            {/* Connecting Vertical Line */}
            {!isLast && (
              <span
                className={`absolute top-8 left-[15px] w-0.5 bottom-0 ${
                  isCompleted ? 'bg-success' : 'bg-border'
                }`}
                aria-hidden="true"
              />
            )}

            {/* Icon Node */}
            {isCompleted && (
              <span
                className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 border-success bg-success text-success-foreground"
                aria-hidden="true"
              >
                <Check className="size-4 stroke-[2.5]" />
              </span>
            )}

            {isCurrent && (
              <span
                className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 bg-card border-info text-info"
                aria-hidden="true"
              >
                <span className="size-2.5 rounded-full bg-info animate-pulse" />
              </span>
            )}

            {isPending && (
              <span
                className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 bg-card border-border text-muted-foreground"
                aria-hidden="true"
              >
                <Circle className="size-3" />
              </span>
            )}

            {/* Content Details */}
            <div className="min-w-0 pt-1">
              <p
                className={`font-medium text-sm flex items-center gap-2 ${
                  isCompleted
                    ? 'text-foreground'
                    : isCurrent
                    ? 'text-info font-semibold'
                    : 'text-muted-foreground'
                }`}
              >
                {item.title}
                {isCurrent && (
                  <span className="rounded-full bg-info-soft px-2 py-0.5 text-[11px] font-semibold text-info">
                    Current
                  </span>
                )}
              </p>
              {item.date && (
                <p className="text-xs text-muted-foreground mt-0.5">{item.date}</p>
              )}
              {item.description && (
                <p className="text-xs text-muted-foreground/90 mt-1">{item.description}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default Timeline;
