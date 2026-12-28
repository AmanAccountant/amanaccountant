// Not confirmed. None of these is shown until Aman confirms it: set confirmed to true.
export const sectors: { name: string; confirmed: boolean }[] = [
  { name: 'Manufacturing, food and drink', confirmed: false },
  { name: 'Aviation, aerospace and transport', confirmed: false },
  { name: 'Retail, consumer and leisure', confirmed: false },
  { name: 'Technology and media', confirmed: false },
  { name: 'Construction, property and housing', confirmed: false },
  { name: 'Financial services, pensions and private equity', confirmed: false },
  { name: 'Education and academies', confirmed: false },
  { name: 'Charities, trusts and not for profit', confirmed: false },
  { name: 'Healthcare, energy and professional services', confirmed: false },
  { name: 'SMEs, FTSE 100, PIE and AIM-listed companies', confirmed: false },
];

export const confirmedSectors = sectors.filter((s) => s.confirmed).map((s) => s.name);
