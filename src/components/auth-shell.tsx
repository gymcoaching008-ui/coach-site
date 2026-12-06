import { Dial } from "./dial";

// Split layout for sign-up, sign-in and password reset: the form on the
// left, a quiet green panel with the 12-week dial and the steps on the right.
export function AuthShell({
  title,
  lead,
  panelTitle,
  steps,
  activeStep,
  children,
}: {
  title: string;
  lead: string;
  panelTitle: string;
  steps: string[];
  activeStep?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="hero grid min-h-dvh lg:grid-cols-[1fr_minmax(0,0.85fr)]">
      <div className="flex items-center justify-center px-6 pt-28 pb-16 md:px-10 lg:pt-32">
        <div className="w-full max-w-[440px]">
          {activeStep !== undefined && (
            <ol className="fade mb-6 flex gap-1.5 lg:hidden" aria-label={panelTitle}>
              {steps.map((s, i) => (
                <li key={s} className="flex-1" aria-current={i === activeStep ? "step" : undefined}>
                  <span aria-hidden="true" className={`block h-1 rounded-full ${i <= activeStep ? "bg-pine" : "bg-line"}`} />
                  <span className={i === activeStep ? "mt-2 block text-sm text-ink" : "sr-only"}>{s}</span>
                </li>
              ))}
            </ol>
          )}
          <h1 className="text-[clamp(2.25rem,4.4vw,3.25rem)] leading-[1.06] font-light tracking-[-0.035em]">
            <span className="mask">
              <span style={{ animationDelay: "100ms" }}>{title}</span>
            </span>
          </h1>
          <p className="fade mt-4 text-mute" style={{ animationDelay: "250ms" }}>{lead}</p>
          <div className="fade mt-10" style={{ animationDelay: "380ms" }}>{children}</div>
        </div>
      </div>

      <aside className="relative hidden overflow-hidden bg-pine text-paper lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-end lg:self-start">
        <Dial
          tone="paper"
          progress={activeStep !== undefined ? (activeStep + 1) / steps.length : undefined}
          className="dial-in absolute top-[7%] left-1/2 h-[440px] w-[440px] -translate-x-1/2 opacity-40"
        />
        <div className="relative p-14 xl:p-16">
          <p className="max-w-[18ch] text-[2rem] leading-[1.15] font-light tracking-[-0.03em]">{panelTitle}</p>
          <ol className="mt-10 flex flex-col gap-3 border-t border-paper/20 pt-8 text-[0.95rem]">
            {steps.map((s, i) => (
              <li key={s} className={`flex items-center gap-4 ${i === activeStep ? "text-paper" : "text-paper/55"}`}>
                <span
                  className={`flex h-7 w-7 flex-none items-center justify-center rounded-full border text-xs tabular-nums ${
                    i === activeStep ? "border-paper bg-paper text-pine" : "border-paper/35"
                  }`}
                >
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
