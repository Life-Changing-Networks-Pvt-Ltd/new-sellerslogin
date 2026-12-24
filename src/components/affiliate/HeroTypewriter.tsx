"use client";

import { useEffect, useState } from "react";

export type TypewriterItem = {
  text: string;
  className?: string;
};

export function HeroTypewriter({
  items,
  className = "",
  typingSpeed = 48,
  deletingSpeed = 28,
  pauseDuration = 1400,
}: {
  items: TypewriterItem[];
  className?: string;
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
}) {
  const [itemIndex, setItemIndex] = useState(0);
  const [characterCount, setCharacterCount] = useState(
    items[0]?.text.length ?? 0,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const item = items[itemIndex] ?? { text: "" };
  const visibleText = item.text.slice(0, characterCount);

  useEffect(() => {
    if (!items.length) return;

    let delay = isDeleting ? deletingSpeed : typingSpeed;

    if (!isDeleting && characterCount === item.text.length) {
      delay = pauseDuration;
    } else if (isDeleting && characterCount === 0) {
      delay = 140;
    }

    const timeout = window.setTimeout(() => {
      if (!isDeleting && characterCount < item.text.length) {
        setCharacterCount((count) => count + 1);
        return;
      }

      if (!isDeleting) {
        setIsDeleting(true);
        return;
      }

      if (characterCount > 0) {
        setCharacterCount((count) => count - 1);
        return;
      }

      setItemIndex((index) => (index + 1) % items.length);
      setIsDeleting(false);
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [
    characterCount,
    deletingSpeed,
    isDeleting,
    item.text,
    items.length,
    pauseDuration,
    typingSpeed,
  ]);

  return (
    <span
      className={`inline-flex min-h-[2.4em] items-baseline sm:min-h-[1.25em] ${className}`}
      aria-live="polite"
      aria-atomic="true"
    >
      <span className={item.className}>
        {visibleText}
        <span
          className="ml-0.5 inline-block h-[0.88em] w-[0.07em] translate-y-[0.08em] animate-pulse bg-current align-baseline"
          aria-hidden="true"
        />
      </span>
    </span>
  );
}
