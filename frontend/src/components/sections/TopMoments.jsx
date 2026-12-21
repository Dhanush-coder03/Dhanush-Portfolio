import { FiArrowUpRight } from 'react-icons/fi';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Rail from '../ui/Rail';
import { Laurel } from '../ui/LineArt';

function MomentCard({ moment }) {
  return (
    <article className="moment">
      <div className="moment__crest">
        <Laurel />
        <span className="moment__kicker">{moment.kicker}</span>
        <Laurel flip />
      </div>
      <h3 className="moment__title">{moment.title}</h3>
      <p className="moment__issuer">{moment.issuer}</p>
      <p className="moment__desc">{moment.description}</p>
      {moment.url && (
        <a className="moment__link" href={moment.url} target="_blank" rel="noopener noreferrer">
          View certificate <FiArrowUpRight aria-hidden="true" />
        </a>
      )}
    </article>
  );
}

function CertCard({ cert }) {
  const Tag = cert.url ? 'a' : 'div';
  const linkProps = cert.url ? { href: cert.url, target: '_blank', rel: 'noopener noreferrer', draggable: 'false' } : {};
  return (
    <Tag className="cert" {...linkProps}>
      <span className="cert__issuer">{cert.issuer}</span>
      {cert.url && <FiArrowUpRight className="cert__out" aria-hidden="true" />}
      <span className="cert__title">{cert.title}</span>
    </Tag>
  );
}

// 6. "Top Moments": gold laurel achievement cards + the Certified strip.
export default function TopMoments() {
  const { achievements, certifications, derived } = usePortfolioData();
  const ISSUERS = derived.certIssuers();
  return (
    <section id="moments" className="sec" aria-labelledby="moments-title">
      <SectionHeading id="moments-title" eyebrow="Hall of Fame" title="Top Moments" />

      {achievements.length > 0 && (
        <Reveal>
          <Rail label="Top Moments" className="rail--moments" items={achievements} getKey={(a) => a.title} renderItem={(m) => <MomentCard moment={m} />} />
        </Reveal>
      )}

      {certifications.length > 0 && (
        <Reveal className="certified">
          <Rail
            label="Certifications"
            className="rail--certs"
            items={certifications}
            getKey={(c) => c.title}
            renderItem={(c) => <CertCard cert={c} />}
            toolbar={
              <div className="certified__head">
                <h3 className="row-title">
                  Certified <span>· {certifications.length} credentials</span>
                </h3>
                <p className="certified__issuers">{ISSUERS.join(' · ')}</p>
              </div>
            }
          />
        </Reveal>
      )}
    </section>
  );
}
