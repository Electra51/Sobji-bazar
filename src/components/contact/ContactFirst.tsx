export default function ContactFirst() {
  return (
    <section
      className="h-[500px] w-full bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/images/contact.jpg')" }}
    >
      <div className="w-full px-4 py-10 md:p-24">
        <div className="bg-white/80 px-4 py-8 text-center">
          <p className="pt-2 text-xl text-[tomato]">Get in Touch!</p>
          <h1 className="text-3xl">Contact Us</h1>
          <p className="pt-1 pb-2">Send directly by message in below form</p>
        </div>
      </div>
    </section>
  )
}
