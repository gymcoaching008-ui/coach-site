// A plain form post, so signing out works even before scripts load.
export function SignOutButton({ lang, label }: { lang: string; label: string }) {
  return (
    <form action="/auth/sign-out" method="post">
      <input type="hidden" name="lang" value={lang} />
      <button type="submit" className="link min-h-11 text-[0.95rem] text-mute hover:text-ink">
        {label}
      </button>
    </form>
  );
}
