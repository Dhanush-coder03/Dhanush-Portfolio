// Profile editor: identity, hero photo, about section, links, resume PDF.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { FiRotateCcw, FiSave } from 'react-icons/fi';
import { api } from '../../services/api';
import { FormSection, ListField, Repeater, TextField, Toggle } from '../ui/fields';
import ImageUploader from '../ui/ImageUploader';
import FileUploader from '../ui/FileUploader';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';

// The fields this page edits (everything else on the profile is left untouched)
function toForm(p) {
  return {
    name: p.name ?? '',
    fullName: p.fullName ?? '',
    firstName: p.firstName ?? '',
    initial: p.initial ?? '',
    role: p.role ?? '',
    roleLine: p.roleLine ?? [],
    badgeText: p.badgeText ?? '',
    startYear: p.startYear ? String(p.startYear) : '',
    degree: p.degree ?? '',
    summary: p.summary ?? '',
    heroPhoto: p.heroPhoto?.url ? p.heroPhoto : {},
    heroPhotoProcessed: p.heroPhotoProcessed ?? true,
    aboutPhoto: p.aboutPhoto?.url ? p.aboutPhoto : {},
    quote: p.quote ?? '',
    facts: (p.facts ?? []).map(({ label = '', value = '', sub = '' }) => ({ label, value, sub })),
    interests: p.interests ?? [],
    email: p.email ?? '',
    phone: p.phone ?? '',
    location: p.location ?? '',
    linkedin: p.socials?.linkedin ?? '',
    github: p.socials?.github ?? '',
    resumePdf: p.resumePdf ?? '',
  };
}

function toPayload(f) {
  const { linkedin, github, startYear, facts, ...rest } = f;
  return {
    ...rest,
    startYear: startYear ? Number(startYear) : null,
    facts: facts.filter((x) => x.label.trim() || x.value.trim()),
    socials: { linkedin: linkedin.trim(), github: github.trim() },
  };
}

const URL_RE = /^https?:\/\/\S+$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Your display name is required';
  if (!f.firstName.trim()) e.firstName = 'The hero name is required';
  if (f.email && !EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address';
  if (f.linkedin && !URL_RE.test(f.linkedin.trim())) e.linkedin = 'Must start with https://';
  if (f.github && !URL_RE.test(f.github.trim())) e.github = 'Must start with https://';
  if (f.startYear && !(Number(f.startYear) >= 1950 && Number(f.startYear) <= 2100)) e.startYear = 'Enter a year between 1950 and 2100';
  return e;
}

// Server field paths -> form field names
const fieldName = (path) => ({ 'socials.linkedin': 'linkedin', 'socials.github': 'github' })[path] ?? path.split('.')[0];

export default function ProfilePage() {
  const { refreshStats } = useOutletContext();
  const [saved, setSaved] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(() => {
    setLoadError('');
    api('/admin/profile')
      .then((p) => {
        const f = toForm(p);
        setSaved(f);
        setForm(f);
      })
      .catch((err) => setLoadError(err.message));
  }, []);

  useEffect(load, [load]);

  const dirty = useMemo(() => form && saved && JSON.stringify(form) !== JSON.stringify(saved), [form, saved]);
  const leaveDialog = useUnsavedChanges(Boolean(dirty));

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const save = useCallback(async () => {
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const updated = await api('/admin/profile', { method: 'PUT', body: toPayload(form) });
      const f = toForm(updated);
      setSaved(f);
      setForm(f);
      toast.success('Profile saved. Changes are live on the site.');
      refreshStats();
    } catch (err) {
      if (err.details) setErrors(Object.fromEntries(err.details.map((d) => [fieldName(d.field), d.message])));
      if (err.status !== 401) toast.error(err.message); // 401: the session-expired dialog takes over
    } finally {
      setSaving(false);
    }
  }, [form, refreshStats]);

  // Ctrl/Cmd + S saves
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (dirty && !saving) save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dirty, saving, save]);

  if (loadError) {
    return (
      <div className="adm-card adm-empty">
        <h2>Couldn&apos;t load the profile</h2>
        <p className="adm-muted">{loadError}</p>
        <button type="button" className="adm-btn adm-btn--primary" onClick={load}>
          Try again
        </button>
      </div>
    );
  }
  if (!form) {
    return (
      <div className="adm-center adm-center--inline">
        <span className="adm-spinner" aria-label="Loading profile" />
      </div>
    );
  }

  return (
    <form
      className="adm-stack adm-form"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      noValidate
    >
      <FormSection title="Identity" description="Your name and headline, used in the intro, hero, navbar and finale.">
        <TextField label="Display name" value={form.name} onChange={set('name')} error={errors.name} maxLength={120} hint="e.g. Alex Kumar" required />
        <TextField label="Full name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} maxLength={200} hint="Resume header and quote byline" />
        <TextField label="Hero name" value={form.firstName} onChange={set('firstName')} error={errors.firstName} maxLength={60} hint="The huge red word in the hero (one word works best)" required />
        <TextField label="Logo initial" value={form.initial} onChange={set('initial')} error={errors.initial} maxLength={3} hint="Letter in the red logo square" />
        <TextField label="Role" value={form.role} onChange={set('role')} error={errors.role} maxLength={120} hint="e.g. Full-Stack Developer" />
        <TextField label="Hero badge" value={form.badgeText} onChange={set('badgeText')} error={errors.badgeText} maxLength={20} hint="Small badge before the chips, e.g. CSE" />
        <ListField label="Role line" value={form.roleLine} onChange={set('roleLine')} error={errors.roleLine} hint="Shown under the name: Developer · React · Node.js" full />
        <TextField label="Story starts (year)" type="number" inputMode="numeric" value={form.startYear} onChange={set('startYear')} error={errors.startYear} hint='Shows "2022 – Present" in the hero' />
        <TextField label="Degree" value={form.degree} onChange={set('degree')} error={errors.degree} maxLength={120} hint="e.g. B.Tech CSE" />
        <TextField label="Summary" multiline rows={3} value={form.summary} onChange={set('summary')} error={errors.summary} maxLength={1000} full hint="Two or three lines under the hero name" />
      </FormSection>

      <FormSection title="Hero photo" description="The large portrait on the right of the hero.">
        <ImageUploader
          label="Hero portrait"
          hint="Use a transparent PNG, face lit, dark background. Transparency is kept."
          value={form.heroPhoto}
          onChange={set('heroPhoto')}
        />
        <Toggle
          label="Photo is already edited (black & white / processed)"
          hint="Turn off for a normal colour photo: the site then applies its black & white filter automatically."
          checked={form.heroPhotoProcessed}
          onChange={set('heroPhotoProcessed')}
        />
      </FormSection>

      <FormSection title="About me" description="The Pilot section: portrait card, pull-quote, facts and interests.">
        <ImageUploader
          label="About / profile portrait"
          hint="Used in the opening titles, the “Who's watching?” tile and the About card. A cut-out PNG looks best."
          value={form.aboutPhoto}
          onChange={set('aboutPhoto')}
        />
        <TextField label="Pull-quote" multiline rows={3} value={form.quote} onChange={set('quote')} error={errors.quote} maxLength={1000} full />
        <Repeater
          label="Facts"
          hint="Small fact cards, e.g. Now: B.Tech CSE / University Name"
          value={form.facts}
          onChange={set('facts')}
          max={6}
          addLabel="Add fact"
          columns={[
            { key: 'label', label: 'Label', maxLength: 60 },
            { key: 'value', label: 'Value', maxLength: 120 },
            { key: 'sub', label: 'Detail (optional)', maxLength: 120 },
          ]}
        />
        <ListField label="Interests" value={form.interests} onChange={set('interests')} error={errors.interests} full />
      </FormSection>

      <FormSection title="Contact & links" description="Used by the Let's build buttons, the resume header and the finale.">
        <TextField label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} maxLength={200} />
        <TextField label="Location" value={form.location} onChange={set('location')} error={errors.location} maxLength={120} />
        <TextField label="LinkedIn URL" value={form.linkedin} onChange={set('linkedin')} error={errors.linkedin} placeholder="https://www.linkedin.com/in/…" maxLength={300} />
        <TextField label="GitHub URL" value={form.github} onChange={set('github')} error={errors.github} placeholder="https://github.com/…" maxLength={300} />
      </FormSection>

      <FormSection title="Resume" description="Powers the View / Download Resume buttons. They are hidden while no PDF is set.">
        <FileUploader label="Resume PDF" value={form.resumePdf} onChange={set('resumePdf')} />
      </FormSection>

      <div className={`adm-savebar ${dirty ? 'is-visible' : ''}`} aria-hidden={!dirty}>
        <span>You have unsaved changes</span>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => (setForm(saved), setErrors({}))} disabled={saving} tabIndex={dirty ? 0 : -1}>
          <FiRotateCcw aria-hidden="true" /> Discard
        </button>
        <button type="submit" className="adm-btn adm-btn--primary" disabled={saving} tabIndex={dirty ? 0 : -1}>
          <FiSave aria-hidden="true" /> {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
      {leaveDialog}
    </form>
  );
}
