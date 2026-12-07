import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class RestockService {
  constructor(private prisma: PrismaService) {}

  async getSuggestions(householdId: string) {
    const inventory = await this.prisma.inventoryLot.findMany({
      where: {
        item: { householdId },
      },
      include: { item: true },
    });

    const grouped = new Map<string, {
      itemId: string;
      name: string;
      category: string | null;
      unit: string;
      available: number;
    }>();

    for (const lot of inventory) {
      const existing = grouped.get(lot.itemId);
      const available = Math.max(0, lot.qty - lot.consumedQty);

      if (existing) {
        existing.available += available;
      } else {
        grouped.set(lot.itemId, {
          itemId: lot.itemId,
          name: lot.item.name,
          category: lot.item.category,
          unit: lot.unit,
          available,
        });
      }
    }

    return Array.from(grouped.values())
      .filter((item) => item.available <= 2)
      .map((item) => ({
        itemId: item.itemId,
        itemName: item.name,
        category: item.category,
        availableQuantity: item.available,
        unit: item.unit,
        suggestedQuantity: Math.max(0, 5 - item.available),
        status: item.available === 0 ? "OUT_OF_STOCK" : "LOW_STOCK",
      }))
      .sort((a, b) => a.availableQuantity - b.availableQuantity);
  }
}
