"use client";

import emailjs from "@emailjs/browser";
import { useRef } from "react";
import { toast } from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SERVICE_ID =
  process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "service_d9faccj";
const TEMPLATE_ID =
  process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "template_2oa1jeh";
const PUBLIC_KEY =
  process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "0HO9JkdAyZAmoCA3y";

export default function ContactThird() {
  const formRef = useRef<HTMLFormElement>(null);

  const handleContactSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    emailjs
      .sendForm(SERVICE_ID, TEMPLATE_ID, event.currentTarget, PUBLIC_KEY)
      .then(() => {
        toast.success("send successfully");
        formRef.current?.reset();
      })
      .catch((error) => {
        console.error(error);
        toast.error("Could not send your message. Please try again.");
      });
  };

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <Card
        className="justify-evenly gap-0 overflow-hidden bg-cover bg-center bg-no-repeat py-0 md:flex-row"
        style={{ backgroundImage: "url('/images/contact2.jpg')" }}
      >
        <div className="flex items-stretch">
          <Card className="m-[5%] max-w-[450px] border-2 border-primary bg-[#E5E4E2] px-2 py-3">
            <CardContent className="px-2">
              <h2 className="mb-4 text-center text-2xl">Contact Us</h2>

              <form
                ref={formRef}
                onSubmit={handleContactSubmit}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                <div className="space-y-1">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Enter name"
                    required
                    className="w-full bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter email"
                    required
                    className="w-full bg-white"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    type="text"
                    name="subject"
                    placeholder="Enter subject"
                    required
                    className="w-full bg-white"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    rows={4}
                    placeholder="Type your message here"
                    required
                    className="w-full bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" className="w-full">
                    Submit
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/6029674.jpg"
          alt="Contact illustration"
          className="hidden h-full max-h-[520px] w-auto object-cover md:block"
        />
      </Card>
    </section>
  );
}
