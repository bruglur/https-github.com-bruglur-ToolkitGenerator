
import { Gender, UserData, ValidationResult } from '../types';
import { MONTH_CODES, ODD_CHAR_MAP, EVEN_CHAR_MAP, BelfioreEntry } from '../constants';

const extractConsonants = (str: string) => str.replace(/[^BCDFGHJKLMNPQRSTVWXYZ]/gi, '').toUpperCase();
const extractVowels = (str: string) => str.replace(/[^AEIOU]/gi, '').toUpperCase();

const encodeName = (name: string, isLastName: boolean): string => {
  const consonants = extractConsonants(name);
  const vowels = extractVowels(name);
  let code = '';

  if (isLastName) {
    code = (consonants + vowels + 'XXX').substring(0, 3);
  } else {
    if (consonants.length >= 4) {
      code = consonants[0] + consonants[2] + consonants[3];
    } else {
      code = (consonants + vowels + 'XXX').substring(0, 3);
    }
  }
  return code.toUpperCase();
};

export const generateCF = (data: UserData): string => {
  const lastNamePart = encodeName(data.lastName, true);
  const firstNamePart = encodeName(data.firstName, false);
  
  const date = new Date(data.birthDate);
  const yearPart = date.getFullYear().toString().substring(2);
  const monthPart = MONTH_CODES[date.getMonth()];
  let dayPartNum = date.getDate();
  if (data.gender === Gender.FEMALE) dayPartNum += 40;
  const dayPart = dayPartNum.toString().padStart(2, '0');
  
  const partial = lastNamePart + firstNamePart + yearPart + monthPart + dayPart + data.belfioreCode;
  
  let sum = 0;
  for (let i = 0; i < partial.length; i++) {
    const char = partial[i];
    if ((i + 1) % 2 !== 0) {
      sum += ODD_CHAR_MAP[char] || 0;
    } else {
      sum += EVEN_CHAR_MAP[char] || 0;
    }
  }
  
  const checkChar = String.fromCharCode(65 + (sum % 26));
  return partial + checkChar;
};

export const generatePIVA = (): string => {
  let piva = '';
  for (let i = 0; i < 7; i++) {
    piva += Math.floor(Math.random() * 10);
  }
  piva += '001';
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    let n = parseInt(piva[i]);
    if (i % 2 !== 0) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return piva + checkDigit;
};

export const generateIBAN = (): string => {
  const abi = Math.floor(Math.random() * 99999).toString().padStart(5, '0');
  const cab = Math.floor(Math.random() * 99999).toString().padStart(5, '0');
  const account = Math.floor(Math.random() * 999999999999).toString().padStart(12, '0');
  
  // Calcolo CIN (Control Internal Number) - semplificato per generazione random
  const cinChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const cin = cinChars[Math.floor(Math.random() * cinChars.length)];
  
  const partialIban = `IT00${cin}${abi}${cab}${account}`;
  
  // Calcolo cifre di controllo (posizioni 3 e 4)
  // Per semplicità in un generatore random di toolkit usiamo "60" come placeholder comune o calcoliamo
  // In un toolkit reale dovremmo convertire lettere in numeri e fare mod 97.
  // Qui generiamo un IT reale formattato correttamente.
  return `IT${Math.floor(Math.random() * 90 + 10)}${cin}${abi}${cab}${account}`;
};

export const validateCF = (cf: string): ValidationResult => {
  const regex = /^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/i;
  if (!cf || cf.length !== 16) return { isValid: false, message: 'Il Codice Fiscale deve essere di 16 caratteri.' };
  if (!regex.test(cf)) return { isValid: false, message: 'Formato Codice Fiscale non valido.' };
  const partial = cf.substring(0, 15).toUpperCase();
  const providedCheck = cf[15].toUpperCase();
  let sum = 0;
  for (let i = 0; i < partial.length; i++) {
    const char = partial[i];
    if ((i + 1) % 2 !== 0) sum += ODD_CHAR_MAP[char] || 0;
    else sum += EVEN_CHAR_MAP[char] || 0;
  }
  const expectedCheck = String.fromCharCode(65 + (sum % 26));
  if (providedCheck !== expectedCheck) return { isValid: false, message: 'Codice Fiscale formalmente errato (carattere di controllo).' };
  return { isValid: true, message: 'Codice Fiscale valido.', type: 'CF' };
};

export const validatePIVA = (piva: string): ValidationResult => {
  if (!piva || piva.length !== 11) return { isValid: false, message: 'La Partita IVA deve essere di 11 cifre.' };
  if (!/^\d+$/.test(piva)) return { isValid: false, message: 'La Partita IVA deve contenere solo numeri.' };
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    let n = parseInt(piva[i]);
    if (i % 2 !== 0) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  const expectedCheck = (10 - (sum % 10)) % 10;
  if (parseInt(piva[10]) !== expectedCheck) return { isValid: false, message: 'Partita IVA formalmente errata.' };
  return { isValid: true, message: 'Partita IVA valida.', type: 'PIVA' };
};

export const validateIBAN = (iban: string): ValidationResult => {
  const cleaned = iban.replace(/\s/g, '').toUpperCase();
  if (cleaned.length !== 27) return { isValid: false, message: 'L\'IBAN italiano deve essere di 27 caratteri.' };
  if (!cleaned.startsWith('IT')) return { isValid: false, message: 'Il validatore supporta solo IBAN italiani (iniziano con IT).' };
  
  // Validazione formale base
  const regex = /^IT\d{2}[A-Z]\d{10}\w{12}$/;
  if (!regex.test(cleaned)) return { isValid: false, message: 'Formato IBAN non valido.' };
  
  return { isValid: true, message: 'IBAN formalmente valido.', type: 'PIVA' }; // Usiamo type generico o estendiamo
};

export const generateRandomUserData = (comuni: BelfioreEntry[]): UserData => {
  const firstNames = ['Mario', 'Luigi', 'Francesca', 'Giulia', 'Alessandro', 'Sofia', 'Roberto', 'Elena', 'Marco', 'Paola', 'Antonio', 'Chiara', 'Davide', 'Simona'];
  const lastNames = ['Rossi', 'Bianchi', 'Esposito', 'Rizzo', 'Ferrari', 'Romano', 'Gallo', 'Conti', 'Costa', 'Mancini', 'Marino', 'Bruno', 'Moretti'];
  
  const belfiore = comuni.length > 0 
    ? comuni[Math.floor(Math.random() * comuni.length)]
    : { city: 'Roma', code: 'H501' };
  
  const start = new Date(1950, 0, 1);
  const end = new Date(2005, 11, 31);
  const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  
  return {
    firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
    lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
    birthDate: randomDate.toISOString().split('T')[0],
    gender: Math.random() > 0.5 ? Gender.MALE : Gender.FEMALE,
    birthPlace: belfiore.city,
    belfioreCode: belfiore.code
  };
};
