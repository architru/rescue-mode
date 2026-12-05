import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Phone, ShieldAlert, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const EmergencyHelpPage: React.FC = () => {
  const { emergencyResources, contacts } = useApp();

  const handleDial = (phone: string) => {
    const cleaned = phone.replace(/[^+\d]/g, '');
    if (cleaned) {
      window.location.href = `tel:${cleaned}`;
    }
  };

  return (
    <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-6">
      <header className="p-5 rounded-3xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/60 space-y-2">
        <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
          <ShieldAlert className="w-6 h-6 shrink-0" />
          <h1 className="text-xl sm:text-2xl font-bold">Emergency Help</h1>
        </div>
        <p className="text-xs sm:text-sm text-rose-900/90 dark:text-rose-200/90 leading-relaxed">
          If you are in immediate danger or experiencing a medical or safety crisis, please contact local emergency
          services or a nearby trusted person right away. This screen works offline and does not require the AI backend.
        </p>
      </header>

      <section className="p-5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[#202832] dark:text-[#F9FAFB]">
          <AlertCircle className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
          <span>Immediate Real-World Steps</span>
        </div>
        <ul className="list-disc list-inside text-xs sm:text-sm text-[#75818D] dark:text-[#AAB6C5] space-y-1.5">
          <li>Move to a safe, well-lit, or public place if you feel unsafe where you are.</li>
          <li>Reach out to someone nearby—a family member, neighbor, colleague, or emergency responder.</li>
          <li>RESCUE MODE cannot dispatch emergency services or contact people automatically on your behalf.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">
          Support &amp; Emergency Numbers
        </h2>
        {emergencyResources.map((res) => (
          <div
            key={res.id}
            className="p-4 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-[#202832] dark:text-[#F9FAFB]">{res.title}</h3>
              <p className="text-xs text-[#35B7AA] dark:text-[#42C8B7] font-medium">{res.subtitle}</p>
              <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">{res.notes}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDial(res.phone)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shrink-0 transition"
            >
              <Phone className="w-4 h-4" />
              <span>Call {res.phone}</span>
            </button>
          </div>
        ))}
      </section>

      <section className="p-5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#202832] dark:text-[#F9FAFB]">
            <Users className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
            <span>Your Trusted Circle</span>
          </div>
          <Link
            to="/circle"
            className="text-xs font-semibold text-[#35B7AA] dark:text-[#42C8B7] hover:underline"
          >
            Manage contacts
          </Link>
        </div>

        {contacts.length === 0 ? (
          <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">
            No trusted contacts saved yet. Add contacts on the Trusted Circle page for quick access.
          </p>
        ) : (
          <div className="space-y-2">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between py-2 border-b last:border-b-0 border-[#E5ECEF] dark:border-slate-800"
              >
                <div>
                  <p className="text-sm font-semibold">{c.name}</p>
                  <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">
                    {c.relationship} • {c.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDial(c.phone)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950 text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Dial</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
