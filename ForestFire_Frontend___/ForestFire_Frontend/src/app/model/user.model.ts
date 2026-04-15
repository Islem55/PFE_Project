// Correspond exactement à l'enum Java RoleName
export enum RoleName {
  ADMINISTRATEUR = 'ADMINISTRATEUR',
  VISITEUR       = 'VISITEUR',
  GESTIONNAIRE   = 'GESTIONNAIRE',
  FORESTIER      = 'FORESTIER',
}

export interface Role {
  idRole?:  number;     // Généré par le backend (IDENTITY), optionnel en création
  roleName: RoleName;   // Champ obligatoire — était commenté/absent avant
  date?:    Date;       // Valeur par défaut côté serveur, inutile de l'envoyer
}

export interface FileEntity {
  id:           number;
  fileName:     string;
  contentType:  string;
  size:         number;
  data?:        string; // Base64 encodé (contenu du fichier), optionnel
}

export interface User {
  id?:              number;       // Optionnel : absent à la création
  nom:              string;
  prenom:           string;
  email:            string;       
  motDePasse:      string;       
  adresse?:         string;      
  telephone:       number | null;
  dateDeCreation?:  Date;        

  role?:            Role;
  photoProfil?:     FileEntity;
  affectations?:    any[];        // À typer plus tard avec AffectationEntity
  rapports?:        FileEntity[];
}

// DTO pour POST /user/ajouter_role — reflète UserWithRoleRequest côté Java
export interface UserWithRoleRequest {
  user: User;
  role: Pick<Role, 'roleName'>; // On n'envoie que roleName, pas idRole ni date
}