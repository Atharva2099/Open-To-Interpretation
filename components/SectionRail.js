import { useEffect, useRef, useState } from 'react';

const REACH = 70; // how far, in px, the magnification spreads from the cursor

// Section markers beside the post. Bars near the cursor swell like icons in the macOS Dock.
export default function SectionRail({ sections }) {
  const railRef = useRef(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = sections[0]?.id;
      for (const { id } of sections) {
        const heading = document.getElementById(id);
        if (heading && (atEnd || heading.getBoundingClientRect().top < window.innerHeight * 0.35)) current = id;
      }
      setActive(current);
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sections]);

  function magnify(y) {
    railRef.current.querySelectorAll('a').forEach(link => {
      const box = link.getBoundingClientRect();
      const distance = y === null ? REACH : Math.min(REACH, Math.abs(y - (box.top + box.height / 2)));
      link.style.setProperty('--m', ((1 + Math.cos((Math.PI * distance) / REACH)) / 2).toFixed(3));
    });
  }

  return (
    <nav
      ref={railRef}
      className="section-rail"
      aria-label="Sections"
      onPointerMove={event => magnify(event.clientY)}
      onPointerLeave={() => magnify(null)}
      onFocus={event => {
        const box = event.target.getBoundingClientRect();
        magnify(box.top + box.height / 2);
      }}
      onBlur={() => magnify(null)}
    >
      {sections.map(({ id, text }) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
          <span className="section-rail-bar" />
          <span className="section-rail-label">{text}</span>
        </a>
      ))}
    </nav>
  );
}
