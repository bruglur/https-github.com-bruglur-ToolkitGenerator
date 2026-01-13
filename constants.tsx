
export interface BelfioreEntry {
  city: string;
  code: string;
}

// Dataset comuni ottimizzato e garantito per le ricerche dell'utente
const P_A = "Abano Terme|A001;Abbiategrasso|A010;Acerra|A024;Acireale|A028;Afragola|A064;Agrigento|A089;Alessandria|A182;Altamura|A225;Ancona|A271;Andria|A285;Anzio|A323;Aosta|A326;Aprilia|A341;Arezzo|A390;Ascoli Piceno|A462;Asti|A479;Avellino|A509;Aversa|A512";
const P_B = "Bari|A662;Barletta|A669;Bassano del Grappa|A703;Battipaglia|A717;Benevento|A783;Bergamo|A794;Biella|A859;Bisceglie|A883;Bitonto|A893;Bologna|A944;Bolzano|A952;Brescia|B157;Brindisi|B180;Busto Arsizio|B300";
const P_C = "Cagliari|B354;Caltagirone|B428;Caltanissetta|B429;Campobasso|B519;Carpi|B819;Carrara|B832;Caserta|B963;Casoria|B990;Castellammare di Stabia|C129;Catania|C351;Catanzaro|C352;Cava de' Tirreni|C361;Cesena|C204;Chiaravalle|C615;Chieti|C632;Chioggia|C638;Civitavecchia|C773;Como|C933;Cosenza|D086;Cremona|D150;Crotone|D122;Cuneo|D205";
const P_D = "Eboli|D390;Empoli|E079;Enna|C342;Ercolano|H243;Fabriano|D470;Faenza|D458;Falconara Marittima|D472;Fano|D488;Ferrara|D548;Firenze|D612;Fiumicino|M297;Foggia|D643;Foligno|D653;Forlì|D704;Frosinone|D810";
const P_E = "Gallarate|D884;Gela|D960;Genova|D969;Giugliano in Campania|E054;Gorizia|E098;Grosseto|E202;Guidonia Montecelio|E263;Imola|E289;Imperia|E290;Isernia|E335;Jesi|E388;L'Aquila|A345;La Spezia|E463;Latina|E472;Lecce|E506;Lecco|E507;Legnano|E512;Livorno|E625;Lodi|E648;Lucca|E730";
const P_F = "Macerata|E783;Mantova|E967;Marsala|E974;Massa|F023;Matera|F052;Mazara del Vallo|F061;Messina|F158;Milano|F205;Modena|F257;Molfetta|F284;Moncalieri|F335;Monza|F704;Napoli|F839;Novara|F952;Nuoro|F979;Olbia|G015;Oristano|G113;Padova|G224;Palermo|G273;Parma|G337;Pavia|G388;Perugia|G478;Pesaro|G479;Pescara|G482;Piacenza|G535;Pisa|G702;Pistoia|G713;Pomezia|G811;Pordenone|G888;Portici|G902;Potenza|G942;Pozzuoli|G964;Prato|G999";
const P_G = "Ragusa|H163;Ravenna|H199;Reggio di Calabria|H224;Reggio nell'Emilia|H223;Rho|H264;Rieti|H282;Rimini|H294;Roma|H501;Rovigo|H620;Salerno|H703;Sanremo|I138;Sassari|I452;Savona|I480;Scafati|I483;Senigallia|I608;Sesto San Giovanni|I690;Siena|I726;Siracusa|I754;Sondrio|I829;Taranto|L049;Teramo|L103;Terni|L117;Tivoli|L182;Torino|L219;Torre del Greco|L259;Trani|L328;Trapani|L331;Trento|L378;Treviso|L407;Trieste|L424;Udine|L483;Varese|L682;Venezia|L736;Vercelli|L750;Verona|L781;Viareggio|L833;Vicenza|L840;Viterbo|M082;Vittoria|M088";

const RAW_PARTS = [P_A, P_B, P_C, P_D, P_E, P_F, P_G];

const assembleComuni = (): BelfioreEntry[] => {
  const allRaw = RAW_PARTS.join(';');
  const entries = allRaw.split(';').map(item => {
    const [city, code] = item.split('|');
    return { city: city.trim(), code: code.trim() };
  });
  return entries.sort((a, b) => a.city.localeCompare(b.city));
};

export const ALL_COMUNI: BelfioreEntry[] = assembleComuni();

export const MONTH_CODES = ['A', 'B', 'C', 'D', 'E', 'H', 'L', 'M', 'P', 'R', 'S', 'T'];

export const ODD_CHAR_MAP: Record<string, number> = {
  '0': 1, '1': 0, '2': 5, '3': 7, '4': 9, '5': 13, '6': 15, '7': 17, '8': 19, '9': 21,
  'A': 1, 'B': 0, 'C': 5, 'D': 7, 'E': 9, 'F': 13, 'G': 15, 'H': 17, 'I': 19, 'J': 21,
  'K': 2, 'L': 4, 'M': 18, 'N': 20, 'O': 11, 'P': 3, 'Q': 6, 'R': 8, 'S': 12, 'T': 14,
  'U': 16, 'V': 10, 'W': 22, 'X': 25, 'Y': 24, 'Z': 23
};

export const EVEN_CHAR_MAP: Record<string, number> = {
  '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
  'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5, 'G': 6, 'H': 7, 'I': 8, 'J': 9,
  'K': 10, 'L': 11, 'M': 12, 'N': 13, 'O': 14, 'P': 15, 'Q': 16, 'R': 17, 'S': 18, 'T': 19,
  'U': 20, 'V': 21, 'W': 22, 'X': 23, 'Y': 24, 'Z': 25
};
