import Footer from "../Footer/Footer";
import Header from "../Header/Header";

function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full flex-1 px-3 pt-4 sm:px-4 lg:px-8">
        {children}
      </main>
      <Footer />
    </>
  );
}

export default DefaultLayout;
