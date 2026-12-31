import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Loader2,
  Mail,
} from 'lucide-react';
import { DualLayerHeadline } from './DualLayerHeadline';

const RECIPIENT_EMAIL = 'rohitchaudhari09091@gmail.com';

const BUSINESS_CATEGORIES = [
  'Brand / E-Commerce',
  'Real Estate',
  'Wholesale Supplier / B2B',
  'Other High-Ticket Business',
] as const;

const PRIMARY_GOALS = [
  'Scale Brand Sales & Orders',
  'Generate High-Ticket Qualified Leads',
] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s().-]{6,22}$/;

interface FormState {
  nameAndBrand: string;
  businessCategory: string;
  primaryGoal: string;
  websiteOrSocial: string;
  contactInfo: string;
  bottleneck: string;
  companyFax: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

interface SubmissionResult {
  mode: 'sent' | 'manual';
  data: FormState;
}

const INITIAL_FORM: FormState = {
  nameAndBrand: '',
  businessCategory: '',
  primaryGoal: PRIMARY_GOALS[0],
  websiteOrSocial: '',
  contactInfo: '',
  bottleneck: '',
  companyFax: '',
};

function buildPlainTextSummary(values: FormState): string {
  return [
    `Name & Company / Brand: ${values.nameAndBrand.trim()}`,
    `Business Category: ${values.businessCategory}`,
    `Primary Goal: ${values.primaryGoal}`,
    `Website / Instagram / Page: ${values.websiteOrSocial.trim()}`,
    `Work Email / WhatsApp: ${values.contactInfo.trim()}`,
    '',
    'Current Bottleneck:',
    values.bottleneck.trim(),
  ].join('\n');
}

function buildMailtoHref(values: FormState): string {
  const subject = `New Scalehouse Application — ${values.nameAndBrand.trim()}`;
  const body = `Hi Scalehouse team,\n\n${buildPlainTextSummary(values)}`;
  return `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const ApplicationSection: React.FC = () => {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<SubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const validate = (values: FormState): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!values.nameAndBrand.trim()) {
      nextErrors.nameAndBrand = 'Please enter your name and company or brand name.';
    }

    if (!values.businessCategory) {
      nextErrors.businessCategory = 'Please select your business category.';
    }

    if (!values.primaryGoal) {
      nextErrors.primaryGoal = 'Please select your primary goal.';
    }

    if (!values.websiteOrSocial.trim()) {
      nextErrors.websiteOrSocial = 'Please share your website, Instagram, or page link.';
    }

    const contactTrimmed = values.contactInfo.trim();
    if (!contactTrimmed) {
      nextErrors.contactInfo = 'Work email or WhatsApp number is required.';
    } else if (!EMAIL_REGEX.test(contactTrimmed) && !PHONE_REGEX.test(contactTrimmed)) {
      nextErrors.contactInfo =
        'Enter a valid email address or WhatsApp phone number.';
    }

    if (!values.bottleneck.trim() || values.bottleneck.trim().length < 10) {
      nextErrors.bottleneck =
        'Briefly describe your current bottleneck (at least 10 characters).';
    }

    return nextErrors;
  };

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (submitError) {
      setSubmitError(null);
    }
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setErrors({});

    try {
      const response = await fetch('/api/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nameAndBrand: form.nameAndBrand,
          businessCategory: form.businessCategory,
          primaryGoal: form.primaryGoal,
          websiteOrSocial: form.websiteOrSocial,
          contactInfo: form.contactInfo,
          bottleneck: form.bottleneck,
          companyFax: form.companyFax,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        delivered?: boolean;
        configured?: boolean;
        error?: string;
      } | null;

      if (response.ok && data?.ok) {
        setSubmission({ mode: 'sent', data: { ...form } });
        return;
      }

      if (response.status === 503 && data?.configured === false) {
        setSubmission({ mode: 'manual', data: { ...form } });
        return;
      }

      setSubmitError(
        data?.error ||
          'Something went wrong sending your application. Please try again or email us directly.'
      );
    } catch {
      setSubmitError(
        'Network error while sending your application. Please try again or send it via your email app.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyDetails = async () => {
    if (!submission) return;
    try {
      await navigator.clipboard.writeText(buildPlainTextSummary(submission.data));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitError(null);
    setSubmission(null);
    setCopied(false);
  };

  const inputBaseClass =
    'w-full bg-[#F3F7F4] border rounded-xl px-4 py-3 text-[#0F3D19] text-sm md:text-base placeholder:text-[#2A3F2E]/45 transition-colors duration-150 focus:outline-none focus:border-[#F97316] focus:bg-white disabled:opacity-60';

  const labelBaseClass =
    'block text-[11px] font-mono font-medium uppercase tracking-[0.18em] text-[#2A3F2E] mb-2';

  return (
    <section
      id="apply"
      className="reveal-section bg-[#F7FAF8] text-[#2A3F2E] py-24 md:py-32 px-6"
    >
      <div className="max-w-5xl mx-auto bg-white border border-[#0F3D19]/12 rounded-3xl p-8 md:p-14 shadow-[0_18px_48px_rgba(15,61,25,0.06)]">
        {/* Featured Philosophy Quote Banner */}
        <div className="pb-10 md:pb-12 border-b border-[#0F3D19]/10 text-center">
          <blockquote className="font-sans text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#0F3D19]">
            &ldquo;Grow or{' '}
            <span className="text-[#EA580C] underline decoration-[#F97316]/45 decoration-2 underline-offset-8">
              die.
            </span>
            &rdquo;
          </blockquote>
          <cite className="block not-italic font-mono text-[11px] font-medium tracking-[0.22em] text-[#15803D] uppercase mt-5">
            — PHIL KNIGHT
          </cite>
        </div>

        {/* Application Header */}
        <div className="pt-10 md:pt-12 flex flex-col items-center text-center">
          <DualLayerHeadline
            as="h2"
            size="section"
            align="center"
            variant="light"
            topText="Ready to scale?"
            scriptText="APPLY NOW"
          />
          <p className="max-w-lg mt-6 font-sans font-normal text-sm md:text-base leading-relaxed text-[#2A3F2E]">
            Tell us what you sell and where you want to go. Rohit Chaudhari
            reviews every brand and high-ticket inquiry directly.
          </p>
        </div>

        {/* Minimal Application Form or Confirmation */}
        {submission ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-10 max-w-2xl mx-auto bg-[#F3F7F4] border border-[#15803D]/30 rounded-2xl p-8 md:p-10 text-center"
          >
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#15803D]/15 text-[#15803D] mb-5">
              {submission.mode === 'sent' ? (
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Mail className="w-6 h-6" aria-hidden="true" />
              )}
            </div>

            {submission.mode === 'sent' ? (
              <>
                <h3 className="text-2xl font-semibold tracking-tight text-[#0F3D19]">
                  Application received
                </h3>
                <p className="mt-3 text-sm md:text-base text-[#2A3F2E] leading-relaxed">
                  Thanks,{' '}
                  <span className="text-[#0F3D19] font-semibold">
                    {submission.data.nameAndBrand}
                  </span>
                  . Your application has been sent to{' '}
                  <span className="text-[#0F3D19] font-semibold">
                    {RECIPIENT_EMAIL}
                  </span>
                  . Rohit Chaudhari will reply to{' '}
                  <span className="text-[#0F3D19] font-semibold">
                    {submission.data.contactInfo}
                  </span>{' '}
                  within 24 hours.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-2xl font-semibold tracking-tight text-[#0F3D19]">
                  One quick step to send
                </h3>
                <p className="mt-3 text-sm md:text-base text-[#2A3F2E] leading-relaxed">
                  Automatic email sending isn&apos;t connected yet. Click below to
                  send your pre-filled application directly to{' '}
                  <span className="text-[#0F3D19] font-semibold">
                    {RECIPIENT_EMAIL}
                  </span>
                  .
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={buildMailtoHref(submission.data)}
                    className="inline-flex items-center gap-2 bg-[#F97316] text-white font-semibold text-sm rounded-full px-6 py-3 hover:bg-[#EA580C] transition-colors duration-200 whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Send via Email App</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyDetails}
                    className="inline-flex items-center gap-2 bg-white text-[#0F3D19] border border-[#0F3D19]/20 font-medium text-sm rounded-full px-5 py-3 hover:border-[#15803D] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Details</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            <div className="mt-6 pt-6 border-t border-[#0F3D19]/10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-mono text-[#2A3F2E]">
              <span>{submission.data.businessCategory}</span>
              <span aria-hidden="true">·</span>
              <span>{submission.data.primaryGoal}</span>
              <span aria-hidden="true">·</span>
              <span>{submission.data.websiteOrSocial}</span>
            </div>
            <div className="mt-8">
              <button
                type="button"
                onClick={handleReset}
                className="text-sm font-semibold text-[#15803D] hover:text-[#0F3D19] transition-colors duration-150 underline underline-offset-4 cursor-pointer"
              >
                Submit another inquiry
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-10 max-w-2xl mx-auto space-y-5"
          >
            {/* Hidden spam honeypot */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="companyFax">Leave this field blank</label>
              <input
                id="companyFax"
                name="companyFax"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.companyFax}
                onChange={(e) => handleChange('companyFax', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Your Name & Company / Brand Name */}
              <div>
                <label htmlFor="nameAndBrand" className={labelBaseClass}>
                  Your Name &amp; Company / Brand Name
                </label>
                <input
                  id="nameAndBrand"
                  name="nameAndBrand"
                  type="text"
                  disabled={isSubmitting}
                  value={form.nameAndBrand}
                  onChange={(e) => handleChange('nameAndBrand', e.target.value)}
                  placeholder="Alex Rivera — Northbound Goods"
                  aria-invalid={Boolean(errors.nameAndBrand)}
                  className={`${inputBaseClass} ${
                    errors.nameAndBrand ? 'border-[#DC2626]' : 'border-[#0F3D19]/15'
                  }`}
                />
                {errors.nameAndBrand && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.nameAndBrand}</span>
                  </p>
                )}
              </div>

              {/* Business Category */}
              <div>
                <label htmlFor="businessCategory" className={labelBaseClass}>
                  Business Category
                </label>
                <div className="relative">
                  <select
                    id="businessCategory"
                    name="businessCategory"
                    disabled={isSubmitting}
                    value={form.businessCategory}
                    onChange={(e) => handleChange('businessCategory', e.target.value)}
                    aria-invalid={Boolean(errors.businessCategory)}
                    className={`${inputBaseClass} appearance-none pr-10 cursor-pointer ${
                      form.businessCategory ? 'text-[#0F3D19]' : 'text-[#2A3F2E]/50'
                    } ${errors.businessCategory ? 'border-[#DC2626]' : 'border-[#0F3D19]/15'}`}
                  >
                    <option value="" disabled className="bg-white text-[#2A3F2E]/60">
                      Select business category
                    </option>
                    {BUSINESS_CATEGORIES.map((category) => (
                      <option
                        key={category}
                        value={category}
                        className="bg-white text-[#0F3D19]"
                      >
                        {category}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none w-4 h-4 text-[#2A3F2E] absolute right-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
                {errors.businessCategory && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.businessCategory}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Primary Goal (Toggle Pills) */}
            <div>
              <span className={labelBaseClass}>Primary Goal</span>
              <div
                role="radiogroup"
                aria-label="Primary Goal"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {PRIMARY_GOALS.map((goal) => {
                  const isActive = form.primaryGoal === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      disabled={isSubmitting}
                      onClick={() => handleChange('primaryGoal', goal)}
                      className={`text-sm font-medium rounded-xl px-4 py-3 border text-left transition-all duration-150 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                        isActive
                          ? 'bg-[#F97316] text-white border-[#F97316] shadow-[0_6px_18px_rgba(249,115,22,0.22)]'
                          : 'bg-[#F3F7F4] text-[#0F3D19] border-[#0F3D19]/15 hover:border-[#F97316]/50 hover:bg-white'
                      }`}
                    >
                      {goal}
                    </button>
                  );
                })}
              </div>
              {errors.primaryGoal && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.primaryGoal}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Website / Instagram / Page Link */}
              <div>
                <label htmlFor="websiteOrSocial" className={labelBaseClass}>
                  Website / Instagram / Page Link
                </label>
                <input
                  id="websiteOrSocial"
                  name="websiteOrSocial"
                  type="text"
                  disabled={isSubmitting}
                  value={form.websiteOrSocial}
                  onChange={(e) => handleChange('websiteOrSocial', e.target.value)}
                  placeholder="yourbrand.com or @handle"
                  aria-invalid={Boolean(errors.websiteOrSocial)}
                  className={`${inputBaseClass} ${
                    errors.websiteOrSocial ? 'border-[#DC2626]' : 'border-[#0F3D19]/15'
                  }`}
                />
                {errors.websiteOrSocial && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.websiteOrSocial}</span>
                  </p>
                )}
              </div>

              {/* Work Email / WhatsApp Number */}
              <div>
                <label htmlFor="contactInfo" className={labelBaseClass}>
                  Work Email / WhatsApp Number
                </label>
                <input
                  id="contactInfo"
                  name="contactInfo"
                  type="text"
                  disabled={isSubmitting}
                  value={form.contactInfo}
                  onChange={(e) => handleChange('contactInfo', e.target.value)}
                  placeholder="name@company.com or +91 98765 43210"
                  aria-invalid={Boolean(errors.contactInfo)}
                  className={`${inputBaseClass} ${
                    errors.contactInfo ? 'border-[#DC2626]' : 'border-[#0F3D19]/15'
                  }`}
                />
                {errors.contactInfo && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.contactInfo}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Current Bottleneck */}
            <div>
              <label htmlFor="bottleneck" className={labelBaseClass}>
                Current Bottleneck
              </label>
              <textarea
                id="bottleneck"
                name="bottleneck"
                rows={4}
                disabled={isSubmitting}
                value={form.bottleneck}
                onChange={(e) => handleChange('bottleneck', e.target.value)}
                placeholder="Tell us what is holding back profitable orders or qualified leads right now..."
                aria-invalid={Boolean(errors.bottleneck)}
                className={`${inputBaseClass} resize-y min-h-[112px] ${
                  errors.bottleneck ? 'border-[#DC2626]' : 'border-[#0F3D19]/15'
                }`}
              />
              {errors.bottleneck && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.bottleneck}</span>
                </p>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3 text-sm text-[#991B1B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <span className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </span>
                <a
                  href={buildMailtoHref(form)}
                  className="font-semibold underline underline-offset-4 whitespace-nowrap hover:text-[#7F1D1D]"
                >
                  Email directly →
                </a>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="group w-full bg-[#F97316] text-white font-semibold text-base rounded-full py-3.5 px-6 inline-flex items-center justify-center gap-2 hover:bg-[#EA580C] transition-colors duration-200 cursor-pointer shadow-[0_10px_28px_rgba(249,115,22,0.22)] disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Sending Application...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Application</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
