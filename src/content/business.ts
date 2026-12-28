// Business details for the footer and the privacy notice.
// The block stays hidden until all three values exist.
// publicEmail must be a business address. Never the private enquiry inbox.
export const business: {
  legalName: string | null;
  address: string | null;
  publicEmail: string | null;
} = {
  legalName: null,
  address: null,
  publicEmail: null,
};

export const businessReady = Boolean(business.legalName && business.address && business.publicEmail);
