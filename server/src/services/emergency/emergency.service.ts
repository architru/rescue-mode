export interface Helpline {
  id: string;
  countryCode: string;
  region: string;
  name: string;
  number: string;
  description: string;
  category: string;
}

// Defaults mirror the helplines in the React app. Verify them before launch,
// or override them with EMERGENCY_INFO_JSON.
export const DEFAULT_HELPLINES: Helpline[] = [
  { id: 'india-112', countryCode: 'IN', region: 'India', name: 'National Emergency Number', number: '112', description: 'Unified emergency number for police, fire and ambulance in India.', category: 'Emergency Services' },
  { id: 'india-tele-manas', countryCode: 'IN', region: 'India', name: 'Tele-MANAS', number: '14416', description: 'Government of India mental health support line (alternate toll-free: 1-800-891-4416).', category: 'Emotional & Mental Health Support' },
  { id: 'us-911', countryCode: 'US', region: 'United States', name: 'Emergency Services', number: '911', description: 'Police, fire and medical emergency dispatch in the United States.', category: 'Emergency Services' },
  { id: 'us-988', countryCode: 'US', region: 'United States', name: '988 Suicide & Crisis Lifeline', number: '988', description: 'Free, confidential 24/7 call and text support in the US.', category: 'Crisis & Emotional Support' },
];

export const EMERGENCY_DISCLAIMER = 'This is information only. Rescue Mode does not contact emergency services or anyone else on your behalf.';

export class EmergencyService {
  private entries: Helpline[];

  constructor(entries: Helpline[] = DEFAULT_HELPLINES) {
    this.entries = entries;
  }

  static fromEnv(json?: string): EmergencyService {
    if (!json) return new EmergencyService();
    try {
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed)) return new EmergencyService(parsed as Helpline[]);
    } catch {
      /* fall through to defaults */
    }
    return new EmergencyService();
  }

  getInfo(countryCode?: string) {
    const code = countryCode?.toUpperCase();
    const entries = code ? this.entries.filter((e) => e.countryCode === code) : this.entries;
    const configured = entries.length > 0;
    return {
      configured,
      country: code ?? null,
      entries,
      message: configured ? undefined : 'No emergency information is configured for this region. Please contact your local emergency number.',
      disclaimer: EMERGENCY_DISCLAIMER,
    };
  }
}
