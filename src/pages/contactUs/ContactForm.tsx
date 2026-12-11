
import emailjs from "@emailjs/browser";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";

const SERVICE_ID = process.env.REACT_APP_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = process.env.REACT_APP_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = process.env.REACT_APP_EMAILJS_PUBLIC_KEY;

const SUBJECTS = [
  { value: "firma", label: "Firma" },
  { value: "privatpersoner", label: "Privat" },
  { value: "wedding", label: "Bryllupsfotografering" },
  { value: "Boligfotografering", label: "Boligfotografering" },
  { value: "KONTAKT", label: "Bestilling av tidsskriftet KONTAKT" },
  { value: "other", label: "Annet" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidSubject = (value: string) =>
  SUBJECTS.some((subject) => subject.value === value);

type ContactFormData = {
  name: string;
  subject: string;
  message: string;
  email: string;
  website: string;
};

function ContactForm() {
  const [feedback, setFeedback] = useState("");
  const [searchParams] = useSearchParams();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    defaultValues: {
      name: "",
      subject: "",
      message: "",
      email: "",
      website: "",
    },
  });

  const subject = searchParams.get("subject");
  const issue = searchParams.get("issue");
  const isMagazine = watch("subject") === "KONTAKT";

  useEffect(() => {
    if (subject && isValidSubject(subject)) {
      setValue("subject", subject);
    }

    if (
      subject === "KONTAKT" &&
      issue &&
      /^\d{1,4}$/.test(issue) &&
      Number(issue) > 0 &&
      !getValues("message")
    ) {
      setValue(
        "message",
        `Ønsker å kjøpe KONTAKT ${issue.padStart(2, "0")}`
      );
    }
  }, [subject, issue, setValue, getValues]);

  async function sendEmail(data: ContactFormData) {
    setFeedback("");

    if (data.website) {
      setFeedback("Meldingen kunne ikke sendes.");
      return;
    }

    if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
      setFeedback("Kontaktskjemaet er midlertidig utilgjengelig.");
      return;
    }

    try {
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          name: data.name.trim(),
          subject: data.subject,
          message: data.message.trim(),
          email: data.email.trim(),
        },
        {
          publicKey: PUBLIC_KEY,
          blockHeadless: true,
          limitRate: {
            id: "contact-form",
            throttle: 30000,
          },
        }
      );

      reset();
      setFeedback(
        "E-posten er sendt. Beregn 3–4 arbeidsdager før du får svar."
      );
    } catch {
      setFeedback(
        "Meldingen kunne ikke sendes. Vent litt før du prøver igjen."
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit(sendEmail)}
      className="contact-form"
      aria-busy={isSubmitting}
      noValidate
    >
      <div className="container">
        <div className="row">
          <label htmlFor="name" className="label-field">
            Navn
          </label>

          <input
            id="name"
            type="text"
            autoComplete="name"
            className="input-field"
            required
            maxLength={100}
            aria-invalid={!!errors.name}
            aria-describedby="name-error"
            {...register("name", {
              required: "Oppgi navnet ditt.",
              maxLength: 100,
              validate: (v) => !!v.trim() || "Oppgi navnet ditt.",
            })}
          />

          <small id="name-error" className="form-error">
            {errors.name?.message}
          </small>
        </div>

        <div className="row">
          <label htmlFor="subject" className="label-field">
            Emne
          </label>

          <select
            id="subject"
            className="input-field"
            required
            aria-invalid={!!errors.subject}
            aria-describedby="subject-error"
            {...register("subject", {
              validate: (v) =>
                isValidSubject(v) || "Velg et gyldig emne.",
            })}
          >
            <option value="" disabled>
              Velg et emne
            </option>

            {SUBJECTS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <small id="subject-error" className="form-error">
            {errors.subject?.message}
          </small>
        </div>

        <div className="row">
          <label htmlFor="message" className="label-field">
            Melding
          </label>

          <textarea
            id="message"
            rows={3}
            className="input-field"
            placeholder="Skriv litt om hva du lurer på."
            required
            maxLength={5000}
            aria-invalid={!!errors.message}
            aria-describedby={
              isMagazine
                ? "message-error magazine-hint"
                : "message-error"
            }
            {...register("message", {
              required: "Skriv en melding.",
              maxLength: 5000,
              validate: (v) => !!v.trim() || "Skriv en melding.",
            })}
          />

          {isMagazine && (
            <small id="magazine-hint" className="form-hint">
              Husk å skrive din adresse og telefonnummer for at vi
              skal kunne sende med Helthjem. Du får Vipps-krav fra
              oss når pakken er sendt.
            </small>
          )}

          <small id="message-error" className="form-error">
            {errors.message?.message}
          </small>
        </div>

        <div className="row">
          <label htmlFor="email" className="label-field">
            Din e-post
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            className="input-field"
            required
            maxLength={254}
            aria-invalid={!!errors.email}
            aria-describedby="email-error"
            {...register("email", {
              required: "Oppgi e-postadressen din.",
              maxLength: 254,
              validate: (v) =>
                EMAIL_PATTERN.test(v.trim()) ||
                "Oppgi en gyldig e-postadresse.",
            })}
          />

          <small id="email-error" className="form-error">
            {errors.email?.message}
          </small>
        </div>

        {/* Honeypot */}
        <div hidden>
          <label htmlFor="website">La feltet stå tomt</label>
          <input
            id="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        <div className="row">
          <button
            type="submit"
            disabled={isSubmitting}
            className="form-submit-btn"
          >
            {isSubmitting ? "Sender e-post..." : "Send e-post"}
          </button>
        </div>

        <div className="row">
          <p className="form-success-error" role="status">
            {feedback}
          </p>
        </div>
      </div>
    </form>
  );
}

export default ContactForm;
