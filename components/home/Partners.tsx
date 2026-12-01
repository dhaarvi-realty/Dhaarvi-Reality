import Image from "next/image";
import { developers } from "@/content/developers";
import { Stagger } from "@/components/motion";
import { Eyebrow } from "./SectionHeading";

/** Section 4: slim partner band. Logos appear muted and come to full colour on hover. */
export function Partners() {
  return (
    <section aria-label="Developer partners" className="bg-linen pt-24 pb-16 md:pt-32 md:pb-20">
      <div className="container-site grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-3">
          <Eyebrow>Authorised sales partner for</Eyebrow>
        </div>
        {developers.length > 0 ? (
          <Stagger
            as="ul"
            itemAs="li"
            className="grid grid-cols-2 gap-px bg-olive/10 ring-1 ring-olive/10 sm:grid-cols-3 lg:col-span-9 lg:grid-cols-6"
          >
            {developers.map((d) => (
              <div key={d.slug} className="group grid h-24 place-items-center bg-linen px-4 text-center">
                {d.logo ? (
                  <div className="relative h-10 w-full">
                    <Image
                      src={d.logo.src}
                      alt={d.name}
                      fill
                      sizes="160px"
                      className="object-contain opacity-60 grayscale transition duration-700 ease-luxe group-hover:opacity-100 group-hover:grayscale-0"
                    />
                  </div>
                ) : (
                  <span className="text-[11px] leading-snug text-taupe">{d.name}</span>
                )}
              </div>
            ))}
          </Stagger>
        ) : (
          <p className="text-sm text-taupe lg:col-span-9">Partner developers will be listed here.</p>
        )}
      </div>
    </section>
  );
}
