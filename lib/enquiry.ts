import { trackEvent } from '@/components/Analytics';

/*
 * The notification email goes to Justin, but replying to it goes to the
 * customer (Web3Forms sets Reply-To from the `email` field) with the original
 * quoted underneath. So the subject and every value in it have to read
 * properly from both sides, which is why the email gets plain-English values
 * rather than the option codes.
 *
 * `label` is the wording the old dropdown used; the tiles on the form show
 * `tile` and `note`. The values and the email wording are unchanged.
 */
export const URGENCY_OPTIONS = [
    { value: 'low', label: 'Low - General Enquiry (Reply within 24-48hrs)', email: 'Low – general enquiry', tile: 'General enquiry', note: 'Reply within 24-48 hrs' },
    { value: 'medium', label: 'Medium - Standard Service (Reply within 24hrs)', email: 'Medium – standard service', tile: 'Standard service', note: 'Reply within 24 hrs' },
    { value: 'high', label: 'High - Urgent Service Required (Reply ASAP)', email: 'High – urgent service required', subjectPrefix: 'Urgent', tile: 'Urgent', note: 'Reply ASAP' },
    { value: 'emergency', label: 'Emergency - Immediate Assistance Needed', email: 'Emergency – immediate assistance needed', subjectPrefix: 'Emergency', tile: 'Emergency', note: 'Call now as well' },
];

/** Asked only when the job isn't urgent. The label is also what the email says. */
export const TIMEFRAME_OPTIONS = ['Within 2 to 3 days', 'This week', 'Within 2 weeks', 'Next available (not urgent)'];

export const asksTimeframe = (urgency: string) => urgency === 'low' || urgency === 'medium';

export const SERVICE_OPTIONS = [
    { value: 'residential', label: 'Residential Services', email: 'Residential services', subject: 'Residential electrical enquiry' },
    { value: 'commercial', label: 'Commercial Services', email: 'Commercial services', subject: 'Commercial electrical enquiry' },
    { value: 'medical', label: 'Medical & Disability Housing', email: 'Medical & disability housing', subject: 'Medical & disability housing enquiry' },
    { value: 'switchboard', label: 'Switchboard Upgrade', email: 'Switchboard upgrade', subject: 'Switchboard upgrade enquiry' },
    { value: 'rcd-testing', label: 'RCD Testing', email: 'RCD testing', subject: 'RCD testing enquiry' },
    { value: 'thermal-imaging', label: 'Thermal Imaging Inspection', email: 'Thermal imaging inspection', subject: 'Thermal imaging enquiry' },
    { value: 'maintenance', label: 'Maintenance & Repairs', email: 'Maintenance & repairs', subject: 'Maintenance & repairs enquiry' },
    { value: 'emergency', label: 'Emergency Services', email: 'Emergency services', subject: 'Emergency service enquiry' },
    { value: 'other', label: 'Other', email: 'Other', subject: 'Electrical enquiry' },
];

/*
 * Asked outright because analytics can't see most of these. Someone who finds
 * JPD through ChatGPT or Google Maps usually rings or types the address in, so
 * the visit arrives as direct traffic or not at all. The label doubles as the
 * value in the email.
 */
export const SOURCE_OPTIONS = [
    { value: 'google-search', label: 'Google search' },
    { value: 'google-maps', label: 'Google Maps / Business Profile' },
    { value: 'chatgpt', label: 'ChatGPT' },
    { value: 'gemini', label: 'Gemini or a Google AI answer' },
    { value: 'other-ai', label: 'Another AI assistant' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'referral', label: 'Friend or referral' },
    { value: 'directory', label: 'Directory (Yellow Pages, hipages etc.)' },
    { value: 'other', label: 'Other' },
];

// Name first so enquiries can be told apart in the inbox list, where the end
// of a long subject gets cut off.
export function buildSubject(name: string, urgency: string, service: string) {
    const cleanName = name.replace(/\s+/g, ' ').trim().slice(0, 60);
    const prefix = URGENCY_OPTIONS.find(o => o.value === urgency)?.subjectPrefix;
    const topic = SERVICE_OPTIONS.find(o => o.value === service)?.subject ?? 'Electrical enquiry';
    return [prefix, cleanName, topic].filter(Boolean).join(' – ') + ' | JPD Complete Electrical';
}

export interface Enquiry {
    name: string;
    phone: string;
    email: string;
    urgency: string;
    timeframe: string;
    service: string;
    address: string;
    message: string;
    source: string;
}

/**
 * Sends an enquiry to Justin and says whether it got there. The contact page
 * and the quote card on the home page both use it, so the email reads the same
 * whichever form it came from.
 */
export async function sendEnquiry(formData: Enquiry, botcheck: FormDataEntryValue | null): Promise<boolean> {
    // Built field by field rather than sending the form as-is: Web3Forms
    // prints each key as the label in the email, in this order.
    const data = new FormData();
    data.append("access_key", "74377dbd-3c64-4ac9-9b0a-ca7dde014b2a");
    data.append("subject", buildSubject(formData.name, formData.urgency, formData.service));
    data.append("from_name", "JPD Website");
    data.append("name", formData.name.trim());
    data.append("phone", formData.phone.trim());
    data.append("email", formData.email.trim());
    data.append("urgency", URGENCY_OPTIONS.find(o => o.value === formData.urgency)?.email ?? formData.urgency);
    // Checked again here: they may have answered it, then switched to Urgent.
    if (formData.timeframe && asksTimeframe(formData.urgency)) data.append("Work wanted", formData.timeframe);
    const service = SERVICE_OPTIONS.find(o => o.value === formData.service)?.email;
    if (service) data.append("service", service);
    if (formData.address.trim()) data.append("Address", formData.address.trim());
    // Before "Job description", not after it. The enquiry parser on the
    // staff side reads these field labels (keep them stable) and takes
    // everything from that key to the end of the email as the job
    // description, so a field after it would land in the description.
    const source = SOURCE_OPTIONS.find(o => o.value === formData.source)?.label;
    if (source) data.append("Found us via", source);
    // The half they don't fill in: UTM tags, the site that linked here and
    // where they landed (lib/attribution.mjs). Same rule, so also before
    // "Job description". The portal's marketing page reads it. Loaded on
    // Send, not with the page (it's usually already fetched by then), and
    // a failure here never stops the enquiry going.
    let tracking = '';
    let leadSourceLabel = 'unknown';
    try {
        const attribution = await import('@/lib/attribution.mjs');
        const state = attribution.readAttribution();
        tracking = attribution.trackingLine(state);
        leadSourceLabel = attribution.leadSource(state);
    } catch {
        // Offline or blocked: send without it.
    }
    if (tracking) data.append("Tracking", tracking);
    if (formData.message.trim()) data.append("Job description", formData.message.trim());
    if (botcheck !== null) data.append("botcheck", botcheck);

    // Trying the form on a dev server shouldn't put a fake lead in Justin's inbox.
    if (process.env.NODE_ENV === 'development') {
        console.log('Enquiry not sent (dev server): ' + JSON.stringify(Array.from(data.entries())));
        return true;
    }

    try {
        const response = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            body: data
        });
        const result = await response.json();
        if (!result.success) {
            console.log("Error", result);
            return false;
        }
        // The other half of the conversion picture. Phone clicks are tracked
        // by the delegated listener in Analytics; this is the form side.
        trackEvent('quote_request_submitted', {
            service: formData.service || 'not specified',
            urgency: formData.urgency || 'not specified',
            found_via: formData.source || 'not specified',
            lead_source: leadSourceLabel,
        });
        return true;
    } catch (error) {
        console.log(error);
        return false;
    }
}
