export interface Produit {
   id: number;
   nom: string;
   prix: number;
   stock: number; 
   categorie: string; 
   actif: boolean; 
   description?: string;
}