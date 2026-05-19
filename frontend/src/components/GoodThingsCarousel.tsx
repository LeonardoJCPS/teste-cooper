"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import "@/styles/carousel.css";

export type Post = {
  id: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  category: string;
};

type GoodThingsCarouselProps = {
  posts: Post[];
};

export function GoodThingsCarousel({ posts }: GoodThingsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const { scrollLeft, scrollWidth, clientWidth } = track;
    setCanScrollPrev(scrollLeft > 4);
    setCanScrollNext(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateButtons();
    track.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);

    return () => {
      track.removeEventListener("scroll", updateButtons);
      window.removeEventListener("resize", updateButtons);
    };
  }, [posts, updateButtons]);

  function scrollBy(direction: "prev" | "next") {
    const track = trackRef.current;
    if (!track) return;

    const card = track.querySelector<HTMLElement>(".carousel__card");
    const scrollAmount = card ? card.offsetWidth + 16 : track.clientWidth * 0.85;

    track.scrollBy({
      left: direction === "next" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  }

  const hasPosts = posts.length > 0;

  return (
    <section
      id="good-things"
      className="section good-things"
      aria-labelledby="good-things-title"
    >
      <div className="container">
        <header className="good-things__header">
          <div>
            <h2 id="good-things-title" className="section__title">
              Good Things
            </h2>
            <p className="section__subtitle">
              Inspiração e boas práticas para manter o equilíbrio no dia a dia.
            </p>
          </div>
          <div className="good-things__controls">
            <button
              type="button"
              className="carousel-btn"
              onClick={() => scrollBy("prev")}
              disabled={!canScrollPrev || !hasPosts}
              aria-label="Posts anteriores"
            >
              ←
            </button>
            <button
              type="button"
              className="carousel-btn"
              onClick={() => scrollBy("next")}
              disabled={!canScrollNext || !hasPosts}
              aria-label="Próximos posts"
            >
              →
            </button>
          </div>
        </header>

        <div className="carousel" role="region" aria-label="Carrossel de posts Good Things">
          {!hasPosts ? (
            <p className="carousel__empty" role="status">
              Nenhum conteúdo disponível no momento.
            </p>
          ) : (
            <div ref={trackRef} className="carousel__track" tabIndex={0}>
              {posts.map((post) => (
                <article key={post.id} className="carousel__card">
                  <div className="carousel__card-image">
                    <Image
                      src={post.imageUrl}
                      alt={post.title}
                      fill
                      sizes="(max-width: 48rem) 85vw, (max-width: 64rem) 50vw, 33vw"
                      className="carousel__card-image-img"
                    />
                  </div>
                  <div className="carousel__card-body">
                    <p className="carousel__card-category">{post.category}</p>
                    <h3 className="carousel__card-title">{post.title}</h3>
                    <p className="carousel__card-excerpt">{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
