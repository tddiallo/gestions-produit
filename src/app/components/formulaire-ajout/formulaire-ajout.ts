import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Produit } from '../../models/produit';
import { ProduitService } from '../../services/produit';

@Component({
  selector: 'app-formulaire-ajout',
  imports: [FormsModule, RouterLink],
  templateUrl: './formulaire-ajout.html',
  styleUrl: './formulaire-ajout.css',
})
export class FormulaireAjout {
  private produitService = inject(ProduitService);
  private router = inject(Router);

  categories = ['Informatique', 'Mobile', 'Accessoires'];
  enCours = false;
  erreurApi = '';

  nouveauProduit: Omit<Produit, 'id'> = {
    nom: '',
    prix: 0,
    stock: 1,
    categorie: '',
    actif: true,
    description: '',
  };

  soumettreFormulaire(): void {
    if (this.enCours) return;

    this.enCours = true;
    this.erreurApi = '';

    this.produitService.ajouter(this.nouveauProduit).subscribe({
      next: () => {
        this.produitService.chargerProduits().subscribe({
          next: () => this.router.navigate(['/produits']),
          error: () => this.router.navigate(['/produits']),
        });
      },
      error: () => {
        this.enCours = false;
        this.erreurApi =
          "Impossible d'ajouter le produit. Vérifiez que l'API tourne (npm run api).";
      },
    });
  }
}
