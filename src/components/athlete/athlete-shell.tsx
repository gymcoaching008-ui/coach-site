import { AppNav } from "./app-nav";
import { SignOutButton } from "@/components/sign-out-button";

// Frame for a paying athlete's pages: greeting, sign-out and the four tabs.
export function AthleteShell({
  lang,
  hello,
  signOut,
  labels,
  children,
}: {
  lang: string;
  hello: string;
  signOut: string;
  labels: { program: string; checkin: string; progress: string; account: string };
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-mute">{hello}</p>
        <SignOutButton lang={lang} label={signOut} />
      </div>
      <div className="mt-6">
        <AppNav lang={lang} labels={labels} />
      </div>
      <div className="mt-10">{children}</div>
    </>
  );
}
