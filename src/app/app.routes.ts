import { Routes } from '@angular/router';
import { Produits } from './components/produits/produits';
import { ProduitDetail } from './components/produit-detail/produit-detail';
import { FormulaireAjout } from './components/formulaire-ajout/formulaire-ajout';
import { FormulaireModification } from './components/formulaire-modification/formulaire-modification';
import { provideHttpClient } from '@angular/common/http';

export const routes: Routes = [
  { path: '', redirectTo: 'produits', pathMatch: 'full' },
  { path: 'produits', component: Produits },
  { path: 'produits/:id', component: ProduitDetail },
  { path: 'ajouter', component: FormulaireAjout },
  { path: 'modifier/:id', component: FormulaireModification },
];
