import AboutWriteInfo from './AboutWriteInfo'
import QuiltedImageList from './QuiltedImageList'

export default function AboutInfo() {
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
          <AboutWriteInfo />
        </div>
        <QuiltedImageList />
      </div>
    </section>
  )
}
