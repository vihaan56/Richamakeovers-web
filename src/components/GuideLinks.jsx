import { Link } from 'react-router-dom';

export default function GuideLinks({ title, guides }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
      <h2 className="font-serif text-4xl font-medium">{title}</h2>
      <ul className="mt-6 grid gap-x-12 md:grid-cols-2">
        {guides.map(([slug, label]) => (
          <li key={slug} className="border-t border-[#D6C6AF]">
            <Link to={`/blog/${slug}/`} className="block py-4 leading-relaxed text-[#4E4842] underline decoration-[#B08D57] underline-offset-4 hover:text-[#161412]">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
