import emailjs from '@emailjs/browser';

// ── EmailJS Config ─────────────────────────────────────────────
const PUBLIC_KEY         = 'YiaoEkzzNwqjT2rhu';
const SERVICE_ID         = 'service_q16t6zg';
const INVITE_TEMPLATE_ID = 'template_r81nbfu';

// Initialize EmailJS
emailjs.init(PUBLIC_KEY);

/**
 * Generates a memorable temporary password — AdjectiveNounNN
 * e.g. "BraveEagle47", "SwiftLion83"
 */
export function generateTempPassword() {
    const adjectives = ['Brave','Swift','Bright','Bold','Clear','Fresh','Sharp','Grand','Noble','Prime','Calm','Smart'];
    const nouns      = ['Eagle','Lion','River','Stone','Cloud','Ridge','Hawk','Grove','Coast','Flame','Star','Crest'];
    const adj  = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num  = Math.floor(10 + Math.random() * 90); // 10–99
    return `${adj}${noun}${num}`;
}

/**
 * Sends an invitation email to a newly created platform user.
 *
 * Required EmailJS template variables:
 *   {{to_email}}      - recipient email
 *   {{to_name}}       - recipient full name
 *   {{role}}          - assigned role (e.g. Agent, Seller, Trainer)
 *   {{temp_password}} - temporary password
 *   {{login_url}}     - link to the platform login page
 *   {{invited_by}}    - name of the admin who created the account
 */
export async function sendInvitationEmail({ toEmail, toName, role, tempPassword, invitedBy }) {
    const templateParams = {
        to_email:      toEmail,
        to_name:       toName || toEmail.split('@')[0],
        role:          role || 'User',
        temp_password: tempPassword,
        login_url:     `${window.location.origin}/login`,
        invited_by:    invitedBy || 'The Platform Admin',
    };

    try {
        const response = await emailjs.send(SERVICE_ID, INVITE_TEMPLATE_ID, templateParams, PUBLIC_KEY);
        console.log('EmailJS Success:', response.status, response.text);
        return response;
    } catch (error) {
        console.error('EmailJS Error Detail:', {
            status: error.status,
            text: error.text,
            templateParams,
            serviceId: SERVICE_ID,
            templateId: INVITE_TEMPLATE_ID
        });
        throw error;
    }
}
