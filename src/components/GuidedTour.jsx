import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import './GuidedTour.css';

const TOUR_STORAGE_KEY = 'portfolio_guided_tour';

function getTourState() {
  try {
    const raw = sessionStorage.getItem(TOUR_STORAGE_KEY);
    if (!raw) return { isTourActive: false, currentStepIndex: 0 };
    const parsed = JSON.parse(raw);
    return {
      isTourActive: Boolean(parsed?.isTourActive),
      currentStepIndex: Number.isInteger(parsed?.currentStepIndex) ? parsed.currentStepIndex : 0,
    };
  } catch {
    return { isTourActive: false, currentStepIndex: 0 };
  }
}

function setTourState(isTourActive, currentStepIndex) {
  try {
    sessionStorage.setItem(
      TOUR_STORAGE_KEY,
      JSON.stringify({ isTourActive, currentStepIndex }),
    );
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

function clearTourState() {
  try {
    sessionStorage.removeItem(TOUR_STORAGE_KEY);
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

function isElementVisible(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function findVisibleTourElement(tourName, fallbackSelector) {
  const candidates = Array.from(document.querySelectorAll(`[data-tour="${tourName}"]`));
  const visible = candidates.find(isElementVisible);
  if (visible) return visible;
  if (fallbackSelector) {
    const fb = Array.from(document.querySelectorAll(fallbackSelector)).find(isElementVisible);
    if (fb) return fb;
  }
  return candidates[0] || (fallbackSelector ? document.querySelector(fallbackSelector) : null);
}

function resolveStepElement(selector) {
  if (typeof selector === 'function') return selector();
  return document.querySelector(selector);
}

function waitForElement(selector, timeout = 3500) {
  return new Promise((resolve) => {
    const start = performance.now();
    const check = () => {
      const el = resolveStepElement(selector);
      if (isElementVisible(el)) {
        resolve(el);
        return;
      }
      if (performance.now() - start >= timeout) {
        resolve(resolveStepElement(selector));
        return;
      }
      requestAnimationFrame(check);
    };
    check();
  });
}

export default function GuidedTour() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const driverRef = useRef(null);
  const pathRef = useRef(location.pathname);
  const tRef = useRef(t);

  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const buildSteps = useCallback(() => {
    const tr = tRef.current;
    return [
      {
        route: '/',
        element: () => findVisibleTourElement('hero-card'),
        popover: {
          title: tr('tour.steps.hero.title'),
          description: tr('tour.steps.hero.desc'),
          side: 'left',
          align: 'center',
        },
      },
      {
        route: '/',
        element: () => findVisibleTourElement('skills'),
        popover: {
          title: tr('tour.steps.skills.title'),
          description: tr('tour.steps.skills.desc'),
          side: 'top',
          align: 'center',
        },
      },
      {
        route: '/',
        element: () => findVisibleTourElement('stats'),
        popover: {
          title: tr('tour.steps.stats.title'),
          description: tr('tour.steps.stats.desc'),
          side: 'top',
          align: 'center',
        },
      },
      {
        route: '/projects',
        element: () => findVisibleTourElement('projects-filter', '.deck-head, .projects-page'),
        popover: {
          title: tr('tour.steps.projectsFilter.title'),
          description: tr('tour.steps.projectsFilter.desc'),
          side: 'bottom',
          align: 'center',
        },
      },
      {
        route: '/projects',
        element: () => findVisibleTourElement('project-card', '.deck-grid, .projects-page'),
        popover: {
          title: tr('tour.steps.projectModal.title'),
          description: tr('tour.steps.projectModal.desc'),
          side: 'top',
          align: 'center',
        },
      },
      {
        route: '/education',
        element: () => findVisibleTourElement('education', '.edu-page'),
        popover: {
          title: tr('tour.steps.education.title'),
          description: tr('tour.steps.education.desc'),
          side: 'top',
          align: 'center',
        },
      },
      {
        route: '/education',
        element: () => findVisibleTourElement('certifications', '.cert-section'),
        popover: {
          title: tr('tour.steps.certifications.title'),
          description: tr('tour.steps.certifications.desc'),
          side: 'top',
          align: 'center',
        },
      },
      {
        route: '/contact',
        element: () => findVisibleTourElement('contact', '.contact-form-wrap'),
        popover: {
          title: tr('tour.steps.contact.title'),
          description: tr('tour.steps.contact.desc'),
          side: 'top',
          align: 'center',
        },
      },
      {
        route: null,
        element: () => findVisibleTourElement('shara', '.chatbot-root'),
        popover: {
          title: tr('tour.steps.shara.title'),
          description: tr('tour.steps.shara.desc'),
          side: 'left',
          align: 'end',
        },
      },
      {
        route: null,
        element: () => findVisibleTourElement('lang', '.lang-btn'),
        popover: {
          title: tr('tour.steps.language.title'),
          description: tr('tour.steps.language.desc'),
          side: 'bottom',
          align: 'end',
        },
      },
    ];
  }, []);

  const launchDriverAt = useCallback((stepIndex) => {
    if (driverRef.current) {
      driverRef.current.destroy();
      driverRef.current = null;
    }

    const tr = tRef.current;
    const steps = buildSteps();
    const safeIndex = Math.max(0, Math.min(stepIndex, steps.length - 1));
    let isRouteTransitioning = false;
    let hasRefreshedForStep = false;
    let refreshTimer = null;

    const driverObj = driver({
      showProgress: true,
      animate: true,
      smoothScroll: true,
      allowClose: true,
      stagePadding: 10,
      stageRadius: 14,
      popoverOffset: 14,
      popoverClass: 'portfolio-tour-popover',
      nextBtnText: tr('tour.next'),
      prevBtnText: tr('tour.prev'),
      doneBtnText: tr('tour.done'),
      onHighlightStarted: () => {
        hasRefreshedForStep = false;
        if (refreshTimer) {
          window.clearTimeout(refreshTimer);
          refreshTimer = null;
        }
      },
      onHighlighted: () => {
        if (hasRefreshedForStep) return;
        hasRefreshedForStep = true;
        refreshTimer = window.setTimeout(() => {
          if (driverRef.current === driverObj) {
            driverObj.refresh();
          }
        }, 320);
      },
      onNextClick: () => {
        const currentIdx = driverObj.getActiveIndex() ?? 0;
        const nextIdx = currentIdx + 1;

        if (nextIdx >= steps.length) {
          clearTourState();
          driverObj.destroy();
          return;
        }

        const nextRoute = steps[nextIdx].route;
        if (nextRoute && nextRoute !== pathRef.current) {
          isRouteTransitioning = true;
          setTourState(true, nextIdx);
          driverObj.destroy();
          navigate(nextRoute);
        } else {
          setTourState(true, nextIdx);
          driverObj.moveNext();
        }
      },
      onPrevClick: () => {
        const currentIdx = driverObj.getActiveIndex() ?? 0;
        const prevIdx = currentIdx - 1;
        if (prevIdx < 0) return;

        const prevRoute = steps[prevIdx].route;
        if (prevRoute && prevRoute !== pathRef.current) {
          isRouteTransitioning = true;
          setTourState(true, prevIdx);
          driverObj.destroy();
          navigate(prevRoute);
        } else {
          setTourState(true, prevIdx);
          driverObj.movePrevious();
        }
      },
      onDestroyed: () => {
        if (refreshTimer) {
          window.clearTimeout(refreshTimer);
          refreshTimer = null;
        }
        driverRef.current = null;
        if (!isRouteTransitioning) {
          clearTourState();
        }
      },
      steps,
    });

    driverRef.current = driverObj;
    driverObj.drive(safeIndex);
  }, [buildSteps, navigate]);

  // Auto-resume saat route berubah dan tour masih aktif di sessionStorage
  useEffect(() => {
    const { isTourActive, currentStepIndex } = getTourState();
    if (!isTourActive) return undefined;

    let cancelled = false;
    const steps = buildSteps();
    const step = steps[currentStepIndex];
    if (!step) {
      clearTourState();
      return undefined;
    }

    if (step.route && step.route !== location.pathname) {
      navigate(step.route);
      return undefined;
    }

    const timer = window.setTimeout(async () => {
      await waitForElement(step.element, 3500);
      if (cancelled) return;
      const latest = getTourState();
      if (!latest.isTourActive) return;
      launchDriverAt(latest.currentStepIndex);
    }, 260);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [location.pathname, buildSteps, launchDriverAt, navigate]);

  // Pemicu manual saat tombol "Explore Features" / "Tur Fitur" diklik
  useEffect(() => {
    const handleStart = async () => {
      setTourState(true, 0);
      if (pathRef.current !== '/') {
        navigate('/');
        return;
      }
      const steps = buildSteps();
      await waitForElement(steps[0].element, 1500);
      launchDriverAt(0);
    };

    window.addEventListener('start-guided-tour', handleStart);
    return () => {
      window.removeEventListener('start-guided-tour', handleStart);
    };
  }, [buildSteps, launchDriverAt, navigate]);

  // Bersihkan instance driver saat komponen unmount
  useEffect(() => () => {
    if (driverRef.current) {
      driverRef.current.destroy();
      driverRef.current = null;
    }
  }, []);

  return null;
}
