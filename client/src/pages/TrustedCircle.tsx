import React, { useState } from 'react';
import { Pencil, Phone, Plus, Trash2, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TrustedContact } from '../types';

export const TrustedCirclePage: React.FC = () => {
  const { contacts, addContact, updateContact, deleteContact } = useApp();

  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [phone, setPhone] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingCallContact, setPendingCallContact] = useState<TrustedContact | null>(null);
  const [dialerNotice, setDialerNotice] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setRelationship('');
    setPhone('');
    setEditingId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    if (editingId) {
      updateContact(editingId, {
        name: name.trim(),
        relationship: relationship.trim() || 'Trusted Contact',
        phone: phone.trim(),
      });
    } else {
      addContact({
        name: name.trim(),
        relationship: relationship.trim() || 'Trusted Contact',
        phone: phone.trim(),
      });
    }
    resetForm();
  };

  const startEdit = (contact: TrustedContact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setRelationship(contact.relationship);
    setPhone(contact.phone);
  };

  const confirmAndDial = (contact: TrustedContact) => {
    setPendingCallContact(null);
    const cleanedPhone = contact.phone.replace(/[^+\d]/g, '');
    setDialerNotice(
      `Opening your device phone dialer for ${contact.name} (${contact.phone}). Opening the dialer does not automatically notify or message them.`
    );
    if (cleanedPhone) {
      window.location.href = `tel:${cleanedPhone}`;
    }
  };

  return (
    <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#202832] dark:text-[#F9FAFB]">Trusted Circle</h1>
        <p className="text-xs sm:text-sm text-[#75818D] dark:text-[#AAB6C5]">
          Saved locally on this device only. Never uploaded automatically to the backend.
        </p>
      </header>

      {dialerNotice && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-[#BDECE6]/50 dark:bg-[#273548] border border-[#35B7AA]/30 text-xs sm:text-sm text-[#202832] dark:text-[#F9FAFB]"
        >
          {dialerNotice}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-3.5"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#202832] dark:text-[#F9FAFB]">
          <UserPlus className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
          <span>{editingId ? 'Edit Trusted Contact' : 'Add Trusted Contact'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            aria-label="Contact name"
            className="px-3.5 py-2.5 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm border border-[#E5ECEF] dark:border-slate-600 focus:outline-none"
          />
          <input
            type="text"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            placeholder="Relationship (e.g., Friend, Parent)"
            aria-label="Relationship"
            className="px-3.5 py-2.5 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm border border-[#E5ECEF] dark:border-slate-600 focus:outline-none"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            aria-label="Phone number"
            className="px-3.5 py-2.5 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm border border-[#E5ECEF] dark:border-slate-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#35B7AA] hover:bg-[#2ea397] dark:bg-[#42C8B7] text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Update Contact' : 'Save Contact'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm text-[#75818D] dark:text-[#AAB6C5]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {pendingCallContact && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm phone call"
          className="p-5 rounded-2xl bg-white dark:bg-[#1F2937] border-2 border-[#35B7AA] dark:border-[#42C8B7] shadow-lg space-y-3"
        >
          <p className="text-base font-bold text-[#202832] dark:text-[#F9FAFB]">
            Call {pendingCallContact.name}?
          </p>
          <p className="text-xs sm:text-sm text-[#75818D] dark:text-[#AAB6C5]">
            This will open your device&apos;s phone dialer for <strong>{pendingCallContact.phone}</strong>.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => confirmAndDial(pendingCallContact)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#35B7AA] text-white text-sm font-semibold"
            >
              <Phone className="w-4 h-4" />
              <span>Confirm &amp; Call</span>
            </button>
            <button
              type="button"
              onClick={() => setPendingCallContact(null)}
              className="px-4 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <section className="space-y-3">
        {contacts.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#1F2937]/70 border border-dashed border-[#E5ECEF] dark:border-slate-700 text-center text-sm text-[#75818D] dark:text-[#AAB6C5]">
            No trusted contacts added yet. Add someone you feel comfortable reaching out to.
          </div>
        ) : (
          contacts.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm sm:text-base font-bold text-[#202832] dark:text-[#F9FAFB]">{c.name}</p>
                <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">
                  {c.relationship} • {c.phone}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingCallContact(c)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950 text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  aria-label={`Edit ${c.name}`}
                  className="p-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] hover:opacity-90"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteContact(c.id)}
                  aria-label={`Delete ${c.name}`}
                  className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:opacity-90"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
};
