import db from "../db.server";

export function getOffers() {
  return db.offer.findMany({ orderBy: { createdAt: "desc" } });
}

export function createOffer(data) {
  return db.offer.create({ data });
}