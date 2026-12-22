import { Advantages } from "@/components/landing/advantages";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { Intro } from "@/components/landing/intro";
import { Packs } from "@/components/landing/packs";
import { Showcase } from "@/components/landing/showcase";
import { Steps } from "@/components/landing/steps";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Intro />
      <Features />
      <Steps />
      <Showcase />
      <Packs />
      <Advantages />
      <Faq />
      <FinalCta />
    </>
  );
}
