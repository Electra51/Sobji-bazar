import { FaFacebookF } from 'react-icons/fa'
import { Share2, ThumbsUp } from 'lucide-react'

import { Button } from '@/components/ui/button'

export default function AboutWriteInfo() {
  return (
    <div className="px-2">
      <h2 className="mt-4 text-3xl text-primary">About Sobji Bazar</h2>
      <br />
      <p className="leading-7">
        We believe the ecosystem we power can transform the lives of a billion
        Indians significantly over the coming decade. They will have access to
        everyday essentials like groceries at the best value, be able to
        discover products that improve their health and wellbeing, and spend
        more meaningful time with their families with the assurance that their
        essential needs are being looked after by us. On the other side of this
        virtuous cycle are the millions of local businesses catering to a
        nation&apos;s needs, helping create more opportunities for employment,
        growth, and above all, a better life. Built on a proprietary technology
        stack, the Grocers platform serves as a convergence of consumers looking
        for everyday essentials, partner stores who serve their needs
        efficiently, and manufacturers looking for a channel to reach a nation
        of consumers. While our technology caters to the burgeoning population
        of urban India, it is ready and poised to serve the next 100+ million
        Indians who are yet to start shopping online.
      </p>

      <div className="mt-3">
        <p>Share and follow us on</p>
        <div className="mt-2 flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Facebook">
            <FaFacebookF />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Share">
            <Share2 />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Like">
            <ThumbsUp />
          </Button>
        </div>
      </div>
    </div>
  )
}
