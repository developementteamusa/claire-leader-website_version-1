import Image from "next/image";
import { ArrowRight } from "lucide-react";
export default function HeroSection() {
  return (
    <section id="home" className="hero">
      <div className="hero-media">
        <Image
          src="/images/hero/hero-desktop.webp"
          alt="Penja white pepper and chili pepper oil displayed on natural stone against a deep green botanical background"
          fill
          priority
          sizes="100vw"
          className="hero-image"
        />
      </div>
      <div className="hero-content">
        <div className="eyebrow hero-eyebrow">
          <span /> CLAIRE LEADER GLOBAL GROUP
        </div>
        <h1>
          From African
          <br className="desktop-break" /> Roots to
          <br className="desktop-break" /> <em>Your Table.</em>
        </h1>
        <p>
          Discover the rich flavors of authentic African spices, carefully
          selected to bring the taste of home to every meal.
        </p>
        <div className="hero-actions">
          <a className="button gold" href="#products">
            Explore Our Products <ArrowRight size={19} />
          </a>
          <a className="button outline-light" href="#quote">
            Request a Quote
          </a>
        </div>
        <div className="hero-signature">
          <span /> OUR HOME TASTE
        </div>
      </div>
    </section>
  );
}
