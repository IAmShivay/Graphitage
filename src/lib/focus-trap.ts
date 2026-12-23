const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter((el) => {
    if (el.getAttribute("aria-hidden") === "true") return false;
    return el.offsetParent !== null || el === document.activeElement || getComputedStyle(el).position === "fixed";
  });
}

export function trapDialogFocus(container: HTMLElement, onEscape?: () => void): () => void {
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const focusable = getFocusableElements(container);
  if (focusable.length > 0 && !container.contains(document.activeElement)) {
    focusable[0].focus();
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && onEscape) {
      event.preventDefault();
      onEscape();
      return;
    }
    if (event.key !== "Tab") return;

    const elements = getFocusableElements(container);
    if (elements.length === 0) {
      event.preventDefault();
      return;
    }
    const first = elements[0];
    const last = elements[elements.length - 1];
    const current = document.activeElement as HTMLElement | null;

    if (event.shiftKey) {
      if (!current || current === first || !container.contains(current)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!current || current === last || !container.contains(current)) {
      event.preventDefault();
      first.focus();
    }
  };

  window.addEventListener("keydown", onKeyDown);
  return () => {
    window.removeEventListener("keydown", onKeyDown);
    if (previous && previous.isConnected) previous.focus();
  };
}
