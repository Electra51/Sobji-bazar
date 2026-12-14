const facilities = [
  { src: "/images/logo3.png", label: "Fast Delivery", className: "h-20 w-24" },
  { src: "/images/clock.png", label: "24/7 Services", className: "h-20 w-24" },
  {
    src: "/images/secuirity.png",
    label: "Secure Payment",
    className: "h-20 w-24",
  },
  {
    src: "/images/logo4.png",
    label: "Online Delivery",
    className: "h-20 w-24",
  },
];

export default function AboutSecond() {
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <h2 className="text-center text-2xl">Facilities We Provided</h2>
      <p className="text-center text-muted-foreground">
        Some extra facilities here that help you to choose Sobji Bazar
      </p>

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
        {facilities.map((facility) => (
          <div
            key={facility.label}
            className="flex items-center justify-center gap-3 rounded border p-5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={facility.src}
              alt={facility.label}
              className={`${facility.className} object-contain`}
            />
            <p>{facility.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
