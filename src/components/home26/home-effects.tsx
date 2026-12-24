"use client";

import { useEffect } from "react";

const CONTACT_EMAIL = "contact@graphitage.com";


export function HomeEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".g26");
    if (!root) return;

    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || !("IntersectionObserver" in window)) {
      root.classList.add("is-static");
      items.forEach((item) => item.classList.add("is-in"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      items.forEach((item) => observer.observe(item));
    }

    const form = root.querySelector<HTMLFormElement>("[data-g26-form]");
    const status = root.querySelector<HTMLElement>("[data-g26-status]");
    if (!form) return;
    const onSubmit = (event: SubmitEvent) => {
      event.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") ?? "").trim();
      const email = String(data.get("email") ?? "").trim();
      const company = String(data.get("company") ?? "").trim();
      const brief = String(data.get("brief") ?? "").trim();
      const subject = encodeURIComponent(`Launch brief — ${company || name || "new enquiry"}`);
      const body = encodeURIComponent(
        `Name: ${name}\nWork email: ${email}\nCompany: ${company}\n\nWhat we are launching:\n${brief}`
      );
      if (status) {
        status.textContent = `Opening your email app… if nothing happens, write to ${CONTACT_EMAIL}.`;
      }
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    };
    form.addEventListener("submit", onSubmit);

    return () => {
      form.removeEventListener("submit", onSubmit);
    };
  }, []);

  return null;
}
