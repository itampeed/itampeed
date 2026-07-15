import Header from "./components/Header";
import Hero from "./components/Hero";
import Services from "./components/Services";
import TechMarquee from "./components/TechMarquee";
import About from "./components/About";
import Experience from "./components/Experience";
import Portfolio from "./components/Portfolio";
import Footer from "./components/Footer";

// Re-fetch Supabase projects at most once a minute
export const revalidate = 60;

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Services />
        <TechMarquee />
        <About />
        <Experience />
        <Portfolio />
      </main>
      <Footer />
    </>
  );
}
