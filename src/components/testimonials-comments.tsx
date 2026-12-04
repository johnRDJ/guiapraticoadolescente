import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { BadgeCheck, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const testimonials = [
  {
    name: "Mariana A.",
    initials: "MA",
    comment: "O bônus do checklist da primeira sessão vale muito! Me ajudou a organizar a avaliação de um jeito bem mais profissional e claro. Desde o primeiro encontro, os adolescentes e as famílias já notam a diferença. É super prático e realmente torna tudo mais fácil. 💗",
  },
  {
    name: "Juliana S.",
    initials: "JS",
    comment: "Sempre me dava receio atender adolescente porque tinha medo de perder o controle da sessão quando ele respondia “não sei”. O bônus com as 20 estratégias mudou completamente meu jeito de trabalhar na consulta. É um conteúdo super prático, claro e que realmente consigo aplicar. Me ajudou muito! 💗",
  },
  {
    name: "Beatriz F.",
    initials: "BF",
    comment: "As perguntas estratégicas do mapa de investigação me ajudaram demais a destravar conversas difíceis em uma sessão com um adolescente bem reservado. Recomendo para qualquer colega que queira se sentir mais preparada.",
  },
  {
    name: "Rafael V.",
    initials: "RV",
    comment: "Estava acostumado com o atendimento de adultos e, quando comecei a atender adolescentes, sentia falta de uma ferramenta direta, sem enrolação e focada na prática. O guia me entregou exatamente o que prometia: segurança e uma direção clara. Tudo é explicado de forma simples e prática, com um enfoque que realmente se aplica no dia a dia. Recomendo totalmente para quem busca um acompanhamento objetivo e sem rodeios! 💗",
  },
];

export function TestimonialsComments(): ReactElement {
  const [viewportRef, api] = useEmblaCarousel({ loop: true, align: "start" });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (api !== undefined) {
      const updateSelected = (): void => {
        setSelected(api.selectedScrollSnap());
      };
      updateSelected();
      api.on("select", updateSelected).on("reInit", updateSelected);
      return () => {
        api.off("select", updateSelected).off("reInit", updateSelected);
      };
    }
    return () => {
      // No carousel API yet, so there is nothing to unsubscribe from.
    };
  }, [api]);

  const scroll = (direction: "previous" | "next"): void => {
    const immediate = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (direction === "previous") {
      api?.scrollPrev(immediate);
    } else {
      api?.scrollNext(immediate);
    }
  };

  return (
    <div className="testimonial-comments" role="region" aria-label="Depoimentos de profissionais" aria-roledescription="carrossel"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
          return;
        }
        event.preventDefault();
        scroll(event.key === "ArrowLeft" ? "previous" : "next");
      }}>
      <div className="testimonial-comments__row">
        <Button variant="outline" size="icon" className="testimonial-comments__arrow testimonial-comments__arrow--prev" aria-label="Depoimento anterior" title="Depoimento anterior" onClick={() => { scroll("previous"); }}><ChevronLeft size={20} /></Button>
        <div className="testimonial-comments__viewport" ref={viewportRef}>
          <div className="testimonial-comments__track">
      {testimonials.map(({ name, initials, comment }, index) => (
        <div className="testimonial-comments__slide" key={name} role="group" aria-roledescription="slide" aria-label={`${index + 1} de ${testimonials.length}`} aria-hidden={selected !== index}>
        <article className="testimonial-comment" aria-label={`Depoimento de ${name}`}>
          <div className="testimonial-comment__header">
            <span className="testimonial-comment__stars" aria-label="5 de 5 estrelas">
              {Array.from({ length: 5 }, (_, starIndex) => <Star key={starIndex} size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />)}
            </span>
            <span className="testimonial-comment__verified"><BadgeCheck size={14} aria-hidden="true" /> Compra Verificada</span>
          </div>
          <blockquote className="testimonial-comment__quote">
            <span className="testimonial-comment__quote-mark" aria-hidden="true">“</span>
            <p>“{comment}”</p>
          </blockquote>
          <footer className="testimonial-comment__author">
            <span className="testimonial-comment__avatar" aria-hidden="true">{initials}</span>
            <span>{name}</span>
          </footer>
        </article>
        </div>
      ))}
          </div>
        </div>
        <Button variant="outline" size="icon" className="testimonial-comments__arrow testimonial-comments__arrow--next" aria-label="Próximo depoimento" title="Próximo depoimento" onClick={() => { scroll("next"); }}><ChevronRight size={20} /></Button>
        <div className="testimonial-comments__dots">
        {testimonials.map(({ name }, index) => (
          <Button key={name} variant="ghost" size="icon" className="testimonial-comments__dot" aria-label={`Ver depoimento de ${name}`} title={`Ver depoimento de ${name}`} aria-current={selected === index ? "true" : "false"}
            onClick={() => api?.scrollTo(index, window.matchMedia("(prefers-reduced-motion: reduce)").matches)}><span aria-hidden="true" /></Button>
        ))}
        </div>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">Depoimento {selected + 1} de {testimonials.length}</span>
    </div>
  );
}
