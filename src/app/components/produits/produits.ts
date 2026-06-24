// src/app/components/produits/produits.ts
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule }                          from '@angular/common';
import { FormsModule }                           from '@angular/forms';
import { Router, RouterLink }                    from '@angular/router';
import { Subscription }                          from 'rxjs';
import { ProduitService }                        from '../../services/produit';
import { Produit }                               from '../../models/produit';

@Component({
  selector:    'app-produits',
  standalone:  true,
  imports:     [CommonModule, FormsModule, RouterLink],
  templateUrl: './produits.html',
})
export class Produits implements OnInit, OnDestroy {

  private svc          = inject(ProduitService);
  private router       = inject(Router);
  private subscription = new Subscription();

  // ── Données du service ───────────────────────────────────────
  produits   = this.svc.produits;   // Signal readonly
  nbActifs   = this.svc.nbActifs;
  nbRupture  = this.svc.nbRupture;
  prixMoyen  = this.svc.prixMoyen;

  // ── État local du composant ──────────────────────────────────
  chargement  = true;   // true pendant l'appel HTTP initial
  erreur      = false;  // true si l'API ne répond pas
  recherche       = '';
  categorieActive = 'Toutes';  // 'Toutes' = afficher TOUT sans filtre
  categories      = ['Toutes', 'Informatique', 'Mobile', 'Accessoires'];

  // ── Charger les produits au démarrage ────────────────────────
  ngOnInit(): void {
    this.chargement = true;
    this.erreur     = false;

    const sub = this.svc.chargerProduits().subscribe({
      next:     () => { this.chargement = false; },
      error:    () => { this.chargement = false; this.erreur = true; },
      complete: () => { this.chargement = false; }
    });

    this.subscription.add(sub);
  }

  // ── Nettoyage à la destruction du composant ──────────────────
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  // ── Getter : liste filtrée selon recherche + catégorie ───────
  // Si recherche = '' ET categorieActive = 'Toutes'
  // → retourne TOUS les produits sans aucun filtre
  get produitsFiltres(): Produit[] {
    return this.produits().filter(p => {

      // Filtre par nom (insensible à la casse)
      // Si recherche est vide → inclut toujours
      const matchNom = this.recherche === ''
        || p.nom.toLowerCase().includes(this.recherche.toLowerCase());

      // Filtre par description (si elle existe)
      const matchDesc = this.recherche === ''
        || (p.description?.toLowerCase().includes(this.recherche.toLowerCase()) ?? false);

      // Filtre par catégorie
      // 'Toutes' ou '' → pas de filtre, affiche tout
      const matchCat =
        this.categorieActive === 'Toutes' ||
        this.categorieActive === ''       ||
        p.categorie === this.categorieActive;

      // Le produit passe le filtre si :
      // (nom OU description contient la recherche) ET catégorie correspond
      return (matchNom || matchDesc) && matchCat;
    });
  }

  // ── Réinitialiser tous les filtres ───────────────────────────
  reinitialiserFiltres(): void {
    this.recherche       = '';
    this.categorieActive = 'Toutes';
  }

  // ── Actions de navigation ────────────────────────────────────
  voirDetail(id: number): void {
    this.router.navigate(['/produits', id]);
  }

  modifier(id: number): void {
    this.router.navigate(['/modifier', id]);
  }

  allerAjouter(): void {
    this.router.navigate(['/ajouter']);
  }

  // ── Actions CRUD déléguées au service ────────────────────────
  toggleActif(id: number): void {
    this.svc.toggleActif(id);
  }

  supprimer(id: number, nom: string): void {
    if (!confirm(`Supprimer "${nom}" définitivement ?`)) return;

    this.svc.supprimer(id).subscribe({ // svc.supprimer(id).subscribe({ c'est un observable, on s'abonne pour déclencher l'appel HTTP
      next:  () => {},   // le signal se met à jour automatiquement
      error: err => {
        console.error('Erreur suppression :', err);
        alert('Erreur lors de la suppression. Veuillez réessayer.');
      }
    });
  }
}