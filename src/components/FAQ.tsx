import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { faqs } from '../data/faqs';

const FAQ = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const toggle = (i: number) => setOpenIdx(openIdx === i ? null : i);

  return (
    <section id="preguntas-frecuentes" className="section bg-paper">
      <div className="wrap">
        <div className="max-w-[820px] mx-auto">
          <span className="eyebrow"><span>Preguntas frecuentes</span></span>
          <h2 className="display-3 text-navy-900 mt-4 mb-8 md:mb-10">
            Todo lo que necesita saber sobre balanceo dinámico industrial.
          </h2>

          <div className="divide-y divide-ink-200 border-t border-ink-200">
            {faqs.map((faq, i) => {
              const isOpen = openIdx === i;
              return (
                <div key={i}>
                  <button
                    onClick={() => toggle(i)}
                    aria-expanded={isOpen}
                    className="w-full flex items-start justify-between gap-6 py-5 text-left group"
                  >
                    <span
                      className="font-semibold text-navy-900 text-[15px] md:text-[17px] leading-snug group-hover:text-navy-700 transition-colors"
                      style={{ fontFamily: 'var(--f-sans)' }}
                    >
                      {faq.q}
                    </span>
                    <ChevronDown
                      className="flex-shrink-0 w-5 h-5 text-ink-500 mt-0.5 transition-transform duration-200"
                      style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    />
                  </button>
                  {/* Closed answers stay in the page: that is what search engines read. */}
                  <p hidden={!isOpen} className="pb-6 text-ink-500 text-[15px] md:text-base leading-relaxed">
                    {faq.a}
                    {faq.link && (
                      <>
                        {' '}
                        <a href={faq.link.href} className="font-medium text-navy-800 underline underline-offset-2">
                          {faq.link.label}
                        </a>
                      </>
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
