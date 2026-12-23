import { useState, useEffect, useRef } from 'react';
import emailjs from '@emailjs/browser';
import { Send, ShieldCheck } from 'lucide-react';
import { useToast } from './ui/Toast';

const EMAILJS_SERVICE_ID = 'emailjs_forms';
const EMAILJS_TEMPLATE_ID = 'template_s7fqr6b';
const EMAILJS_PUBLIC_KEY = '31JqmeM3-S02DDXwh';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', company: '', message: '' });
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ready, setReady] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { showToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaVerified) {
      showToast('Por favor, verifique que no es un robot', 'error');
      return;
    }
    if (!formRef.current) {
      showToast('No se pudo procesar el formulario. Intente nuevamente.', 'error');
      return;
    }
    setIsSubmitting(true);
    emailjs
      .sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, formRef.current, {
        publicKey: EMAILJS_PUBLIC_KEY,
      })
      .then(() => {
        showToast('¡Mensaje enviado con éxito! Nos pondremos en contacto pronto.', 'success');
        setFormData({ name: '', email: '', company: '', message: '' });
        formRef.current?.reset();
        setCaptchaVerified(false);
      })
      .catch((error: unknown) => {
        console.error('EmailJS error:', error);
        showToast('Hubo un problema al enviar el mensaje. Intente nuevamente.', 'error');
      })
      .finally(() => setIsSubmitting(false));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // The form is visible before React takes over: keep what was already typed.
  // Until then the button is off, or the browser would send the form by itself
  // and leave the visitor's data in the address bar.
  useEffect(() => {
    const form = formRef.current;
    if (form) {
      const typed = new FormData(form);
      const get = (k: string) => String(typed.get(k) ?? '');
      setFormData({ name: get('name'), email: get('email'), company: get('company'), message: get('message') });
      setCaptchaVerified(!!form.querySelector<HTMLInputElement>('input[type="checkbox"]')?.checked);
    }
    setReady(true);
  }, []);

  return (
    <section id="contacto" className="section" style={{ background: 'var(--ink-50)' }}>
      <div className="wrap">
        <h2 className="display-3 text-navy-900 mb-8 md:mb-12">
          Hablemos de su <em className="underline-hand-blue">proyecto.</em>
        </h2>

        {/* Form left, map right (stacked on mobile). Contact details live in the footer,
            reviews below "Nuestro objetivo". */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-stretch">
          <div className="min-w-0">
            <form ref={formRef} onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
                <div>
                  <label htmlFor="name" className="field-label">
                    Nombre
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="field-input"
                    placeholder="Su nombre completo"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="field-label">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="field-input"
                    placeholder="su.email@ejemplo.com"
                  />
                </div>
              </div>

              <div className="mb-8">
                <label htmlFor="company" className="field-label">
                  Empresa
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="field-input"
                  placeholder="Nombre de su empresa"
                />
              </div>

              <div className="mb-8">
                <label htmlFor="message" className="field-label">
                  Mensaje
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="field-input field-textarea"
                  placeholder="Tipo de equipo, urgencia, detalles…"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                <label className="inline-flex items-center min-h-[44px] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={captchaVerified}
                    onChange={() => setCaptchaVerified(true)}
                  />
                  <div className="relative w-11 h-6 flex-shrink-0 bg-ink-300 rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-navy-600 peer-focus-visible:ring-offset-2 peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:border-ink-200 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-800" />
                  <div className="flex items-center ml-3 gap-2 text-ink-500">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-sm">No soy un robot</span>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={!ready || isSubmitting}
                  className={`btn btn-primary w-full sm:w-auto ${isSubmitting ? 'opacity-60 cursor-wait' : ''}`}
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Enviando...' : 'Enviar mensaje'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Map: as tall as the form on desktop, fixed height when stacked. */}
          <div className="min-w-0 h-[340px] lg:h-auto lg:min-h-[420px] border-2 border-navy-800 overflow-hidden">
            <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.0162398078064!2d-58.4197444!3d-34.6542928!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccb085f68e3af%3A0x9d865f5bb08652ec!2sBalanceo%20Din%C3%A1mico%20Baltec%20SRL!5e0!3m2!1ses-419!2sar!4v1756749815894!5m2!1ses-419!2sar&z=16"
            width="100%"
            height="100%"
            className="block w-full h-full"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Ubicación de Balanceo Dinámico Baltec SRL"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
