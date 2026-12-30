"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Send, CheckCircle2 } from "lucide-react";
import { site } from "@/lib/site";
import { trackEvent, getAttribution } from "@/lib/analytics/events";

const schema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email"),
  topic: z.enum(["sales", "support", "partnership", "other"]),
  message: z.string().min(10, "Please add a little more detail"),
});

type FormValues = z.infer<typeof schema>;

const topics: { value: FormValues["topic"]; label: string }[] = [
  { value: "sales", label: "Starting a project" },
  { value: "support", label: "Help with an order" },
  { value: "partnership", label: "Partnership / reseller" },
  { value: "other", label: "Something else" },
];

const field =
  "w-full rounded-xl border border-input bg-white px-4 py-3 text-[15px] text-navy outline-none transition-colors placeholder:text-muted-foreground focus:border-violet focus:ring-2 focus:ring-violet/20";

export function ContactForm({ order, about }: { order?: string; about?: string }) {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      topic: "sales",
      message: order
        ? `I would like to order: ${order}\n\nMy website or business: \nAnything we should know: `
        : about ? `Please tell me when this is available: ${about}\n\n` : "",
    },
  });

  const onSubmit = (values: FormValues) => {
    // No backend wired in Phase 1 — compose the message into the visitor's
    // own email client (a real, working path) and record the lead event.
    const attribution = getAttribution();
    const refLine = attribution.utm_source
      ? `\n\n— (ref: ${attribution.utm_source}/${attribution.utm_campaign ?? ""})`
      : "";
    const subject = order ? `Start50 order request: ${order} — ${values.name}` : `Start50 enquiry: ${values.topic} — ${values.name}`;
    const body = `${values.message}\n\nFrom: ${values.name} <${values.email}>${refLine}`;
    trackEvent("generate_lead", { topic: values.topic });
    window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-border bg-white p-8 text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-violet/10 text-violet">
          <CheckCircle2 className="size-6" />
        </span>
        <h3 className="mt-4 text-xl text-navy">Your message is ready to send</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          We&apos;ve opened your email app with the details filled in — just hit send and we&apos;ll get
          back to you. Prefer email directly?{" "}
          <a href={`mailto:${site.contactEmail}`} className="font-semibold text-violet hover:underline">
            {site.contactEmail}
          </a>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-navy">
            Your name
          </label>
          <input id="name" className={field} placeholder="Alex Tan" {...register("name")} />
          {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy">
            Email
          </label>
          <input id="email" type="email" className={field} placeholder="you@business.com" {...register("email")} />
          {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="topic" className="mb-1.5 block text-sm font-medium text-navy">
          What&apos;s this about?
        </label>
        <select id="topic" className={field} {...register("topic")}>
          {topics.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-navy">
          Message
        </label>
        <textarea
          id="message"
          rows={5}
          className={field}
          placeholder="Tell us a little about your business or question…"
          {...register("message")}
        />
        {errors.message && <p className="mt-1 text-xs text-destructive">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-8 text-base font-semibold text-navy transition-all hover:brightness-105 disabled:opacity-60 sm:w-auto"
      >
        <Send className="size-4" /> Send message
      </button>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Mail className="size-3.5" /> Opens your email app · we never share your details.
      </p>
    </form>
  );
}
