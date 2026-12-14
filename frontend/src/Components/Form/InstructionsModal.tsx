import { useState, useCallback, useEffect } from "react";
import {
  Modal,
  Image,
  Progress,
  ActionIcon,
  CopyButton,
  Tooltip,
} from "@mantine/core";
import { Carousel } from "@mantine/carousel";
import { FiCopy, FiCheck } from "react-icons/fi";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import step1 from "../../Assets/Images/Instructions/step_1.webp";
import step2 from "../../Assets/Images/Instructions/step_2.webp";
import { bookmarkletHref, CONSOLE_COMMAND } from "../../utils/bookmarklet";

export default function InstructionsMoal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [embla, setEmbla] = useState<UseEmblaCarouselType[1] | null>(null);
  const imageHeight = 280;

  const handleScroll = useCallback(() => {
    if (!embla) return;
    const progress = Math.max(0, Math.min(1, embla.scrollProgress()));
    setScrollProgress(progress * 100);
  }, [embla, setScrollProgress]);

  useEffect(() => {
    if (embla) {
      embla.on("scroll", handleScroll);
      return () => {
        embla.off("scroll", handleScroll);
      };
    }
  }, [embla, handleScroll]);

  return (
    <Modal
      opened={open}
      onClose={onClose}
      title="Οδηγίες εύρεσης ID"
      size="lg"
      centered
    >
      <div className="flex flex-col items-center w-full">
        <Carousel
          getEmblaApi={setEmbla}
          emblaOptions={{
            watchDrag: (_api, event) =>
              !(event.target instanceof Element && event.target.closest("[data-bookmarklet]")),
          }}
          classNames={{
            controls: "opacity-0 transition-opacity duration-150 ease-in-out",
            root: "w-full hover:[&_.mantine-Carousel-controls]:opacity-100",
            viewport: "w-full",
          }}
        >
          <Carousel.Slide>
            <div className="flex flex-col items-center justify-start gap-4 text-center px-4 h-110">
              <div className="flex items-center justify-center w-full h-70 shrink-0">
                <Image
                  src={step1}
                  alt="Βήμα 1"
                  fit="contain"
                  h={imageHeight}
                  className="max-w-full"
                />
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <p className="text-sm leading-relaxed">
                  Επισκεφθείτε την ιστοσελίδα του{" "}
                  <a
                    href="https://www.e-food.gr"
                    target="_blank"
                    rel="noreferrer"
                    className="text-red-500 hover:text-red-600 font-medium"
                  >
                    E-food
                  </a>{" "}
                  και συνδεθείτε με τον λογαριασμό σας.
                </p>
              </div>
            </div>
          </Carousel.Slide>

          {/* Slide 2 */}
          <Carousel.Slide>
            <div className="flex flex-col items-center justify-start gap-4 text-center px-4 h-110">
              <div className="flex items-center justify-center w-full h-70shrink-0">
                <Image
                  src={step2}
                  alt="Βήμα 2"
                  fit="contain"
                  h={imageHeight}
                  className="max-w-full"
                />
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <p className="text-sm leading-relaxed">
                  Συνδεθείτε με οποιαδήποτε διαθέσιμη υπηρεσία (Facebook, Apple,
                  Google). Αν έχετε λογαριασμό με e-mail και κωδικό, κλείστε
                  αυτό το παράθυρο και επιλέξτε ως τρόπο σύνδεσης το "E-mail".
                </p>
              </div>
            </div>
          </Carousel.Slide>

          <Carousel.Slide>
            <div className="flex h-110 overflow-y-auto px-12">
              <div className="m-auto flex flex-col items-center gap-4 text-center py-2">
                <p className="text-sm leading-relaxed">
                  Σύρετε αυτό το κουμπί στη γραμμή σελιδοδεικτών του περιηγητή
                  σας:
                </p>
                {/* React refuses javascript: links, so the address is set on the element itself. */}
                <a
                  ref={(link) => {
                    if (!link) return;
                    link.setAttribute(
                      "href",
                      bookmarkletHref(window.location.origin),
                    );
                    // Embla cancels dragstart on its viewport; keep native link dragging intact.
                    const preserveBookmarkDrag = (event: DragEvent) => event.stopPropagation();
                    link.addEventListener("dragstart", preserveBookmarkDrag);
                    return () => link.removeEventListener("dragstart", preserveBookmarkDrag);
                  }}
                  onClick={(event) => event.preventDefault()}
                  draggable
                  data-bookmarklet
                  className="cursor-grab rounded-md bg-red-500 px-4 py-2 font-semibold text-white no-underline"
                >
                  Efood Analytics
                </a>
                <p className="text-sm leading-relaxed">
                  Μετά ανοίξτε το e-food.gr, συνδεδεμένοι, και πατήστε το από
                  τους σελιδοδείκτες. Η σύνδεση εδώ γίνεται μόνη της. Αν δεν
                  βλέπετε τη γραμμή σελιδοδεικτών, πατήστε Ctrl+Shift+B
                  (Cmd+Shift+B σε Mac).
                </p>
                <details className="w-full text-sm">
                  <summary className="cursor-pointer">
                    Εναλλακτικά, με το Console
                  </summary>
                  <div className="mt-3 flex flex-col gap-3">
                    <p className="leading-relaxed">
                      Στο e-food.gr, ανοίξτε τα Dev Tools (F12) και γράψτε την
                      εξής εντολή στο Console:
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <code className="bg-gray-800 text-emerald-400 px-3 py-2 rounded-md font-mono text-xs select-all break-all text-left">
                        {CONSOLE_COMMAND}
                      </code>
                      <CopyButton value={CONSOLE_COMMAND} timeout={2000}>
                        {({ copied, copy }) => (
                          <Tooltip
                            label={copied ? "Αντιγράφηκε!" : "Αντιγραφή"}
                            withArrow
                            position="right"
                          >
                            <ActionIcon
                              color={copied ? "teal" : "gray"}
                              variant={copied ? "filled" : "light"}
                              onClick={copy}
                              aria-label="Αντιγραφή εντολής"
                              size="lg"
                            >
                              {copied ? (
                                <FiCheck size={18} />
                              ) : (
                                <FiCopy size={18} />
                              )}
                            </ActionIcon>
                          </Tooltip>
                        )}
                      </CopyButton>
                    </div>
                    <p className="leading-relaxed">
                      Αντιγράψτε το αποτέλεσμα και επικολλήστε το στο πεδίο ID.
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </Carousel.Slide>
        </Carousel>

        <Progress
          value={scrollProgress}
          styles={{
            section: { transitionDuration: "0ms" },
          }}
          size="sm"
          mt="lg"
          w="60%"
          maw={320}
        />
      </div>
    </Modal>
  );
}
