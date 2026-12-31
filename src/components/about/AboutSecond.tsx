import {
  BadgePercent,
  Headphones,
  LayoutDashboard,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

const features = [
  { icon: Truck, key: "f1" },
  { icon: ShieldCheck, key: "f2" },
  { icon: Store, key: "f3" },
  { icon: BadgePercent, key: "f4" },
  { icon: LayoutDashboard, key: "f5" },
  { icon: Headphones, key: "f6" },
];

export default async function AboutSecond() {
  const t = await getTranslations("about")
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-primary">{t('whyEyebrow')}</span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t('whyTitle')}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t('whyDesc')}
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.key}
            className="rounded-xl border bg-card p-5 transition-shadow hover:shadow-md sm:p-6"
          >
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <feature.icon className="size-5" />
            </div>
            <h3 className="mt-4 font-semibold text-foreground">
              {t(feature.key)}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {t(`${feature.key}d`)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
