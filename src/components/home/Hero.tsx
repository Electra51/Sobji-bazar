import Carousel from "./Carousel";
import HeroCard from "./HeroCard";

export default function Hero() {
  return (
    <section className="mx-auto w-full max-w-360 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-9">
          <Carousel />
        </div>
        <div className="md:col-span-3">
          <HeroCard />
        </div>
      </div>
    </section>
  );
}
