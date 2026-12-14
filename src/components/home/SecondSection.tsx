import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SecondSection() {
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <Card className="gap-0 bg-primary py-0 text-primary-foreground">
        <CardContent className="flex flex-col items-start justify-between gap-4 px-6 py-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-2xl font-medium">100% Natural Product Here</h2>
            <p className="text-sm text-primary-foreground/90">
              See our latest discounted products from here and get a special
              discount product
            </p>
          </div>
          <Button variant="secondary" size="sm">
            See More
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
