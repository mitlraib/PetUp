export const AFFILIATED_ORGANIZATIONS = [
  {
    id: 'letlive',
    name: 'תנו לחיות לחיות',
    description:
      'תנו לחיות לחיות היא עמותה הפועלת להצלת כלבים וחתולים, לשיקומם ולמציאת בתים מאמצים עבורם. העמותה מעניקה טיפול רפואי ודואגת לרווחת בעלי החיים עד למציאת משפחה מתאימה.',
    website: 'https://www.letlive.org.il/?post_type=pet',
    facebook: 'https://www.facebook.com/LetLive.Israel',
    instagram: 'https://www.instagram.com/lettheanimalslive/',
    phone: '*3703 שלוחה 3',
    location: 'כניסה לכפר רות',
    logo: require('../../assets/images/organizations/letlive-logo.png'),
  },
];

function normalizeOrgUrl(url) {
  return String(url || '').trim().toLowerCase().replace(/\/$/, '');
}

/** @param {{ contactName?: string, organizationWebsite?: string, isOrganization?: boolean }} dog */
export function getAffiliatedOrganization(dog) {
  if (!dog) return null;
  const contact = String(dog.contactName || '').trim();
  const site = normalizeOrgUrl(dog.organizationWebsite);
  return (
    AFFILIATED_ORGANIZATIONS.find(
      (org) =>
        org.name === contact ||
        (site && normalizeOrgUrl(org.website) === site) ||
        (site && site.includes('letlive.org.il') && org.id === 'letlive'),
    ) ?? null
  );
}

/** @param {{ contactName?: string, organizationWebsite?: string, isOrganization?: boolean }} dog */
export function getOrganizationLogo(dog) {
  const org = getAffiliatedOrganization(dog);
  if (org?.logo) return org.logo;
  if (dog?.isOrganization === true && AFFILIATED_ORGANIZATIONS[0]?.logo) {
    return AFFILIATED_ORGANIZATIONS[0].logo;
  }
  return null;
}
