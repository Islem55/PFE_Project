import { Component, Output, EventEmitter } from '@angular/core';
import { AuthenticationRequest } from '../model/authentication-request';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { AuthenticationResponse } from '../model/authentification-response';
import { Router } from '@angular/router'; 

@Component({
  selector: 'app-se-connecter',
  templateUrl: './se-connecter.component.html',
  styleUrls: ['./se-connecter.component.css']
})
export class SeConnecterComponent {

  @Output() close = new EventEmitter<void>();

  closePopup() {
    this.close.emit();
  }

  authForm: FormGroup;
  authRequest: AuthenticationRequest = {};
  autheResponse: AuthenticationResponse = {};

  constructor(private authService: AuthService, private router: Router, private fb: FormBuilder) {
    this.authForm = this.fb.group({
      email: ['', Validators.required],
      motDePasse: ['', Validators.required]
    });
  }

  authenticate() {
    this.authRequest.email = this.authForm.get('email')?.value;
    this.authRequest.motDePasse = this.authForm.get('motDePasse')?.value;

    this.authService.login(this.authRequest).subscribe(
      (response: AuthenticationResponse) => {
        this.autheResponse = response;
        console.log(response);
        //  Utilisation du nom de propriété correct pour le token (accessToken)
        localStorage.setItem('token', response.accessToken as string);
        const tokenPayload = this.authService.decodeToken();

        const role=this.autheResponse.user.role.roleName;
        localStorage.setItem("role", this.autheResponse.user.role.roleName)
       if (role === 'ADMINISTRATEUR') {
        this.router.navigate(['/dashboard']);
       }
else{
        this.router.navigate(['/acceuil']);
}
        
      }
    );  
  } 
} 