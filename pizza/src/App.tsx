import { CartProvider } from "./lib/cart";
import Header from "./components/Header";
import Hero from "./components/Hero";
import PromoBanner from "./components/PromoBanner";
import Menu from "./components/Menu";
import About from "./components/About";
import Branches from "./components/Branches";
import Footer from "./components/Footer";
import CartBar from "./components/Cart/CartBar";
import CartDrawer from "./components/Cart/CartDrawer";

export default function App() {
  return (
    <CartProvider>
      <a
        href="#menu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-yellow focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
      >
        Ir al menú
      </a>
      <Header />
      <main>
        <Hero />
        <PromoBanner />
        <Menu />
        <About />
        <Branches />
      </main>
      <Footer />
      <CartBar />
      <CartDrawer />
    </CartProvider>
  );
}
