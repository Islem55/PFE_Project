export interface Role {
  idRole: number;
  roleName: string;
}

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
}

export interface Secteur {
  id: number;
  nomSecteur:string;
}

export interface Affectation {
  id?: number;
  forestier?: User;
  secteur?: Secteur;
  action?: string;
  date?: string;
}