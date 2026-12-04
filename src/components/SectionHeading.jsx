import { motion } from 'framer-motion';
import { fadeUp, VIEWPORT_ONCE } from '../animations/variants';

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  as = 'h2',
}) {
  const Tag = as;
  const alignment = align === 'left' ? 'text-left items-start' : 'text-center items-center mx-auto';

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={`flex max-w-2xl flex-col ${alignment}`}
    >
      {eyebrow && (
        <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#8A6938]">
          {eyebrow}
        </span>
      )}
      <Tag className="mt-3 font-serif text-3xl leading-[1.12] font-medium tracking-tight text-[#161412] sm:text-4xl lg:text-5xl">
        {title}
      </Tag>
      <div
        aria-hidden="true"
        className={`mt-5 h-px w-14 bg-[#B08D57] ${align === 'left' ? '' : 'mx-auto'}`}
      />
      {subtitle && (
        <p className="mt-5 text-sm leading-relaxed text-[#4E4842] sm:text-base">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
