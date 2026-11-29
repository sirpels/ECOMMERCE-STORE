export type CategoryId =
  | "mens-ready-to-wear"
  | "womens-ready-to-wear"
  | "womens-bags"
  | "fabrics";

export type DemonstrationPrice = {
  amount: number;
  currency: "NGN";
  illustrative: true;
};

export type BaseProduct = {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  aliases: readonly string[];
  relatedTerms?: readonly string[];
  colours: readonly string[];
  demonstration: true;
};

export type ReadyToWearProduct = BaseProduct & {
  category: "mens-ready-to-wear" | "womens-ready-to-wear";
  images: { model: string; fabric: string };
  material: string;
  designInspiration: string;
  whyBuy: string;
  price: DemonstrationPrice;
  sizes: readonly string[];
};

export type BagProduct = BaseProduct & {
  category: "womens-bags";
  images: { product: string };
  material: string;
  price: DemonstrationPrice;
};

export type FabricProduct = BaseProduct & {
  category: "fabrics";
  images: { detail: string };
};

export type CatalogueProduct = ReadyToWearProduct | BagProduct | FabricProduct;