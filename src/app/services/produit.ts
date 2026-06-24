// src/app/services/produit.ts
import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient }                            from '@angular/common/http';
import { Observable, tap, map }                  from 'rxjs';
import { Produit }                               from '../models/produit';

@Injectable({ providedIn: 'root' })
export class ProduitService {

  private http   = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/produits';

  // ── Signal privé — seul ce service peut modifier la liste ──
  private _produits = signal<Produit[]>([]);
  readonly produits  = this._produits.asReadonly();

  // ── Signals calculés ────────────────────────────────────────
  readonly nbActifs  = computed(() =>
    this._produits().filter(p => p.actif).length
  );
  readonly nbRupture = computed(() =>
    this._produits().filter(p => p.stock === 0).length
  );
  readonly prixMoyen = computed((): number => {
    const liste = this._produits();
    if (liste.length === 0) return 0;
    return Math.round(liste.reduce((s, p) => s + p.prix, 0) / liste.length);
  });

  // ── GET — charger TOUS les produits ─────────────────────────
  // Retourne un Observable pour que le composant puisse
  // gérer l'état de chargement (loading = true/false)
  chargerProduits(): Observable<Produit[]> {
    return this.http.get<Produit[]>(this.apiUrl).pipe( //pipe c'est une méthode qui permet de chaîner des opérateurs sur un Observable. Ici, on utilise tap pour effectuer un effet de bord (mettre à jour le signal) sans modifier la valeur émise par l'Observable.
      tap({
        next:  (data) => this._produits.set(data.map(p => this.normaliser(p))),
        error: (err)  => console.error('Erreur chargement produits :', err),
      })
    );
  }

  // récupérer directement depuis l'API par id 
  getProduit(id: number): Observable<Produit> {
    return this.http
      .get<Produit>(`${this.apiUrl}/${id}`)
      .pipe(map(p => this.normaliser(p)));
  }

  // GET — chercher dans le signal local (déjà chargé) 
  getById(id: number): Produit | undefined {
    return this._produits().find(p => p.id === id);
  }

  //  POST — créer un produit 
  ajouter(produit: Omit<Produit, 'id'>): Observable<Produit> {
    return this.http.post<Produit>(this.apiUrl, produit).pipe(
      tap(nouveauProduit => {
        const normalise = this.normaliser(nouveauProduit);
        this._produits.update(liste => [...liste, normalise]);
      })
    );
  }

  // PUT — modifier un produit existant 
  modifier(produit: Produit): Observable<Produit> {
    return this.http
      .put<Produit>(`${this.apiUrl}/${produit.id}`, produit)
      .pipe(
        tap(produitModifie => {
          const normalise = this.normaliser(produitModifie);
          this._produits.update(liste =>
            liste.map(p => p.id === normalise.id ? normalise : p)
          );
        })
      );
  }

  //  DELETE — supprimer un produit 
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe( //pipe 
      tap(() => {
        this._produits.update(liste => liste.filter(p => p.id !== id));
      })
    );
  }

  // ── PATCH — basculer actif / inactif 
  // Utilise l'endpoint dédié /api/produits/{id}/toggle de Spring Boot
  toggleActif(id: number): void {
    this.http
      .patch<Produit>(`${this.apiUrl}/${id}/toggle`, {})
      .pipe(map(p => this.normaliser(p)))
      .subscribe({
        next:  produitMisAJour => {
          this._produits.update(liste =>
            liste.map(p => p.id === id ? produitMisAJour : p)
          );
        },
        error: err => console.error('Erreur toggle actif :', err),
      });
  }

  //  Utilitaire — s'assure que id est toujours un number 
  // Spring Boot retourne parfois les ids en string selon la config
  private normaliser(produit: Produit): Produit {
    return { ...produit, id: Number(produit.id) };
  }
}