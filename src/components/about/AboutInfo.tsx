import AboutWriteInfo from './AboutWriteInfo'
import QuiltedImageList from './QuiltedImageList'

export default function AboutInfo() {
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border bg-linear-to-br from-[#f7faf1] via-white to-[#edf5e2] p-5 sm:p-8 lg:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          <AboutWriteInfo />
          <QuiltedImageList />
        </div>
      </div>
    </section>
  )
}
