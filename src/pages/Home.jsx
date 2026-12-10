import { useEffect, useMemo, useRef, useState } from 'react';
import { GitFork, Mail, Globe, Download, ArrowRight, MapPin, Keyboard } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { fetchCms } from '../lib/cmsApi.js';
import { useCmsSettings } from '../lib/useCmsProfile.js';
import TiltCard from '../components/TiltCard.jsx';
import { STACK_FLAT, STACK_GROUPS } from '../background/stack.js';
import { getUi, setUi, useStackUi } from '../background/stackStore.js';
import './Home.css';

// ── Hook: efek ketik (typewriter), hormati prefers-reduced-motion ─────────────
function useTypewriter(text, speed = 82, startDelay = 1100) {
  const [count, setCount] = useState(0);
  const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  useEffect(() => {
    if (prefersReduced) return undefined;

    let current = 0;
    let currentPhase = 'typing';
    let timerId;

    const tick = () => {
      if (currentPhase === 'typing') {
        current += 1;
        setCount(current);

        if (current >= text.length) {
          currentPhase = 'holding';
          timerId = setTimeout(tick, 2200);
          return;
        }

        timerId = setTimeout(tick, speed);
        return;
      }

      if (currentPhase === 'holding') {
        currentPhase = 'deleting';
        timerId = setTimeout(tick, speed);
        return;
      }

      current -= 1;
      setCount(current);

      if (current <= 0) {
        currentPhase = 'typing';
        timerId = setTimeout(tick, 850);
        return;
      }

      timerId = setTimeout(tick, speed * 0.75);
    };

    timerId = setTimeout(tick, startDelay);
    return () => clearTimeout(timerId);
  }, [text, speed, startDelay, prefersReduced]);

  return { typed: prefersReduced ? text : text.slice(0, count), done: prefersReduced };
}

const SITE_URL = 'https://shandy-shulton-shihab.vercel.app/';
const SEO_TITLE = 'Shandy Shulton Shihab | Full Stack Developer Portfolio';
const SEO_DESCRIPTION = 'Portfolio Shandy Shulton Shihab, Full Stack Developer berpengalaman menggunakan React.js, Laravel, dan MySQL untuk membangun aplikasi web.';
const PROFILE_IMAGE = 'https://www.shandyshultonshihab.my.id/images/PP.jpeg';

/** Nama besar: tiap huruf naik satu per satu (satu-satunya animasi masuk di halaman). */
function SplitName({ parts }) {
  const offsets = parts.reduce((acc, part, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + [...parts[i - 1]].length);
    return acc;
  }, []);

  return parts.map((part, pi) => (
    <span className="name-line" key={`${part}-${pi}`} aria-hidden="true">
      {[...part].map((ch, ci) => (
        <span className="name-ch" style={{ '--i': offsets[pi] + ci }} key={ci}>
          {ch}
        </span>
      ))}
    </span>
  ));
}

function StackChip({ item }) {
  const active = useStackUi((s) => s.hovered === item.id);
  const [imgFailed, setImgFailed] = useState(false);
  const pick = () => {
    // Tap = pilih (tap lagi = lepas). Mouse tetap pakai hover.
    setUi({ hovered: getUi().hovered === item.id ? null : item.id });
    window.dispatchEvent(new CustomEvent('stack-pick'));
  };
  // <li> tetap listitem murni; elemen interaktif berada di dalamnya. `display: contents`
  // membuat chip tetap jadi flex item langsung.
  return (
    <li className="stack-chip-item">
      <span
        className={`stack-chip ${active ? 'is-active' : ''}`}
        style={{ '--chip': item.color }}
        tabIndex={0}
        role="button"
        aria-pressed={active}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setUi({ hovered: item.id })}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setUi({ hovered: null })}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && setUi({ hovered: item.id })}
        onBlur={() => setUi({ hovered: null })}
        onClick={(e) => e.detail !== 0 && e.nativeEvent.pointerType !== 'mouse' && pick()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick())}
      >
        {item.icon && !imgFailed ? (
          <img
            src={item.icon}
            alt=""
            aria-hidden="true"
            className={`stack-chip-icon ${item.invertOnDark ? 'stack-chip-icon--invert' : ''}`}
            width={16}
            height={16}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="stack-chip-dot" aria-hidden="true" />
        )}
        {item.label}
      </span>
    </li>
  );
}

export default function Home() {
  const { t } = useTranslation();
  const settings = useCmsSettings();
  const profile = settings.general.profile;
  const homeContent = settings.home.content;
  const [stats, setStats] = useState({
    projects: '3+',
    years: '2+',
    stacks: `${STACK_FLAT.length}`,
    certs: '3',
  });

  const nameParts = useMemo(() => profile.name.split(' ').filter(Boolean), [profile.name]);
  const roleText = profile.headline || t('home.role');
  const { typed: typedRole, done: roleDone } = useTypewriter(roleText);

  // Parallax mouse: tiap elemen hero bergeser dengan kedalaman berbeda (--mx/--my: -1..1).
  const noHover = typeof window !== 'undefined' && !!window.matchMedia?.('(hover: none)').matches;
  const heroRef = useRef(null);
  useEffect(() => {
    const el = heroRef.current;
    const ok = window.matchMedia?.('(hover: hover) and (prefers-reduced-motion: no-preference)').matches;
    if (!el || !ok) return undefined;
    let raf = 0;
    const move = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty('--mx', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty('--my', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); if (raf) cancelAnimationFrame(raf); };
  }, []);

  // Layar sentuh tidak punya hover: saat bagian Skills terlihat, chip disorot bergiliran
  // otomatis (berhenti sementara 6 detik setelah pengguna tap sendiri).
  useEffect(() => {
    const section = document.getElementById('skills');
    const noHover = window.matchMedia?.('(hover: none)').matches;
    if (!section || !noHover || !('IntersectionObserver' in window)) return undefined;
    let timer = 0;
    let idx = 0;
    let lastPick = 0;
    const onPick = () => { lastPick = Date.now(); };
    const step = () => {
      if (Date.now() - lastPick < 6000) return;
      setUi({ hovered: STACK_FLAT[idx % STACK_FLAT.length].id });
      idx += 1;
    };
    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) { step(); timer = window.setInterval(step, 1700); }
      else setUi({ hovered: null });
    }, { threshold: 0.35 });
    io.observe(section);
    window.addEventListener('stack-pick', onPick);
    return () => { io.disconnect(); window.clearInterval(timer); window.removeEventListener('stack-pick', onPick); };
  }, []);

  // Bersihkan highlight node saat meninggalkan halaman.
  useEffect(() => () => setUi({ hovered: null }), []);

  useEffect(() => {
    let active = true;
    let idleId;

    // Statistik "About" berada di bawah fold dan sudah punya nilai default,
    // jadi fetch-nya ditunda sampai browser idle agar tidak menghalangi hero (LCP).
    const loadStats = () => {
      Promise.allSettled([
        fetchCms('/public/stats'),
        fetchCms('/public/projects'),
        fetchCms('/public/certifications'),
      ]).then(([statsRes, projectsRes, certsRes]) => {
        if (!active) return;
        const statsData = statsRes.status === 'fulfilled' && statsRes.value ? statsRes.value : {};
        const projectsList = projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value)
          ? projectsRes.value
          : null;
        const certsList = certsRes.status === 'fulfilled' && Array.isArray(certsRes.value)
          ? certsRes.value
          : null;

        setStats({
          projects: projectsList !== null
            ? `${projectsList.length}+`
            : typeof statsData.projects === 'number'
              ? `${statsData.projects}+`
              : (statsData.projects ?? '3+'),
          years: typeof statsData.years_coding === 'number'
            ? `${statsData.years_coding}+`
            : typeof statsData.years === 'number'
              ? `${statsData.years}+`
              : (statsData.years_coding ?? statsData.years ?? '2+'),
          stacks: typeof statsData.tech_stacks === 'number'
            ? `${statsData.tech_stacks}+`
            : typeof statsData.stacks === 'number'
              ? `${statsData.stacks}+`
              : (statsData.tech_stacks ?? statsData.stacks ?? `${STACK_FLAT.length}`),
          certs: certsList !== null
            ? String(certsList.length)
            : typeof statsData.certifications === 'number'
              ? String(statsData.certifications)
              : (statsData.certifications ?? '3'),
        });
      });
    };

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(loadStats, { timeout: 4000 });
    } else {
      idleId = window.setTimeout(loadStats, 1500);
    }

    return () => {
      active = false;
      if ('cancelIdleCallback' in window && idleId) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
    };
  }, []);

  const groupLabels = {
    frontend: t('home.skills.frontend'),
    backend: t('home.skills.backend'),
    others: t('home.skills.others'),
  };

  const metrics = [
    { num: stats.projects, label: t('home.about.stats.projects') },
    { num: homeContent.years_coding || stats.years, label: t('home.about.stats.years') },
    { num: homeContent.tech_stacks || stats.stacks, label: t('home.about.stats.stacks') },
    { num: stats.certs, label: t('home.about.stats.certs') },
  ];

  return (
    <div className="home-page">
      <Helmet>
        <title>{SEO_TITLE}</title>
        <meta name="description" content={SEO_DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:title" content={SEO_TITLE} />
        <meta property="og:description" content={SEO_DESCRIPTION} />
        <meta property="og:image" content={PROFILE_IMAGE} />
        <meta name="twitter:title" content={SEO_TITLE} />
        <meta name="twitter:description" content={SEO_DESCRIPTION} />
        <meta name="twitter:image" content={PROFILE_IMAGE} />
      </Helmet>

      {/* ── Hero: split grid 7:5 (teks kiri, orbital telemetry kanan) ── */}
      <section className="hero" id="home" ref={heroRef}>
        <div className="hero-copy">
          <p className="hero-greeting mono">
            <span className="greeting-caret">❯</span> {homeContent.greeting || t('home.greeting')}
          </p>

          <h1 className="hero-name" aria-label={profile.name}>
            <SplitName parts={nameParts} />
          </h1>

          <p className="hero-role mono">
            <span className="role-prompt">$</span> {typedRole}
            {!roleDone && <span className="type-caret" aria-hidden="true" />}
          </p>

          {profile.summary ? (
            <p className="hero-bio">{profile.summary}</p>
          ) : (
            <p className="hero-bio" dangerouslySetInnerHTML={{ __html: t('home.bio') }} />
          )}

          <div className="hero-actions" data-tour="hero-card">
            <a href="/CV_Shandy.pdf" download className="btn btn-primary">
              <Download size={16} />
              {t('home.downloadCV')}
            </a>
            <a href="/contact" className="btn btn-outline">
              {t('home.getInTouch')} <ArrowRight size={16} />
            </a>
            <div className="hero-quick">
              <a href={profile.github} target="_blank" rel="noreferrer" className="social-link" aria-label="GitHub">
                <GitFork size={18} />
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="social-link" aria-label="LinkedIn">
                <Globe size={18} />
              </a>
              <a href={`mailto:${profile.email}`} className="social-link" aria-label="Email">
                <Mail size={18} />
              </a>
            </div>
          </div>

          <span className="hero-status">
            <span className="status-dot" aria-hidden="true" />
            {homeContent.available_text || t('home.available')}
          </span>
        </div>

        {/* Orbital telemetry — pengisi ruang kanan (desktop) */}
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit">
            <span className="orbit-ring orbit-ring--outer" />
            <span className="orbit-ring orbit-ring--inner" />
            <span className="orbit-node" />

            <span className="orbit-pill orbit-pill--tl">
              <span className="orbit-pill-dot" />React
            </span>
            <span className="orbit-pill orbit-pill--br">
              <span className="orbit-pill-dot orbit-pill-dot--red" />Laravel
            </span>

            <div className="telemetry-card" data-tour="hero-card">
              <div className="telemetry-head">
                <span className="telemetry-dots"><i /><i /><i /></span>
                <span className="telemetry-file mono">telemetry.ts</span>
              </div>
              <div className="telemetry-code mono">
                <div className="tl"><span className="tk-kw">const</span> <span className="tk-var">dev</span> <span className="tk-p">=</span> <span className="tk-p">{'{'}</span></div>
                <div className="tl tl-in"><span className="tk-key">role</span><span className="tk-p">:</span> <span className="tk-amber">"Fullstack"</span><span className="tk-p">,</span></div>
                <div className="tl tl-in"><span className="tk-key">uni</span><span className="tk-p">:</span> <span className="tk-green">"BINUS"</span><span className="tk-p">,</span></div>
                <div className="tl tl-in"><span className="tk-key">focus</span><span className="tk-p">:</span> <span className="tk-amber">"Clean UI &amp; API"</span><span className="tk-p">,</span></div>
                <div className="tl tl-in"><span className="tk-key">status</span><span className="tk-p">:</span> <span className="tk-teal">"Ready"</span></div>
                <div className="tl"><span className="tk-p">{'}'}</span><span className="tk-p">;</span></div>
              </div>
              <span className="telemetry-key"><Keyboard size={14} /></span>
            </div>
          </div>
        </div>

        <a href="#skills" className="scroll-indicator" aria-label={t('home.scroll')}>
          <span className="scroll-line" aria-hidden="true" />
          <span className="mono">{t('home.scroll')}</span>
        </a>
      </section>

      {/* ── Skills: 2-column glass deck (Full Width) ── */}
      <section className="skills" id="skills">
        <div className="skills-panel" data-tour="skills">
          <div className="skills-head">
            <h2 className="skills-title">{t('home.skills.title')}</h2>
            <p className="skills-hint">{noHover ? t('home.skills.hintTouch') : t('home.skills.hint')}</p>
          </div>

          <div className="skills-deck">
            {STACK_GROUPS.map((group) => (
              <div className="skills-card glass" key={group.id}>
                <h3 className="skills-card-title">{groupLabels[group.id]}</h3>
                <ul className="skills-list">
                  {group.items.map((item) => (
                    <StackChip item={item} key={item.id} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About & Journey: split grid 7:5 ── */}
      <section className="about" id="about">
        <div className="about-grid">
          <div className="about-copy">
            <h2 className="about-title">
              {(homeContent.about_title || t('home.about.title')).split('\n').map((line, index) => (
                <span key={line} className="about-title-line">
                  {line}
                  {index === 0 && <br />}
                </span>
              ))}
            </h2>
            <p className="about-p">{homeContent.about_paragraph_1 || t('home.about.p1')}</p>
            <p className="about-p">{homeContent.about_paragraph_2 || t('home.about.p2')}</p>

            <div className="about-metrics" data-tour="stats">
              {metrics.map((stat) => (
                <div className="metric-card glass" key={stat.label}>
                  <span className="metric-num">{stat.num}</span>
                  <span className="metric-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <TiltCard className="about-card" max={10}>
            <div className="about-photo glass">
              <picture>
                <source srcSet="/images/PP.webp" type="image/webp" />
                <img
                  src="/images/PP-480.jpeg"
                  alt={profile.name}
                  className="about-img"
                  loading="lazy"
                  decoding="async"
                  width={480}
                  height={640}
                />
              </picture>
              <span className="about-chip about-chip--top">
                <MapPin size={12} /> {profile.location || 'Jakarta, Indonesia'}
              </span>
              <span className="about-chip about-chip--bottom">
                <span className="status-dot" aria-hidden="true" />
                {homeContent.available_text || t('home.available')}
              </span>
            </div>
          </TiltCard>
        </div>
      </section>
    </div>
  );
}
