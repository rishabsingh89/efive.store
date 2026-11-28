import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getHeroCMS } from '../data/products';

const defaultSlides = [
  {
    id: 1,
    titleLine1: 'Curated Furniture &',
    titleLine2: 'Interior Projects',
    italicText: 'Starting From ₹3k (Only)',
    description:
      'At Efive Studio, every piece is chosen with intent. Thoughtful architectural design, meticulous craftsmanship, and refined interiors tailored for enduring living.',
    image: '/hero_bed_2.jpg',
    focalPosition: 'center 58%',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
  {
    id: 2,
    titleLine1: 'Precision Manufacturing &',
    titleLine2: 'Craftsmanship',
    italicText: 'Direct From Factory',
    description:
      'From ethically sourced solid hardwoods to precision engineering. Better furniture, zero middlemen, and lasting durability built into every joint.',
    image: '/realistic_manufacturing.jpg',
    focalPosition: 'center 30%',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
  {
    id: 3,
    titleLine1: 'White-Glove Safe Delivery —',
    titleLine2: '',
    italicText: 'Right To Your Doorstep',
    description:
      'We treat every curated piece with utmost care. Experience seamless, scheduled delivery handled by our trained logistics team across India.',
    image: '/delivery_realistic.jpg',
    focalPosition: 'center 35%',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
  {
    id: 4,
    titleLine1: 'Expertly Crafted &',
    titleLine2: 'Master Assembly',
    italicText: 'Perfect In Every Detail',
    description:
      'Sit back and relax. Our skilled professionals assemble and align your furniture with precision, leaving your space clean and ready to enjoy.',
    image: '/assembly_realistic.jpg',
    focalPosition: '36% 42%',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
  {
    id: 5,
    titleLine1: 'Elevated Contemporary Living —',
    titleLine2: '',
    italicText: 'The Ultimate Comfort',
    description:
      'Turn your house into a serene sanctuary. Quality sleep, peaceful spaces, and lasting memories start with the perfect foundation.',
    image: '/happy_living.jpg',
    focalPosition: '42% 40%',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
];

const Hero = React.memo(function Hero({ onExploreClick, onEnquiryClick }) {
  const [heroCMS, setHeroCMS] = useState(getHeroCMS());
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Cleanly merge CMS fields without duplicating titles or dropping default copy
  const slides = (heroCMS?.slides && heroCMS.slides.length > 0)
    ? heroCMS.slides.map((s, idx) => {
        const def = defaultSlides[idx % defaultSlides.length];
        // Clean CMS headline: only reuse default titleLine2 if CMS has NO custom title
        const hasCustomTitle = typeof s.title === 'string' && s.title.trim().length > 0;
        const rawTitle1 = hasCustomTitle ? s.title.trim() : def.titleLine1;
        const rawTitle2 = s.titleLine2 !== undefined ? s.titleLine2 : (hasCustomTitle ? '' : def.titleLine2);
        return {
          ...def,
          ...s,
          titleLine1: rawTitle2 ? rawTitle1 : rawTitle1.replace(/[,—\s]+$/, ''),
          titleLine2: rawTitle2 ? rawTitle2.replace(/[,—\s]+$/, '') : '',
          italicText: (s.subtitle && s.subtitle.trim()) || def.italicText,
          description: (s.description && s.description.trim()) || def.description,
          image: s.image || def.image,
          focalPosition: s.focalPosition || def.focalPosition,
        };
      })
    : defaultSlides;

  const totalSlides = slides.length;

  useEffect(() => {
    const handleHeroUpdate = (e) => {
      if (e?.detail) setHeroCMS(e.detail.heroCMS || e.detail);
      else setHeroCMS(getHeroCMS());
    };
    window.addEventListener('efive_hero_updated', handleHeroUpdate);
    window.addEventListener('efive_cms_updated', handleHeroUpdate);
    return () => {
      window.removeEventListener('efive_hero_updated', handleHeroUpdate);
      window.removeEventListener('efive_cms_updated', handleHeroUpdate);
    };
  }, []);

  // Autoplay: cycles slides every 6s, pauses on hover
  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 6000);
    return () => clearInterval(timer);
  }, [isHovered, totalSlides]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
      } else if (e.key === 'ArrowRight') {
        setCurrentSlide((prev) => (prev + 1) % totalSlides);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalSlides]);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const current = slides[currentSlide] || slides[0];

  return (
    <section
      id="hero"
      className="hero-fullscreen"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ── Media Showcase Wrapper: fullscreen on desktop, natural landscape stage on mobile/tablet ── */}
      <div className="hero-media-stage">
        <div className="hero-slides">
          {slides.map((slide, idx) => (
            <div
              key={slide.id || idx}
              className={`slide ${idx === currentSlide ? 'active' : ''}`}
              aria-hidden={idx !== currentSlide}
            >
              <img
                src={slide.image}
                alt={slide.titleLine1 || 'Efive Studio Showcase'}
                className="slide-img"
                style={{ objectPosition: slide.focalPosition || 'center center' }}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </div>
          ))}
        </div>

        {/* ── Dual Cinematic Scrim Overlay ── */}
        <div className="hero-overlay" />

        {/* ── Slider Controls (Arrows + Dots) ── */}
        <div className="slide-controls">
          <button
            type="button"
            className="slide-prev"
            onClick={prevSlide}
            aria-label="Previous slide"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="slide-dots">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`slide-dot ${idx === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="slide-next"
            onClick={nextSlide}
            aria-label="Next slide"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* ── Editorial Content Block ── */}
      <div className="hero-content hero-content--editorial">
        <h1 className="hero-title">
          {current.titleLine1}
          {current.titleLine2 ? (
            <>
              <br />
              {current.titleLine2}
            </>
          ) : null}{' '}
          — <em>{current.italicText}</em>
        </h1>

        <p className="hero-sub">{current.description}</p>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-hero-dark"
            onClick={onEnquiryClick}
          >
            {current.primaryCta || 'Submit Your Enquiry'}
          </button>
          <button
            type="button"
            className="btn btn-outline-light"
            onClick={onExploreClick}
          >
            {current.secondaryCta || 'Explore Our Work'}
          </button>
        </div>
      </div>

      {/* ── Animated Scroll Down Line Indicator (Desktop) ── */}
      <div
        className="hero-scroll-hint"
        onClick={onExploreClick}
        role="button"
        tabIndex={0}
        aria-label="Scroll to explore"
      >
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  );
});

export default Hero;
