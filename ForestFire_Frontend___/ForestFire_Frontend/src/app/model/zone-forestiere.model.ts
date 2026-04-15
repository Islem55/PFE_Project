// correspond exactement à ton ZoneForestiereEntity.java
export interface ZoneForestiere {
  id_0?:        number;   // ← Long id_0 (clé primaire)
  id?:          string;   // ← String id (code externe)
  hasc_2?:      string;
  circo_id?:    string;
  Nom_deleg?:    string;   // ← Nom_deleg (corrigé)
  deleg_na_1?:  string;
  circo_name?:  string;
  gov_name_a?:  string;
  Nom_gov?:      string;   // ← Nom_gov (corrigé)
  adm_id?:      string;
  deleg_id?:    number;
  gov_id?:      number;
  date?:        string;
  niveauRisque?: string;  // ← calculé par RisqueController
}