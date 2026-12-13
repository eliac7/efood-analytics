import { AiFillGithub } from "react-icons/ai";

function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="mx-auto flex w-full flex-wrap items-center justify-between gap-3 px-3 py-6 text-sm text-(--menu-ink-2) sm:px-4 lg:px-8">
      <a
        href="https://www.iliasdev.com"
        target="_blank"
        rel="noreferrer"
        className="text-inherit hover:text-(--menu-ink) hover:underline"
      >
        Ilias Thalassochoritis © {currentYear}
      </a>
      <a
        href="https://github.com/eliac7/efood-analytics"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-inherit hover:text-(--menu-ink) hover:underline"
      >
        <AiFillGithub size={18} aria-hidden />
        Κώδικας στο GitHub
      </a>
    </footer>
  );
}

export default Footer;
