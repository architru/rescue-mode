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
    <div className="flex-1 flex flex-col max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-5">
      <header className="pathway-emergency-panel p-5 sm:p-6 rounded-[1.8rem] space-y-3">
        <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
          <ShieldAlert className="w-6 h-6 shrink-0" />
          <h1 className="text-xl sm:text-2xl font-bold">Emergency Help</h1>
        </div>
        <p className="text-xs sm:text-sm text-rose-900/90 dark:text-rose-200/90 leading-relaxed">
          If you are in immediate danger or experiencing a medical or safety crisis, please contact local emergency
          services or a nearby trusted person right away. This screen works offline and does not require the AI backend.
        </p>
      </header>

      <section className="pathway-emergency-steps p-5 rounded-[1.5rem] space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#202832] dark:text-[#F9FAFB]">
          <AlertCircle className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
          <span>Immediate Real-World Steps</span>
        </div>
        <ul className="list-disc list-inside text-sm text-[#6E625E] dark:text-slate-300 space-y-2">
          <li>Move to a safe, well-lit, or public space.</li>
          <li>Reach out to someone nearby—a family member, friend, or neighbor.</li>
          <li>Take one manageable step at a time and ask someone you trust to stay with you.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">
          Support &amp; Emergency Numbers
        </h2>
        {emergencyResources.map((res) => (
          <div
            key={res.id}
            className="pathway-calm-tile p-5 rounded-[1.4rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-[#202832] dark:text-[#F9FAFB]">{res.title}</h3>
              <p className="text-xs text-[#35B7AA] dark:text-[#42C8B7] font-medium">{res.subtitle}</p>
              <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">{res.notes}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDial(res.phone)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E96C70] hover:bg-[#D95B63] text-white text-sm font-semibold shadow-[0_7px_18px_rgba(217,91,99,.22)] shrink-0 transition"
            >
              <Phone className="w-4 h-4" />
              <span>Call {res.phone}</span>
            </button>
          </div>
        ))}
      </section>

      <section className="pathway-calm-panel p-5 rounded-[1.5rem] space-y-3">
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
