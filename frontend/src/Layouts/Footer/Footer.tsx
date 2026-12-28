import { AiFillGithub } from "react-icons/ai";

function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="w-full px-4 py-8 text-(--menu-ink-2)">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
        <p className="m-0 max-w-lg text-balance text-sm leading-relaxed">
          Ανεξάρτητη εφαρμογή, χωρίς συνεργασία με το e-food.gr.
          Η συνεδρία και τα στατιστικά σου αποθηκεύονται τοπικά στον browser.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm">
        <a
          href="https://www.iliasdev.com"
          target="_blank"
          rel="noreferrer"
          className="text-inherit hover:text-(--menu-ink) hover:underline"
        >
          © {currentYear} Ilias Thalassochoritis
        </a>
        <span aria-hidden="true">·</span>
        <a
          href="https://github.com/eliac7/efood-analytics"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-inherit hover:text-(--menu-ink) hover:underline"
        >
          <AiFillGithub size={18} aria-hidden />
          Κώδικας στο GitHub
        </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
