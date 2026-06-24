import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Produit } from '../../models/produit';
import { ProduitService } from '../../services/produit';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-produit-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './produit-detail.html',
  styleUrl: './produit-detail.css',
})
export class ProduitDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private produitService = inject(ProduitService);

  produit: Produit | undefined;

  ngOnInit(): void {
    const idRoute = this.route.snapshot.paramMap.get('id');

    if (idRoute) {
      const idNumerique = Number(idRoute);

      // Appel HTTP direct — fonctionne même si la liste n'est pas encore chargée
      this.produitService.getProduit(idNumerique).subscribe({
        next: (produit) => (this.produit = produit),
        error: () => this.router.navigate(['/produits']),
      });
    }
  }

  retourListe(): void {
    this.router.navigate(['/produits']);
  }

  modifier(): void {
    if (this.produit) {
      this.router.navigate(['/modifier', this.produit.id]);
    }
  }
}
