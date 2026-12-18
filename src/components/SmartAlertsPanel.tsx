import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Plus } from 'lucide-react';
import type { SmartAlert } from '../types/study';

interface SmartAlertsPanelProps {
  alerts: SmartAlert[];
  onQuickLogSubject: (subject: string) => void;
}

export const SmartAlertsPanel: React.FC<SmartAlertsPanelProps> = ({
  alerts,
  onQuickLogSubject,
}) => {
  return (
    <section id="alerts" aria-labelledby="alerts-heading" className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="alerts-heading" className="font-display text-lg font-semibold text-slate-900">
          Smart Alerts
        </h2>
        <span className="text-xs text-slate-500 tabular-nums">
          Updates live from your study logs
        </span>
      </div>

      <div
        className={`grid grid-cols-1 gap-3 ${
          alerts.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
        }`}
        data-testid="smart-alerts-list"
      >
        {alerts.map((alert) => {
          const isWarning = alert.severity === 'warning';
          const isSuccess = alert.severity === 'success';

          const containerClasses = isWarning
            ? 'border-amber-200 bg-amber-50/70'
            : isSuccess
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-slate-200 bg-white';

          const labelText = isWarning
            ? alert.kind === 'inactivity'
              ? 'Revision reminder'
              : 'Low confidence'
            : isSuccess
              ? 'Goal achieved'
              : 'Weekly target';

          const labelColor = isWarning
            ? 'text-amber-800'
            : isSuccess
              ? 'text-emerald-800'
              : 'text-blue-700';

          // Extract subject name for quick action on inactivity/confidence alerts
          const subjectMatch =
            alert.kind === 'inactivity' && alert.id.startsWith('inactive-')
              ? alert.message.match(/studied\s+(.+?)\s+for\s+/i)?.[1]
              : alert.kind === 'confidence' && alert.id.startsWith('confidence-')
                ? alert.message.match(/^(.+?)\s+has your lowest/i)?.[1]
                : undefined;

          return (
            <div
              key={alert.id}
              data-testid={`alert-${alert.id}`}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 ${containerClasses}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0" aria-hidden="true">
                  {isWarning ? (
                    <AlertTriangle className="h-4 w-4 text-amber-700" />
                  ) : isSuccess ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  ) : (
                    <Clock className="h-4 w-4 text-blue-600" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-semibold ${labelColor}`}>{labelText}</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">{alert.message}</p>
                  {alert.detail && (
                    <p className="mt-1 text-xs text-slate-600">{alert.detail}</p>
                  )}
                </div>
              </div>

              {subjectMatch && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onQuickLogSubject(subjectMatch)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Log {subjectMatch}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
