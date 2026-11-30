import Link from 'next/link';

// Text-message consent for any form that takes a phone number (carrier A2P
// 10DLC rules). Always optional and never pre-checked: agreeing to texts can't
// be a condition of sending the form or of buying anything. The wording
// matches the SMS campaign registered with Dialpad.
const words = {
  en: {
    agree: 'Optional: I agree to receive text messages from Los Reyes Tires about my quotes, purchases, payments, vehicle service and occasional offers.',
    terms: 'Up to 10 messages per month. Message and data rates may apply. Reply STOP to opt out or HELP for help. Agreeing is not a condition of purchase. See our',
    privacy: 'Privacy Policy',
    and: 'and',
    messaging: 'Messaging Terms',
  },
  es: {
    agree: 'Opcional: Acepto recibir mensajes de texto de Los Reyes Tires sobre mis cotizaciones, compras, pagos, servicio de mi vehículo y ofertas ocasionales.',
    terms: 'Hasta 10 mensajes al mes. Pueden aplicar tarifas de mensajes y datos. Responda ALTO o STOP para cancelar, AYUDA o HELP para ayuda. Aceptar no es condición de compra. Vea nuestra',
    privacy: 'Política de Privacidad',
    and: 'y',
    messaging: 'Términos de Mensajes',
  },
} as const;

export function SmsConsent({
  id,
  name = 'smsConsent',
  lang = 'en',
  tone = 'light',
  checked,
  onChange,
}: {
  id: string;
  name?: string;
  lang?: 'en' | 'es';
  /** dark: on the hero's dark card; light: on a white form. */
  tone?: 'light' | 'dark';
  /** Controlled when given; otherwise read it from the form data (name). */
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  const w = words[lang];
  const muted = tone === 'dark' ? 'text-sand-200/70' : 'text-neutral-600';
  const link = tone === 'dark' ? 'text-sand-50 underline underline-offset-2 hover:text-white' : 'text-neutral-900 underline underline-offset-2 hover:text-red-700';
  return (
    <div className="flex items-start gap-2.5 text-left">
      <input
        id={id}
        name={name}
        type="checkbox"
        value="yes"
        {...(checked !== undefined ? { checked, onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange?.(e.target.checked) } : { defaultChecked: false })}
        className="mt-[3px] h-4 w-4 flex-none cursor-pointer accent-red-600"
      />
      <label htmlFor={id} className={`cursor-pointer text-xs leading-relaxed ${muted}`}>
        <span className={tone === 'dark' ? 'text-sand-100' : 'text-neutral-800'}>{w.agree}</span> {w.terms}{' '}
        <Link href="/privacy" className={link} target="_blank">{w.privacy}</Link> {w.and}{' '}
        <Link href="/messaging-terms" className={link} target="_blank">{w.messaging}</Link>.
      </label>
    </div>
  );
}

/** The line the shop sees on a form's request: whether they agreed to texts. */
export function smsLine(form: FormData, name = 'smsConsent'): string {
  return form.get(name) === 'yes' ? 'Text messages: agreed to receive texts (checked the box on the form).' : 'Text messages: did not agree to texts.';
}
