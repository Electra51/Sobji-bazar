import { Mail, MapPin, Phone } from "lucide-react";

const contacts = [
  {
    icon: Mail,
    title: "Mail Us",
    value: "sobji@bazar.com",
  },
  {
    icon: Phone,
    title: "Call Us",
    value: "Call us within 10am to 10pm | +88056544544",
  },
  {
    icon: MapPin,
    title: "Our Location",
    value: "Cecilia Chapman Nulla LA, United States 96522",
  },
];

export default function ContactSecond() {
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {contacts.map((contact) => {
          const Icon = contact.icon;

          return (
            <div
              key={contact.title}
              className="flex flex-col items-center justify-center gap-1 rounded border p-5 text-center"
            >
              <Icon className="size-8 text-primary" />
              <h2 className="text-xl">{contact.title}</h2>
              <p className="text-primary">{contact.value}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
