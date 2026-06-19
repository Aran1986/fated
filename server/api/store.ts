import { Router } from "express";

export const storeRouter = Router();

const STORE_PACKAGES = [
  {
    id: "pack_1",
    amount: 5,
    bonus: 0,
    priceValue: 5.00,
    priceLabel: "$5.00",
    title: "ARP Cash Starter Pack",
    description: "Get started with fundamental ecosystem balance.",
    popular: false,
    tokenType: "ARP_CASH"
  },
  {
    id: "pack_2",
    amount: 50,
    bonus: 0,
    priceValue: 50.00,
    priceLabel: "$50.00",
    title: "ARP Cash Alpha Pack",
    description: "Advanced ecosystem participation limits.",
    popular: false,
    tokenType: "ARP_CASH"
  },
  {
    id: "pack_3",
    amount: 2.5,
    bonus: 0,
    priceValue: 5.00,
    priceLabel: "$5.00",
    title: "ARPG Secure Pack",
    description: "Entry level ARPG accumulation.",
    popular: false,
    tokenType: "ARP_GOLD"
  },
  {
    id: "pack_4",
    amount: 25,
    bonus: 5,
    priceValue: 50.00,
    priceLabel: "$50.00",
    title: "ARPG Premium Pack",
    description: "Best value for massive cosmic testing and ecosystem participation.",
    popular: true,
    tokenType: "ARP_GOLD"
  }
];

storeRouter.get("/products", (req, res) => {
  res.json({ products: STORE_PACKAGES });
});
