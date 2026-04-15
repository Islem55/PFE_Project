import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuardadmin: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');

    //  Vérifier si l'utilisateur est connecté
    if (!token) {
        router.navigate(['/login']);
        return false;
    }

    //  Vérifier si l'utilisateur a le rôle requis (ADMINISTRATEUR)
    if (role === 'ADMINISTRATEUR') {
        return true; // Accès autorisé
    } else {
        router.navigate(['/unauthorized']); // Rediriger si le rôle n'est pas bon
        return false;
    }
};


export const authGuardvisiteur: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');
    if (!token) {
        router.navigate(['/login']);
        return false;
    }

    if (role === 'VISITEUR') {
        return true; // Accès autorisé
    } else {
        router.navigate(['/unauthorized']); 
        return false;
    }
};

export const authGuardgestionnaire: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');

    if (!token) {
        router.navigate(['/login']);
        return false;
    }

    if (role === 'GESTIONNAIRE') {
        return true; 
    } else {
        router.navigate(['/unauthorized']);
        return false;
    }
};

export const authGuardforestier: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');

    if (!token) {
        router.navigate(['/login']);
        return false;
    }

    if (role === 'FORESTIER') {
        return true; 
    } else {
        router.navigate(['/unauthorized']); 
        return false;
    }
};