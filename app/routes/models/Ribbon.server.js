import db from "../../db.server";

export function getRibbons() {
  return db.ribbon.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createRibbon(data) {
  return db.ribbon.create({ data });
}

export async function enableRibbon(id) {
  // disable all first
  await db.ribbon.updateMany({
    data: { isActive: false },
  });

  // enable selected
  return db.ribbon.update({
    where: { id },
    data: { isActive: true },
  });
}

export async function disableAllRibbons() {
  return db.ribbon.updateMany({
    data: { isActive: false },
  });
}

export async function deleteRibbon(id) {
  return db.ribbon.delete({ where: { id } });
}
