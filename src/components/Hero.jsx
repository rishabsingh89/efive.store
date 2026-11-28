import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getHeroCMS } from '../data/products';

const defaultSlides = [
  {
    id: 1,
    titleLine1: 'Bespoke Architecture, Construction &',
    titleLine2: 'Interior Projects',
    italicText: 'Designed with Purpose, Built to Last',
    description:
      'At Efive Studio, every project is chosen with intent. We blend thoughtful architectural design, meticulous construction, and refined interiors to create spaces that are distinctive, functional, and enduring.',
    image: '/hero_bed_2.jpg',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
  {
    id: 2,
    titleLine1: 'Precision Manufacturing & Craftsmanship —',
    titleLine2: 'Direct From Factory',
    italicText: 'Precision Built, Designed to Endure',
    description:
      'From ethically sourced solid hardwoods to precision CNC engineering. Better furniture, zero middlemen, and a sustainable tomorrow built into every joint.',
    image: '/realistic_manufacturing.jpg',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
  {
    id: 3,
    titleLine1: 'White-Glove Safe Delivery —',
    titleLine2: 'Right To Your Doorstep',
    italicText: 'Utmost Care, Direct to Your Room of Choice',
    description:
      'We treat every curated piece with reverence. Experience seamless, scheduled delivery handled by our trained logistics specialists across India.',
    image: '/delivery_realistic.jpg',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
  {
    id: 4,
    titleLine1: 'Master Assembly & Turnkey Setup —',
    titleLine2: 'Perfect In Every Detail',
    italicText: 'Sit Back & Relax, We Handle Everything',
    description:
      'Our certified craftsmen assemble and align your furniture with surgical precision, leaving your space pristine, clean, and immediately ready to experience.',
    image: '/assembly_realistic.jpg',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
  {
    id: 5,
    titleLine1: 'Elevated Contemporary Living —',
    titleLine2: 'The Ultimate Comfort',
    italicText: 'Spaces Curated For A Lifetime of Memories',
    description:
      'Transform four walls into a serene sanctuary. Uncompromising comfort, architectural beauty, and lasting memories start with the perfect foundation.',
    image: '/happy_living.jpg',
    primaryCta: 'Submit Your Enquiry',
    secondaryCta: 'Explore Our Work',
  },
];

const Hero = React.memo(function Hero({ onExploreClick, onEnquiryClick }) {
  const [heroCMS, setHeroCMS] = useState(getHeroCMS());
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Sync CMS slides if user customized them in Admin
  const slides = (heroCMS?.slides && heroCMS.slides.length > 0)
    ? heroCMS.slides.map((s, idx) => ({
        ...defaultSlides[idx % defaultSlides.length],
        ...s,
        titleLine1: s.title || defaultSlides[idx % defaultSlides.length].titleLine1,
        italicText: s.subtitle || defaultSlides[idx % defaultSlides.length].italicText,
        description: s.description || defaultSlides[idx % defaultSlides.length].description,
        image: s.image || defaultSlides[idx % defaultSlides.length].image,
      }))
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

  // Keyboard navigation (left/right arrow keys)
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
      {/* ── Background Slides with Ken Burns Effect ── */}
      <div className="hero-slides">
        {slides.map((slide, idx) => (
          <div
            key={slide.id || idx}
            className={`slide ${idx === currentSlide ? 'active' : ''}`}
            style={{ backgroundImage: `url('${slide.image}')` }}
            aria-hidden={idx !== currentSlide}
          />
        ))}
      </div>

      {/* ── Dual Cinematic Scrim Overlay ── */}
      <div className="hero-overlay" />

      {/* ── Editorial Centered Content ── */}
      <div className="hero-content hero-content--editorial">
        <h1 className="hero-title">
          {current.titleLine1}{' '}
          {current.titleLine2 && (
            <>
              <br />
              {current.titleLine2}
            </>
          )}{' '}
          —{' '}
          <em>
            {current.italicText}
          </em>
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

      {/* ── Animated Scroll Down Line Indicator ── */}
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

      {/* ── Bottom Right Slider Controls (Arrows + Dots) ── */}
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
    </section>
  );
});

export default Hero;
