export interface Facteur {
  id?:          number;
  code:         string;
  nom:          string;
  typeFacteur:  'TOPOGRAPHIQUE' | 'BIOCLIMATIQUE' | 'PROXIMITE' | string;
  unite:        string;
  date?:        string; // Date en string car JSON
}

// ← correspond exactement à ton FacteurDTO.java
export interface FacteurDTO {
  // -- depuis FacteurEntity --
  id:           number;
  code:         string;
  nom:          string;
  typeFacteur:  string;
  unite:        string;
  date:         string;        // ← Date Java → string JSON

  // -- depuis FacteurImportant --
  facteurImportantId:  number; // ← Long facteurImportantId
  valeur:              number; // ← Double valeur
  dateExtraction:      string; // ← Date dateExtraction → string JSON

  // -- depuis ZoneForestiereEntity --
  zoneId:   number;            // ← Long zoneId
  nomZone:  string;            // ← String nomZone
}