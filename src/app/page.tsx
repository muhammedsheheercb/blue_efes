import { ScrollProgress } from "@/components/motion/scroll-progress";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { Unfold } from "@/components/motion/unfold";
import { Book } from "@/components/sections/book";
import { Coals } from "@/components/sections/coals";
import { Footer } from "@/components/sections/footer";
import { Hero } from "@/components/sections/hero";
import { MenuWall } from "@/components/sections/menu-wall";
import { OfferBand } from "@/components/sections/offer-band";
import { Statement } from "@/components/sections/statement";
import { TableSection } from "@/components/sections/table";
import { Ways } from "@/components/sections/ways";
import { ActionBar } from "@/components/site/action-bar";
import { Nav } from "@/components/site/nav";
import { OfferSticker } from "@/components/site/offer-sticker";
import { site } from "@/data/site";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav data={site} />
      <main id="main">
        <Hero data={site} />
        <OfferBand />
        <MenuWall data={site} />
        <Statement />
        <Unfold>
          <Coals rail={site.rail} />
        </Unfold>
        <Unfold>
          <TableSection data={site} />
        </Unfold>
        <Ways data={site} />
        <Book data={site} />
      </main>
      <Unfold>
        <Footer data={site} />
      </Unfold>
      <ActionBar data={site} />
      <OfferSticker />
      <div className="lg:hidden">
        <ScrollProgress className="bg-gold" />
      </div>
    </>
  );
}
