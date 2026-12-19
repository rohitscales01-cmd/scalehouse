import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
} from 'lucide-react';
import { DualLayerHeadline } from './DualLayerHeadline';

const RECIPIENT_EMAIL = 'rohitscales01@gmail.com';

interface FormState {
  nameAndBrand: string;
  websiteOrSocial: string;
  workEmail: string;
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
  websiteOrSocial: '',
  workEmail: '',
  bottleneck: '',
  companyFax: '',
};

function buildMailtoHref(values: FormState): string {
  const subject = `New Scalehouse Application — ${values.nameAndBrand.trim()}`;
  const body = [
    'Hi Scalehouse team,',
    '',
    `Name & Brand: ${values.nameAndBrand.trim()}`,
    `Website / Instagram: ${values.websiteOrSocial.trim()}`,
    `Work Email: ${values.workEmail.trim()}`,
    '',
    'Biggest Growth Bottleneck:',
    values.bottleneck.trim(),
  ].join('\n');

  return `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function buildPlainTextSummary(values: FormState): string {
  return [
    `Name & Brand: ${values.nameAndBrand.trim()}`,
    `Website / Instagram: ${values.websiteOrSocial.trim()}`,
    `Work Email: ${values.workEmail.trim()}`,
    '',
    'Biggest Growth Bottleneck:',
    values.bottleneck.trim(),
  ].join('\n');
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
      nextErrors.nameAndBrand = 'Please enter your name and brand name.';
    }

    if (!values.websiteOrSocial.trim()) {
      nextErrors.websiteOrSocial = 'Please share your website or Instagram URL.';
    }

    const emailTrimmed = values.workEmail.trim();
    if (!emailTrimmed) {
      nextErrors.workEmail = 'Work email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.workEmail = 'Enter a valid email address (e.g. founder@brand.com).';
    }

    if (!values.bottleneck.trim() || values.bottleneck.trim().length < 10) {
      nextErrors.bottleneck =
        'Briefly describe your primary growth bottleneck (at least 10 characters).';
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
          websiteOrSocial: form.websiteOrSocial,
          workEmail: form.workEmail,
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
    'w-full bg-[#F3F7F4] border rounded-xl px-4 py-3 text-[#0F3D19] text-sm md:text-base placeholder:text-[#2A3F2E]/45 transition-colors duration-150 focus:outline-none focus:border-[#16A34A] focus:bg-white disabled:opacity-60';

  return (
    <section
      id="apply"
      className="reveal-section bg-[#F7FAF8] text-[#2A3F2E] py-24 md:py-32 px-6"
    >
      <div className="max-w-5xl mx-auto bg-white border border-[#0F3D19]/12 rounded-3xl p-8 md:p-14 shadow-[0_18px_48px_rgba(15,61,25,0.06)]">
        {/* Featured Philosophy Quote Banner */}
        <div className="pb-10 md:pb-12 border-b border-[#0F3D19]/10 text-center">
          <blockquote className="text-3xl md:text-5xl font-bold tracking-tight text-[#0F3D19]">
            &ldquo;Grow or{' '}
            <span className="text-[#16A34A] underline decoration-[#16A34A]/40 decoration-2 underline-offset-8">
              die.
            </span>
            &rdquo;
          </blockquote>
          <cite className="block not-italic font-mono text-xs font-medium tracking-[0.2em] text-[#16A34A] uppercase mt-4">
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
            topText="Ready to scale your brand?"
            scriptText="APPLY NOW"
          />
        </div>

        {/* Minimal Application Form or Confirmation */}
        {submission ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-10 max-w-2xl mx-auto bg-[#F3F7F4] border border-[#16A34A]/30 rounded-2xl p-8 md:p-10 text-center"
          >
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#16A34A]/15 text-[#16A34A] mb-5">
              {submission.mode === 'sent' ? (
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Mail className="w-6 h-6" aria-hidden="true" />
              )}
            </div>

            {submission.mode === 'sent' ? (
              <>
                <h3 className="text-2xl font-bold tracking-tight text-[#0F3D19]">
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
                  . Both partners will reply to{' '}
                  <span className="text-[#0F3D19] font-semibold">
                    {submission.data.workEmail}
                  </span>{' '}
                  within 24 hours.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-2xl font-bold tracking-tight text-[#0F3D19]">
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
                    className="inline-flex items-center gap-2 bg-[#0F3D19] text-white font-semibold text-sm rounded-full px-6 py-3 hover:bg-[#16A34A] transition-colors duration-200 whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Send via Email App</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyDetails}
                    className="inline-flex items-center gap-2 bg-white text-[#0F3D19] border border-[#0F3D19]/20 font-medium text-sm rounded-full px-5 py-3 hover:border-[#16A34A] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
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

            <div className="mt-6 pt-6 border-t border-[#0F3D19]/10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-[#2A3F2E]">
              <span>SITE: {submission.data.websiteOrSocial}</span>
            </div>
            <div className="mt-8">
              <button
                type="button"
                onClick={handleReset}
                className="text-sm font-semibold text-[#16A34A] hover:text-[#0F3D19] transition-colors duration-150 underline underline-offset-4 cursor-pointer"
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
              {/* Your Name & Brand Name */}
              <div>
                <label
                  htmlFor="nameAndBrand"
                  className="block text-xs font-mono font-medium uppercase tracking-[0.12em] text-[#2A3F2E] mb-2"
                >
                  Your Name &amp; Brand Name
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

              {/* Website / Instagram URL */}
              <div>
                <label
                  htmlFor="websiteOrSocial"
                  className="block text-xs font-mono font-medium uppercase tracking-[0.12em] text-[#2A3F2E] mb-2"
                >
                  Website / Instagram URL
                </label>
                <input
                  id="websiteOrSocial"
                  name="websiteOrSocial"
                  type="text"
                  disabled={isSubmitting}
                  value={form.websiteOrSocial}
                  onChange={(e) => handleChange('websiteOrSocial', e.target.value)}
                  placeholder="northboundgoods.com or @northbound"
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
            </div>

            {/* Work Email */}
            <div>
              <label
                htmlFor="workEmail"
                className="block text-xs font-mono font-medium uppercase tracking-[0.12em] text-[#2A3F2E] mb-2"
              >
                Work Email
              </label>
              <input
                id="workEmail"
                name="workEmail"
                type="email"
                disabled={isSubmitting}
                value={form.workEmail}
                onChange={(e) => handleChange('workEmail', e.target.value)}
                placeholder="alex@northboundgoods.com"
                aria-invalid={Boolean(errors.workEmail)}
                className={`${inputBaseClass} ${
                  errors.workEmail ? 'border-[#DC2626]' : 'border-[#0F3D19]/15'
                }`}
              />
              {errors.workEmail && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.workEmail}</span>
                </p>
              )}
            </div>

            {/* Biggest Growth Bottleneck */}
            <div>
              <label
                htmlFor="bottleneck"
                className="block text-xs font-mono font-medium uppercase tracking-[0.12em] text-[#2A3F2E] mb-2"
              >
                Biggest Growth Bottleneck
              </label>
              <textarea
                id="bottleneck"
                name="bottleneck"
                rows={4}
                disabled={isSubmitting}
                value={form.bottleneck}
                onChange={(e) => handleChange('bottleneck', e.target.value)}
                placeholder="Tell us what is holding back profitable scale right now (creative fatigue, rising CAC, landing page conversion, attribution)..."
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
                className="group w-full bg-[#0F3D19] text-white font-semibold text-base rounded-full py-3.5 px-6 inline-flex items-center justify-center gap-2 hover:bg-[#16A34A] transition-colors duration-200 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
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
