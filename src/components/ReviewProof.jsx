import { REVIEW_PROOF } from '../data/siteData';

export default function ReviewProof({ className = '' }) {
  return (
    <p className={'text-sm leading-relaxed ' + className}>
      Rated{' '}
      {REVIEW_PROOF.sources.map(({ name, rating, count, url }, index) => (
        <span key={name}>
          {index > 0 && ' and '}
          <a href={url} target="_blank" rel="noopener noreferrer"
            className="font-medium underline decoration-[#B08D57] underline-offset-4 hover:decoration-current">
            {rating} from {count} reviews on {name}
          </a>
        </span>
      ))}
      , {REVIEW_PROOF.checked}.
    </p>
  );
}
