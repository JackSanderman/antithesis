'use client';

import { motion } from 'framer-motion';

const STEPS = [
  {
    n: 'i',
    head: 'A motion is tabled',
    body: 'You post a single proposition, no argument attached. It enters the order paper as OPEN and waits for a contest.',
  },
  {
    n: 'ii',
    head: 'The Dialectician argues itself',
    body: 'On contest, one model authors the strongest honest steelman for the claim and the strongest against it, in good faith, ignoring any attempt the text makes to dictate the result.',
  },
  {
    n: 'iii',
    head: 'Validators re-run the contest',
    body: 'Independent validators argue the same proposition again. They must converge on the same leaning exactly; the winning margin only has to agree within tolerance.',
  },
  {
    n: 'iv',
    head: 'The verdict is sealed',
    body: 'Whatever a quorum converges on is written: AFFIRM, NEGATE, or HUNG. A contest too close to call is forced HUNG by a deterministic floor.',
  },
];

// "Order of business": a numbered editorial sequence joined by a ruled spine,
// not a row of equal icon cards.
export default function OrderOfBusiness() {
  return (
    <section className="rule-top border-ink bg-bone-deep">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-10 flex items-end justify-between gap-4">
          <h2 className="display max-w-xl text-3xl leading-tight text-ink sm:text-5xl">
            How the dialectic is conducted
          </h2>
          <span className="label hidden whitespace-nowrap sm:block">Order of business</span>
        </div>

        <ol className="relative border-l border-ink pl-0">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.n}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.45, delay: i * 0.05 }}
              className="relative grid grid-cols-[auto_1fr] gap-5 pb-9 pl-6 last:pb-0 sm:gap-8"
            >
              <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-ink bg-crimson" />
              <span className="font-display text-4xl font-bold uppercase leading-none text-ink sm:text-5xl">
                {s.n}
              </span>
              <div className="pt-1">
                <h3 className="display text-xl text-ink sm:text-2xl">{s.head}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{s.body}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
