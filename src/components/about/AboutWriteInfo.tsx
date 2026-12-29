import { CheckCircle2, Eye, Target } from "lucide-react";

const highlights = [
  "Admin-verified stores and fresh, clearly described product listings",
  "Transparent pricing with automatic weekly discount savings",
  "Flexible delivery slots built around your day",
];

export default function AboutWriteInfo() {
  return (
    <div>
      <span className="text-primary">Our story</span>

      <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Fresh groceries, brought closer to every home
      </h2>

      <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
        Pachmisheli started with a simple idea: the best groceries are the ones
        grown and sold close to home. We connect neighbourhood sellers across
        Bangladesh with families looking for fresher food, fair prices and a
        shopping experience that simply works.
      </p>

      <ul className="mt-6 space-y-2">
        {highlights.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="leading-relaxed text-foreground/80">{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-primary/10 bg-white/75 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-primary">
            <Target className="size-4" />
            <h3 className="text-sm font-semibold">Our mission</h3>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Make fresh, affordable groceries easier to buy online while helping
            local sellers grow.
          </p>
        </div>

        <div className="rounded-xl border border-primary/10 bg-white/75 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-primary">
            <Eye className="size-4" />
            <h3 className="text-sm font-semibold">Our vision</h3>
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
