import { BadgePercent, Clock, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

const stats = [
  { icon: BadgePercent, value: "12+", label: "Product categories" },
  { icon: ShieldCheck, value: "100%", label: "Admin-verified sellers" },
  { icon: Truck, value: "1–2 hr", label: "Express delivery" },
  { icon: Clock, value: "24/7", label: "Customer support" },
];

export default function AboutHeader() {
  return (
    <section className="w-full bg-linear-to-br from-secondary via-background to-accent">
      <div className="mx-auto w-full max-w-360 px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <span className="text-primary">About Pachmisheli</span>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Fresh groceries from{" "}
              <span className="text-primary">local sellers</span>, delivered to
              your door
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Pachmisheli is a multi-vendor grocery marketplace connecting
              trusted local sellers with families across Bangladesh. From fresh
              vegetables and seasonal fruits to everyday essentials, everything
              you need is in one simple storefront.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link href="/shop">Shop now</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full bg-background/70"
              >
                <Link href="/become-seller">Become a seller</Link>
              </Button>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border bg-background/70 p-3.5 backdrop-blur-sm"
                >
                  <stat.icon className="size-4 text-primary" />
                  <dt className="mt-2 text-xl font-bold leading-none text-foreground">
                    {stat.value}
                  </dt>
                  <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="relative aspect-8/5 w-full overflow-hidden rounded-2xl shadow-lg">
              <Image
                src="/abut.webp"
                alt="Woven grocery basket filled with fresh vegetables, rice, lentils, milk and cooking oil"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/15 via-transparent to-transparent" />
            </div>

            <div className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-xl border border-border/60 bg-background/95 px-3.5 py-2.5 shadow-lg backdrop-blur sm:bottom-5 sm:left-5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Truck className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Fast delivery
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Fresh within 1–2 hours
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
