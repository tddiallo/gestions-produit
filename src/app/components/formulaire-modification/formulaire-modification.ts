import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Produit } from '../../models/produit';
import { ProduitService } from '../../services/produit';

@Component({
  selector: 'app-formulaire-modification',
  imports: [FormsModule, RouterLink],
  templateUrl: './formulaire-modification.html',
  styleUrl: './formulaire-modification.css',
})
export class FormulaireModification implements OnInit {
  private produitService = inject(ProduitService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  categories = ['Informatique', 'Mobile', 'Accessoires'];
  produitEdite: Produit | null = null;

  ngOnInit(): void {
    const idRoute = this.route.snapshot.paramMap.get('id');

    if (idRoute) {
      const idNumerique = Number(idRoute);

      // Chargement via HTTP — données toujours à jour depuis db.json
      this.produitService.getProduit(idNumerique).subscribe({
        next: (produit) => (this.produitEdite = { ...produit }),
        error: () => this.router.navigate(['/produits']),
      });
    }
  }

  soumettreFormulaire(): void {
    if (!this.produitEdite) return;

    this.produitService.modifier(this.produitEdite).subscribe({
      next: () => this.router.navigate(['/produits']),
      error: (err) => console.error('Erreur modification :', err),
    });
  }
}
