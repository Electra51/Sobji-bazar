import { Card } from "@/components/ui/card";
import AboutWriteInfo from "./AboutWriteInfo";
import QuiltedImageList from "./QuiltedImageList";

export default function AboutInfo() {
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <Card className="gap-0 overflow-hidden py-0 md:flex-row">
        <div className="flex flex-col md:w-1/2">
          <div className="p-6">
            <AboutWriteInfo />
          </div>
        </div>
        <div className="w-full md:w-1/2">
          <QuiltedImageList />
        </div>
      </Card>
    </section>
  );
}
