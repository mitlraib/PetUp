/** @param {boolean|null|undefined} value */
export function isUnknownBool(value) {
  return value === null || value === undefined;
}

/** @param {boolean|null|undefined} value @param {string} yes @param {string} no */
export function formatBoolField(value, yes, no) {
  if (isUnknownBool(value)) return null;
  return value ? yes : no;
}

/** @param {{ male?: boolean|null, ageUnknown?: boolean, age?: number|null, puppy?: boolean, sizeUnknown?: boolean, size?: string|null, breedUnknown?: boolean, breed?: string[] }} dog @param {boolean} [isMale] */
export function formatDogSex(dog) {
  if (isUnknownBool(dog.male)) return null;
  return dog.male ? 'זכר' : 'נקבה';
}

export function formatDogAge(dog) {
  if (dog.ageUnknown || dog.age == null) return null;
  const unit = dog.puppy === true || dog.puppy === 'true' ? 'חודשים' : 'שנים';
  return `${dog.age} ${unit}`;
}

export function formatDogSize(dog, isMale = true) {
  if (dog.sizeUnknown || !dog.size) return null;
  if (dog.size === 'large') return isMale ? 'גדול' : 'גדולה';
  if (dog.size === 'medium') return isMale ? 'בינוני' : 'בינונית';
  return isMale ? 'קטן' : 'קטנה';
}

function isUnknownBreedValue(value) {
  return typeof value === 'string' && value.trim() === 'לא ידוע';
}

/** Cleaned list of a dog's breed(s) — dog.breed can be a single string or an array. */
export function getDogBreedList(dog) {
  if (dog?.breedUnknown) return [];
  if (!dog?.breed?.length) return [];
  return (Array.isArray(dog.breed) ? dog.breed : [dog.breed])
    .map((b) => String(b).trim())
    .filter((b) => b && !isUnknownBreedValue(b));
}

export function formatDogBreed(dog) {
  const breeds = getDogBreedList(dog);
  if (!breeds.length) return null;
  return breeds.join(', ');
}

export function isOrganizationDog(dog) {
  if (dog?.isOrganization === true) return true;
  const contact = String(dog?.contactName || '').trim();
  if (!contact) return false;
  // Lazy import pattern avoided — duplicate minimal check via website/name
  const site = String(dog?.organizationWebsite || '').toLowerCase();
  if (site.includes('letlive.org.il')) return true;
  return contact === 'תנו לחיות לחיות';
}
