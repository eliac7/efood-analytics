import Footer from "../Footer/Footer";
import Header from "../Header/Header";

function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto flex w-full flex-1 flex-col px-3 pt-4 sm:px-4 lg:px-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default DefaultLayout;
