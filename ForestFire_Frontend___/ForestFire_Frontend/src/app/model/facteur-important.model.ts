// correspond exactement à ton FacteurImportant.java
export interface FacteurImportant {
  id?:    number;
  valeur: number;   // ← Double valeur
  date?:  string;   // ← Date date → string JSON

  // Relations ManyToOne
  facteurEntity?: {
    id:          number;
    code:        string;
    nom:         string;
    typeFacteur: string;
    unite:       string;
  };

  zoneForestiereEntity?: {
    id_0:      number;   // ← clé primaire id_0
    nomDeleg:  string;   // ← Nom_deleg
    nomGov:    string;   // ← Nom_gov
  };
}