// Business details for the footer and the privacy notice.
// The block stays hidden until all three values exist.
// null means not supplied yet, and blocks a launch. An empty address means Aman chose not to publish one.
// publicEmail must be a business address. Never the private enquiry inbox.
export const business: {
  legalName: string | null;
  address: string | null;
  publicEmail: string | null;
} = {
  legalName: 'Aman Shahid, trading as Aman Accountants',
  address: '',
  publicEmail: 'shahidaman2027@gmail.com',
};

export const businessReady = Boolean(business.legalName && business.address && business.publicEmail);
