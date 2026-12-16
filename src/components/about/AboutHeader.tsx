export default function AboutHeader() {
  return (
    <section
      className="relative h-[600px] w-full bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/images/shop1.jpg')" }}
    >
      <div className="bg-[#f5deb3]/80 px-4 pt-4 pb-3">
        <h1 className="text-center text-3xl font-normal">About Us</h1>
        <p className="text-center text-xl">Welcome to Sobji Bazar!</p>
      </div>

      <div className="w-1/2 px-4 py-10 sm:w-1/2 md:w-2/5 md:p-16">
        <div className="bg-white/80 px-4 py-8 text-center">
          <p className="pt-2 text-xl text-[tomato]">Exciting Offers</p>
          <h2 className="text-3xl">
            So much Fresh Fruits and Vegetable Here!
          </h2>
          <p className="pt-1 pb-2">
            Catch it early, so exciting offers with Sobji Bazar
          </p>
        </div>
      </div>
    </section>
  )
}
