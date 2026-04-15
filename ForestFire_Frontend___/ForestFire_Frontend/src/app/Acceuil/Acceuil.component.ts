import { Component } from '@angular/core';

@Component({
  selector: 'app-acceuil',
  templateUrl: './Acceuil.component.html',
  styleUrls: ['./Acceuil.component.css']
})
export class AcceuilComponent {
  showLogin = false;
 

  switchToRegister() {
    this.showLogin = false;
  }
}