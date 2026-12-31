import { CheckCircle2, Eye, Target } from "lucide-react";
import { getTranslations } from "next-intl/server";

const highlightKeys = ["h1", "h2", "h3"];

export default async function AboutWriteInfo() {
  const t = await getTranslations("about")
  return (
    <div>
      <span className="text-primary">{t('story')}</span>

      <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {t('storyTitle')}
      </h2>

      <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
        {t('storyP1')}
      </p>

      <ul className="mt-6 space-y-2">
        {highlightKeys.map((key) => (
          <li key={key} className="flex items-start gap-2 text-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="leading-relaxed text-foreground/80">{t(key)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-primary/10 bg-white/75 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-primary">
            <Target className="size-4" />
            <h3 className="text-sm font-semibold">{t('mission')}</h3>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {t('missionDesc')}
          </p>
        </div>

        <div className="rounded-xl border border-primary/10 bg-white/75 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-primary">
            <Eye className="size-4" />
            <h3 className="text-sm font-semibold">{t('vision')}</h3>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Become Bangladesh&apos;s most trusted grocery marketplace — one
            community at a time.
          </p>
        </div>
      </div>
    </div>
  );
}
