import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import useEmblaCarousel from "embla-carousel-react";
import beatrizData from "@/assets/depoimento-instagram-beatriz.webp";
const beatriz = beatrizData;
import marianaData from "@/assets/depoimento-instagram-mariana.webp";
const mariana = marianaData;
import julianaData from "@/assets/depoimento-instagram-juliana.webp";
const juliana = julianaData;
import rafaelaData from "@/assets/depoimento-instagram-rafaela.webp";
const rafaela = rafaelaData;

/** Tempo entre um depoimento e o próximo (ms). */
export const AUTOPLAY_DELAY_MS = 3000;
/** Pausa depois que a pessoa interage (ms). */
export const RESUME_AFTER_INTERACTION_MS = 4000;

const slides = [
  { src: mariana, width: 941, height: 1672, name: "Mariana" },
  { src: juliana, width: 942, height: 1670, name: "Juliana" },
  { src: beatriz, width: 941, height: 1672, name: "Beatriz" },
  { src: rafaela, width: 941, height: 1670, name: "Rafaela" },
];

export function TestimonialScreenshotsCarousel(): ReactElement {
  const [viewportRef, api] = useEmblaCarousel({ loop: true, align: "center" });
  const rootRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [interactionPause, setInteractionPause] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = (): void => {
      setReducedMotion(mq.matches);
    };
    update();
    mq.addEventListener("change", update);
    const onVis = (): void => {
      setTabVisible(document.visibilityState === "visible");
    };
    onVis();
    document.addEventListener("visibilitychange", onVis);
    const io = new IntersectionObserver(([entry]) => {
      setOnScreen(entry?.isIntersecting === true);
    });
    if (rootRef.current !== null) {
      io.observe(rootRef.current);
    }
    return () => {
      mq.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
    };
  }, []);

  // Each interaction restarts a 4s pause window.
  const pauseForInteraction = useCallback((): void => {
    setInteractionPause((n) => n + 1);
  }, []);
  const [interacting, setInteracting] = useState(false);
  useEffect(() => {
    let id: ReturnType<typeof setTimeout> | undefined;
    if (interactionPause !== 0) {
      setInteracting(true);
      id = setTimeout(() => {
        setInteracting(false);
      }, RESUME_AFTER_INTERACTION_MS);
    }
    return () => {
      clearTimeout(id);
    };
  }, [interactionPause]);

  useEffect(() => {
    if (api !== undefined) {
      const onSelect = (): void => {
        setSelected(api.selectedScrollSnap());
      };
      onSelect();
      api.on("select", onSelect).on("reInit", onSelect).on("pointerDown", pauseForInteraction);
      return () => {
        api.off("select", onSelect).off("reInit", onSelect).off("pointerDown", pauseForInteraction);
      };
    }
    return () => {
      // No carousel API yet, so there is nothing to unsubscribe from.
    };
  }, [api, pauseForInteraction]);

  const playing = !reducedMotion && onScreen && tabVisible && !interacting;
  useEffect(() => {
    if (api === undefined || !playing) {
      return () => {
        // Not playing, so there is no interval to clear.
      };
    }
    const id = setInterval(() => {
      api.scrollNext();
    }, AUTOPLAY_DELAY_MS);
    return () => {
      clearInterval(id);
    };
  }, [api, playing]);

  const go = (dir: "prev" | "next" | number): void => {
    pauseForInteraction();
    if (api === undefined) {
      return;
    }
    if (dir === "prev") {
      api.scrollPrev(reducedMotion);
    } else if (dir === "next") {
      api.scrollNext(reducedMotion);
    } else {
      api.scrollTo(dir, reducedMotion);
    }
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carrossel"
      aria-label="Depoimentos de profissionais"
      className="mx-auto w-full max-w-3xl"
      onFocusCapture={pauseForInteraction}
      onClickCapture={pauseForInteraction}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") {
          return;
        }
        e.preventDefault();
        go(e.key === "ArrowLeft" ? "prev" : "next");
      }}
    >
      <div ref={viewportRef} className="cursor-grab overflow-hidden active:cursor-grabbing" tabIndex={0} aria-label="Arraste ou use as setas do teclado">
        <div className="flex touch-pan-y items-center">
          {slides.map((s, i) => {
            const active = i === selected;
            return (
              <div
                key={s.name}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} de ${slides.length}`}
                className="min-w-0 shrink-0 grow-0 basis-[70%] px-2 sm:basis-[42%]"
              >
                <img
                  src={s.src}
                  width={s.width}
                  height={s.height}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  alt={`Print de conversa no Instagram com o depoimento de ${s.name}`}
                  className={`mx-auto block h-auto w-full max-w-[325px] rounded-2xl shadow-lg select-none ${reducedMotion ? "" : "transition-[transform,opacity] duration-300"}`}
                  style={{ aspectRatio: `${s.width} / ${s.height}`, transform: `scale(${active ? 1 : 0.9})`, opacity: active ? 1 : 0.45 }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Depoimento {selected + 1} de {slides.length}, de {slides[selected]?.name}
      </p>
    </div>
  );
}
