import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ExpiryAlertsService {
  constructor(private prisma: PrismaService) {}

  async getAlerts(householdId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(today.getDate() + 7);

    const inventory = await this.prisma.inventoryLot.findMany({
      where: {
        item: { householdId },
        expiryAt: { not: null },
      },
      include: { item: true },
      orderBy: { expiryAt: "asc" },
    });

    return inventory.map((lot) => {
      const expiry = new Date(lot.expiryAt!);
      expiry.setHours(0, 0, 0, 0);

      const daysLeft = Math.ceil(
        (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
      );

      let status = "SAFE";

      if (daysLeft < 0) status = "EXPIRED";
      else if (daysLeft <= 3) status = "CRITICAL";
      else if (daysLeft <= 7) status = "WARNING";

      return {
        id: lot.id,
        itemName: lot.item.name,
        category: lot.item.category,
        quantity: lot.qty,
        unit: lot.unit,
        expiryAt: lot.expiryAt,
        daysLeft,
        status,
      };
    });
  }
}
