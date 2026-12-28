// Switches for whole parts of the site.
//
// enquiriesOpen: the enquiry form and the questionnaire. While it is false the site is phone only:
// no form, no questionnaire, a privacy notice to match, and no email settings needed to launch.
// To open the form: set `open` to true, add the three secrets on Cloudflare, and have Aman approve
// the remaining questionnaire lines and the form's privacy notice.
const open = false;

// ENQUIRY_FORM=on or off overrides the switch, so the tests can cover both versions.
const override = typeof process === 'undefined' ? undefined : process.env?.ENQUIRY_FORM;
export const enquiriesOpen: boolean = override ? override === 'on' : open;
