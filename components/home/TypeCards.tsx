import Link from "next/link";
import type { ImageRef } from "@/lib/types";
import { homeTypes } from "@/content/home";
import { countByType } from "@/content/properties";
import { areas } from "@/content/areas";
import { plural } from "@/lib/format";
import { FadeUp, Unmask } from "@/components/motion";
import { ArrowIcon } from "@/components/ui/Button";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";

function TypeCard({
  href,
  title,
  count,
  image,
  aspect,
  sizes,
}: {
  href: string;
  title: string;
  count: number;
  image: ImageRef;
  aspect: string;
  sizes: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 focus-visible:ring-offset-sand"
    >
      <Unmask className={`relative rounded-sm ${aspect}`}>
        <Photo image={image} sizes={sizes} zoom />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-olive/70 px-6 py-5 md:px-8 md:py-6">
          <div>
            <p className="font-display text-4xl leading-none text-linen md:text-5xl">{title}</p>
            <p className="mt-2 text-[11px] font-medium tracking-tagline text-champagne uppercase">
              {count > 0 ? plural(count, "project") : "Enquire"}
            </p>
          </div>
          <span className="relative mb-1 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-champagne uppercase after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-champagne after:transition-transform after:duration-700 after:ease-luxe group-hover:after:scale-x-100">
            Browse
            <ArrowIcon />
          </span>
        </div>
      </Unmask>
    </Link>
  );
}

/** Section 6: asymmetric pair, tall Apartments left, smaller Villas lower right. */
export function TypeCards() {
  return (
    <section aria-label="Two ways to call it home" className="bg-sand py-24 md:py-36">
      <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <SectionHeading number="02" tone="sand" eyebrow="Apartments · Villas" title={["Two ways", "to call it home."]} />
          <FadeUp>
            <p className="mt-8 max-w-[40ch] text-base leading-relaxed text-espresso md:text-[17px]">
              {`${countByType("Apartment")} apartment projects and ${countByType("Villa")} with villas, across ${areas.length} Hyderabad areas.`}
            </p>
          </FadeUp>
        </div>
        <div className="lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <TypeCard
            href="/properties?type=apartment"
            title="Apartments"
            count={countByType("Apartment")}
            image={homeTypes.apartments}
            aspect="aspect-[4/5]"
            sizes="(min-width: 1024px) 58vw, 100vw"
          />
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:mt-6">
          <TypeCard
            href="/properties?type=villa"
            title="Villas"
            count={countByType("Villa")}
            image={homeTypes.villas}
            aspect="aspect-[3/4]"
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
        </div>
      </div>
    </section>
  );
}
