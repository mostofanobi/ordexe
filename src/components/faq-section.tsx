"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";

/* -------------------------------------------------------------------------- */
/*  CONTENT: edit questions and answers here                                  */
/* -------------------------------------------------------------------------- */
type FaqItem = {
  question: string;
  answer: string;
};

const CONFIG = {
  heading: "Frequently asked questions",
  subheading:
    "Everything you need to know about setting up and running your store.",
  items: [
    {
      question: "Is Ordexe free?",
      answer:
        "Yes. The Basic plan is free forever and needs no card. Paid plans raise the limits on orders and product images, and add features such as connecting your own domain. See Pricing for details.",
    },
    {
      question: "How do my customers place an order?",
      answer:
        "They open your store link, add products to their bag and check out with their name and phone number. No app or account is needed. The order is saved in your dashboard and sent to your WhatsApp.",
    },
    {
      question: "Do my customers need WhatsApp?",
      answer:
        "It helps, but it isn't required. Every order is saved in your dashboard the moment the customer checks out. Customers with WhatsApp then tap once to send you the order details, and you can reply to confirm.",
    },
    {
      question: "Do you take a commission on my sales?",
      answer:
        "No. Ordexe charges no commission or transaction fees. Your customers pay you cash on delivery.",
    },
    {
      question: "Can I use my own domain?",
      answer:
        "Every store gets a free address at yourstore.ordexe.app. On the Pro plan you can also connect a domain you own, such as www.yourshop.com.",
    },
    {
      question: "What happens when I reach 30 orders on Basic?",
      answer:
        "Your shoppers can still order: nothing is turned away. But the orders after the 30th, in each 30-day period (counted from the day your plan started), are locked: you see that they are there and their total, and they open when you upgrade to Pro.",
    },
    {
      question: "Can my staff help manage the store?",
      answer:
        "Yes, on the Growth plan. Invite staff from your store settings. Basic and Pro are for you alone, and Growth has no limit on staff accounts.",
    },
  ] as FaqItem[],
};

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    let cancelled = false;
    let lastWidth = -1;

    const syncMinHeight = (force = false) => {
      if (cancelled) return;
      const width = card.clientWidth;
      if (!force && width === lastWidth) return;
      lastWidth = width;

      const style = getComputedStyle(card);
      const padY =
        parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const triggers = card.querySelectorAll<HTMLElement>("[data-faq-trigger]");
      const answers = card.querySelectorAll<HTMLElement>("[data-faq-answer]");

      let triggersHeight = 0;
      triggers.forEach((el) => {
        triggersHeight += el.getBoundingClientRect().height;
      });

      let maxAnswerHeight = 0;
      answers.forEach((el) => {
        maxAnswerHeight = Math.max(
          maxAnswerHeight,
          el.getBoundingClientRect().height,
        );
      });

      // Reserve exact floating-point height of all triggers, permanent 1px
      // dividers, and the tallest answer so surrounding content never shifts.
      const dividerHeight = Math.max(0, triggers.length - 1);
      if (triggersHeight > 0) {
        const next = `${Math.ceil(
          triggersHeight + maxAnswerHeight + padY + dividerHeight,
        )}px`;
        if (card.style.minHeight !== next) {
          card.style.minHeight = next;
        }
      }
    };

    syncMinHeight(true);
    const ro = new ResizeObserver(() => syncMinHeight(false));
    ro.observe(card);
    document.fonts?.ready.then(() => syncMinHeight(true));

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  const toggle = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  const handlePointerMove = (
    e: PointerEvent<HTMLDivElement>,
    index: number,
  ) => {
    if (
      openIndex !== index &&
      e.pointerType === "mouse" &&
      window.innerWidth >= 1024
    ) {
      setOpenIndex(index);
    }
  };

  return (
    <section id="faq" className="relative overflow-hidden px-4 py-16 lg:py-24">
      <div className="relative mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="text-4xl font-light tracking-tight text-neutral-900 lg:text-6xl">
            Frequently <br />
            Asked Questions
          </h2>
          <p className="mt-4 text-base text-neutral-500 lg:text-lg max-w-sm mx-auto">
            {CONFIG.subheading}
          </p>
        </div>

        <div className="mt-10 rounded-[32px] bg-neutral-100 p-2">
          <div
            ref={cardRef}
            className="rounded-3xl bg-white p-2 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.08)] sm:p-4"
          >
            {CONFIG.items.map((item, index) => {
              const isOpen = openIndex === index;
              const prevOpen = openIndex === index - 1;
              const showTopDivider = index > 0 && !isOpen && !prevOpen;
              const buttonId = `${baseId}-faq-btn-${index}`;
              const panelId = `${baseId}-faq-panel-${index}`;

              return (
                <div
                  key={item.question}
                  className={
                    index > 0
                      ? `border-t transition-colors duration-200 ${
                          showTopDivider
                            ? "border-border"
                            : "border-transparent"
                        }`
                      : undefined
                  }
                >
                  <div
                    onPointerMove={(e) => handlePointerMove(e, index)}
                    className={`rounded-2xl transition-colors duration-200 ${
                      isOpen ? "bg-neutral-100/80" : "hover:bg-neutral-50/70"
                    }`}
                  >
                    <h3 data-faq-trigger>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(index)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                      >
                        <span className="flex items-center gap-3.5 text-base font-medium text-neutral-900 sm:text-lg">
                          <span
                            aria-hidden
                            className={`size-2 shrink-0 rounded-full transition-colors duration-200 ${
                              isOpen ? "bg-neutral-900" : "bg-neutral-300"
                            }`}
                          />
                          {item.question}
                        </span>
                        <ChevronIcon open={isOpen} />
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className={`grid transition-[grid-template-rows,opacity] ease-out motion-reduce:transition-none ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100 duration-250"
                          : "grid-rows-[0fr] opacity-0 duration-150"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p
                          data-faq-answer
                          className="px-5 pb-5 pl-[42px] text-sm leading-relaxed text-neutral-600 sm:px-6 sm:pb-6 sm:pl-[46px] sm:text-[15px]"
                        >
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`size-4 shrink-0 text-neutral-500 transition-transform duration-200 motion-reduce:transition-none ${
        open ? "rotate-180 text-neutral-900" : ""
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
