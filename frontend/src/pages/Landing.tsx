import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  BellRing,
  CalendarCheck,
  ClipboardList,
  DoorOpen,
  FileText,
  LayoutDashboard,
  Pill,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
} from 'lucide-react';

import Aurora from '../components/reactbits/Aurora';
import BlurText from '../components/reactbits/BlurText';
import RotatingText from '../components/reactbits/RotatingText';
import ShinyText from '../components/reactbits/ShinyText';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Magnet from '../components/reactbits/Magnet';

/* ------------------------------------------------------------------ */
/* Visit tracker — the hero piece. Shows the real status flow the app  */
/* uses. It is an illustration, labelled as such, with no fake data.   */
/* ------------------------------------------------------------------ */

const STAGES = [
  {
    key: 'scheduled',
    label: 'Booked',
    who: 'Patient',
    detail: 'Picks a doctor and an open slot. Taken slots are blocked, so nobody is double-booked.',
    icon: CalendarCheck,
  },
  {
    key: 'confirmed',
    label: 'Checked in',
    who: 'Front desk',
    detail: 'Arrival is marked once. The doctor’s queue updates on its own.',
    icon: DoorOpen,
  },
  {
    key: 'in-progress',
    label: 'With the doctor',
    who: 'Doctor',
    detail: 'Patient history and past prescriptions open next to the visit notes.',
    icon: Stethoscope,
  },
  {
    key: 'completed',
    label: 'Prescription sent',
    who: 'Patient',
    detail: 'The prescription lands in the patient’s account with a notification.',
    icon: Pill,
  },
] as const;

const VisitTracker: React.FC = () => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % STAGES.length), 3200);
    return () => window.clearInterval(id);
  }, [reduce, paused]);

  const stage = STAGES[active];
  const Icon = stage.icon;

  return (
    <div
      className="relative w-full max-w-[420px] rounded-[28px] bg-white/[0.06] p-2 ring-1 ring-white/15 backdrop-blur-xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="rounded-[22px] bg-[#F3F7F6] p-6 text-slate-800 shadow-2xl shadow-black/30">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">How one visit moves</p>
          <span className="rounded-full bg-pine/5 px-2.5 py-1 text-xs text-slate-500">Illustration</span>
        </div>

        {/* Stage rail */}
        <ol className="mt-5 grid grid-cols-4 gap-1.5" aria-label="Visit stages">
          {STAGES.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                onClick={() => {
                  setActive(i);
                  setPaused(true);
                }}
                aria-current={i === active ? 'step' : undefined}
                className="group w-full text-left focus-visible:outline-offset-4"
              >
                <span className="block h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <motion.span
                    className="block h-full rounded-full bg-primary-teal"
                    initial={false}
                    animate={{ width: i <= active ? '100%' : '0%' }}
                    transition={{ duration: reduce ? 0 : 0.5, ease: 'easeOut' }}
                  />
                </span>
                <span
                  className={`mt-2 block text-[11px] leading-tight transition-colors ${
                    i === active ? 'font-semibold text-pine' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                >
                  {s.label}
                </span>
              </button>
            </li>
          ))}
        </ol>

        {/* Stage detail */}
        <div className="relative mt-6 min-h-[168px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage.key}
              initial={reduce ? false : { opacity: 0, y: 10, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduce ? undefined : { opacity: 0, y: -8, filter: 'blur(6px)' }}
              transition={{ duration: 0.35 }}
            >
              <div className="flex items-start gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-pine text-mint">
                  <Icon className="h-6 w-6" aria-hidden />
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold tracking-tight text-pine">{stage.label}</p>
                  <p className="text-sm text-slate-500">Handled by {stage.who.toLowerCase()}</p>
                </div>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600">{stage.detail}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-2 flex items-center gap-2 border-t border-slate-200 pt-4 text-sm text-slate-500">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-teal" />
          </span>
          <ShinyText
            text="Everyone sees the same status at the same time"
            color="#64748B"
            shineColor="#1F6F5F"
            speed={3}
            className="text-sm"
          />
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Role switcher                                                       */
/* ------------------------------------------------------------------ */

const ROLES = [
  {
    key: 'patient',
    label: 'Patients',
    icon: UserRound,
    title: 'Book, confirm, and keep your prescriptions in one place.',
    points: [
      'See each doctor’s open slots and book without calling',
      'Confirm or cancel an appointment from your dashboard',
      'Every prescription you receive stays in your account',
      'Get notified when a visit changes or a prescription is issued',
    ],
  },
  {
    key: 'doctor',
    label: 'Doctors',
    icon: Stethoscope,
    title: 'Today’s patients, in order, with their history one click away.',
    points: [
      'A queue that updates when the front desk checks someone in',
      'Patient details open right beside the prescription form',
      'Write a prescription with dosage and duration, then send it',
      'Only patients who booked with you appear in your list',
    ],
  },
  {
    key: 'reception',
    label: 'Front desk',
    icon: ClipboardList,
    title: 'Run the waiting room without a paper register.',
    points: [
      'Today’s appointments for every doctor on one screen',
      'Check patients in, mark visits complete, or record no-shows',
      'Book on behalf of walk-ins and phone callers',
      'Conflicting slots are flagged before you save',
    ],
  },
  {
    key: 'admin',
    label: 'Clinic admins',
    icon: LayoutDashboard,
    title: 'Manage staff and see how the clinic is actually running.',
    points: [
      'Add and manage doctors, receptionists and patients',
      'Appointment counts and completion figures from your own data',
      'Role-based access, so each person sees only their part',
      'A directory of every doctor and patient account',
    ],
  },
] as const;

const RoleSwitcher: React.FC = () => {
  const [active, setActive] = useState(0);
  const role = ROLES[active];

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-12">
      <div role="tablist" aria-label="Choose a role" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {ROLES.map((r, i) => {
          const Icon = r.icon;
          const selected = i === active;
          return (
            <button
              key={r.key}
              role="tab"
              id={`tab-${r.key}`}
              aria-selected={selected}
              aria-controls={`panel-${r.key}`}
              onClick={() => setActive(i)}
              className={`relative flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left text-[15px] transition-colors ${
                selected ? 'text-white' : 'text-slate-600 hover:bg-white hover:text-pine'
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="role-pill"
                  className="absolute inset-0 -z-0 rounded-2xl bg-pine"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                />
              )}
              <Icon className="relative h-5 w-5" aria-hidden />
              <span className="relative font-medium">{r.label}</span>
            </button>
          );
        })}
      </div>

      <SpotlightCard
        theme="light"
        spotlightColor="rgba(47, 160, 132, 0.22)"
        className="min-h-[340px] !rounded-[28px] !p-8 md:!p-10"
        role="tabpanel"
        id={`panel-${role.key}`}
        aria-labelledby={`tab-${role.key}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={role.key}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25 }}
          >
            <h3 className="max-w-xl font-display text-[28px] font-semibold leading-[1.15] tracking-tight text-pine md:text-[34px]">
              {role.title}
            </h3>
            <ul className="mt-8 grid gap-x-10 gap-y-5 md:grid-cols-2">
              {role.points.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-slate-600">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-teal" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </SpotlightCard>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const STEPS = [
  { title: 'Everyone signs up with their role', desc: 'Doctors, receptionists and patients each create their own account.' },
  { title: 'Doctors complete their profile', desc: 'Specialty, qualification, experience and consultation fee.' },
  { title: 'Patients book online', desc: 'Patients pick a doctor and an open slot. Reception books walk-ins.' },
  { title: 'Run the day from the dashboard', desc: 'Check-ins, consultations and prescriptions flow through one status.' },
];

const INCLUDED = [
  { icon: CalendarCheck, title: 'Appointment booking', desc: 'Slot-based scheduling with conflict checks for every doctor.' },
  { icon: FileText, title: 'Digital prescriptions', desc: 'Medicines, dosage and duration, saved to the patient’s record.' },
  { icon: BellRing, title: 'Notifications', desc: 'Patients and doctors hear about bookings, changes and new prescriptions.' },
  { icon: Users, title: 'Patient records', desc: 'Contact details, blood group, address and visit history.' },
  { icon: ShieldCheck, title: 'Role-based access', desc: 'Separate views for patients, doctors, front desk and admins.' },
];

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-mist font-sans text-slate-800 antialiased">
      {/* Nav */}
      <header
        className={`fixed inset-x-0 top-0 z-50 px-5 transition-all duration-300 md:px-8 ${
          scrolled ? 'bg-white/85 shadow-[0_1px_0_rgba(15,46,40,0.08)] backdrop-blur-lg' : 'bg-transparent'
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between md:h-20" aria-label="Main">
          <Link to="/" className={`flex items-center gap-2 ${scrolled ? 'text-pine' : 'text-white'}`}>
            <Activity className="h-6 w-6 text-mint" aria-hidden />
            <span className="font-display text-xl font-semibold tracking-tight">MediFlow</span>
          </Link>

          <div className={`hidden items-center gap-8 text-[15px] md:flex ${scrolled ? 'text-slate-600' : 'text-white/75'}`}>
            <a href="#roles" className={scrolled ? 'hover:text-pine' : 'hover:text-white'}>Who it’s for</a>
            <a href="#setup" className={scrolled ? 'hover:text-pine' : 'hover:text-white'}>Getting started</a>
            <a href="#included" className={scrolled ? 'hover:text-pine' : 'hover:text-white'}>What’s included</a>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <Link
              to="/login"
              className={`hidden whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-medium transition-colors sm:inline-flex ${
                scrolled ? 'text-pine hover:bg-pine/5' : 'text-white hover:bg-white/10'
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className={`whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-semibold transition-colors ${
                scrolled ? 'bg-pine text-white hover:bg-pine-700' : 'bg-white text-pine hover:bg-mint'
              }`}
            >
              Create account
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-pine px-5 text-white md:px-8">
          <div className="absolute inset-0 -z-10 opacity-70" aria-hidden>
            <Aurora
              colorStops={['#1F6F5F', '#6FCF97', '#2FA084']}
              amplitude={0.9}
              blend={0.55}
              speed={0.6}
              mouseInteraction={false}
            />
          </div>
          <div
            className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-pine/40 to-pine"
            aria-hidden
          />

          <div className="mx-auto grid max-w-6xl items-center gap-14 pb-20 pt-32 md:pb-28 md:pt-40 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <BlurText
                text="From booking to prescription, one clinic flow."
                animateBy="words"
                direction="bottom"
                delay={90}
                trigger="load"
                className="font-display text-[44px] font-semibold leading-[1.04] tracking-[-0.015em] md:text-[66px]"
              />

              <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-white/75">
                MediFlow connects the patient, the front desk and the doctor around a single appointment status,
                so nobody has to ask where things stand.
              </p>

              <div className="mt-6 flex items-center gap-2 text-lg text-white/75">
                <span>Made for</span>
                <RotatingText
                  texts={['patients', 'doctors', 'the front desk', 'clinic admins']}
                  effect="blur"
                  rotationInterval={2600}
                  staggerDuration={0.012}
                  transition={{ type: 'spring', damping: 28, stiffness: 420 }}
                  staggerFrom="first"
                  mainClassName="overflow-hidden rounded-lg bg-mint px-2.5 py-0.5 font-semibold text-pine"
                  splitLevelClassName="overflow-hidden"
                />
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Magnet padding={60} magnetStrength={6}>
                  <button
                    onClick={() => navigate('/register')}
                    className="rounded-full bg-mint px-7 py-3.5 text-base font-semibold text-pine shadow-lg shadow-black/20 transition-colors hover:bg-white"
                  >
                    Create a free account
                  </button>
                </Magnet>
                <Link
                  to="/login"
                  className="rounded-full px-5 py-3.5 text-base font-medium text-white ring-1 ring-white/25 transition-colors hover:bg-white/10"
                >
                  I already have an account
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <VisitTracker />
            </div>
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-2xl font-display text-[34px] font-semibold leading-[1.1] tracking-tight text-pine md:text-[44px]">
              One app, four different screens.
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
              Each person signs in to a view built for their job. Pick a role to see what they get.
            </p>
            <div className="mt-12">
              <RoleSwitcher />
            </div>
          </div>
        </section>

        {/* Steps — a genuine sequence, so numbered */}
        <section id="setup" className="scroll-mt-20 bg-white px-5 py-24 md:px-8 md:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
              <div className="lg:sticky lg:top-32 lg:self-start">
                <h2 className="font-display text-[34px] font-semibold leading-[1.1] tracking-tight text-pine md:text-[44px]">
                  Getting your clinic running
                </h2>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
                  There is nothing to install. Everyone uses the browser they already have.
                </p>
              </div>

              <AnimatedContent distance={40} duration={0.7} stagger={0.12} threshold={0.15} ease="power3.out">
                <ol className="relative space-y-3">
                  {STEPS.map((s, i) => (
                    <li
                      key={s.title}
                      className="group grid grid-cols-[56px_1fr] gap-5 rounded-3xl p-5 transition-colors hover:bg-mist md:p-6"
                    >
                      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-pine/15 font-display text-xl font-semibold text-primary-teal transition-colors group-hover:border-primary-teal group-hover:bg-primary-teal group-hover:text-white">
                        {i + 1}
                      </span>
                      <div className="pt-1">
                        <h3 className="font-display text-xl font-semibold tracking-tight text-pine">{s.title}</h3>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{s.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </AnimatedContent>
            </div>
          </div>
        </section>

        {/* Included */}
        <section id="included" className="scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-2xl font-display text-[34px] font-semibold leading-[1.1] tracking-tight text-pine md:text-[44px]">
              What’s in the app today
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
              No roadmap promises. These are the features you can use as soon as you sign up.
            </p>

            <dl className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {INCLUDED.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="border-t border-pine/10 pt-6">
                  <dt className="flex items-center gap-3 font-display text-lg font-semibold tracking-tight text-pine">
                    <Icon className="h-5 w-5 text-primary-teal" aria-hidden />
                    {title}
                  </dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-slate-600">{desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 pb-24 md:px-8 md:pb-32">
          <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-pine px-8 py-16 text-white md:px-16 md:py-20">
            <div
              className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-primary-teal/40 blur-3xl"
              aria-hidden
            />
            <div className="grid items-end gap-10 md:grid-cols-[1.4fr_1fr]">
              <div>
                <h2 className="font-display text-[34px] font-semibold leading-[1.1] tracking-tight md:text-[48px]">
                  Get your clinic on MediFlow today.
                </h2>
                <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/70">
                  Sign up as a doctor, receptionist or patient. Your first online booking can happen the same day.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 md:justify-end">
                <button
                  onClick={() => navigate('/register')}
                  className="rounded-full bg-mint px-7 py-3.5 text-base font-semibold text-pine transition-colors hover:bg-white"
                >
                  Create a free account
                </button>
                <Link
                  to="/login"
                  className="rounded-full px-6 py-3.5 text-base font-medium ring-1 ring-white/25 transition-colors hover:bg-white/10"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-pine/10 px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-pine">
            <Activity className="h-5 w-5 text-primary-teal" aria-hidden />
            <span className="font-display font-semibold">MediFlow</span>
          </div>
          <div className="flex gap-6">
            <a href="#roles" className="hover:text-pine">Who it’s for</a>
            <a href="#included" className="hover:text-pine">Features</a>
            <Link to="/login" className="hover:text-pine">Sign in</Link>
          </div>
          <p>© {new Date().getFullYear()} MediFlow</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
