import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Unit } from "@prisma/client";

@Injectable()
export class GroceryListService {
  constructor(private prisma: PrismaService) {}

  async getLists(householdId: string) {
    return this.prisma.groceryList.findMany({
      where: { householdId },
      include: { entries: { include: { item: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async createList(householdId: string, title: string) {
    if (!householdId || !title?.trim()) {
      throw new BadRequestException("Household ID and title are required");
    }

    return this.prisma.groceryList.create({
      data: { householdId, title: title.trim() },
    });
  }

  async addEntry(
    listId: string,
    data: {
      itemId?: string;
      customText?: string;
      qty?: number;
      unit?: Unit;
    },
  ) {
    const list = await this.prisma.groceryList.findUnique({
      where: { id: listId },
    });

    if (!list) throw new NotFoundException("Grocery list not found");

    if (!data.itemId && !data.customText?.trim()) {
      throw new BadRequestException("Provide an item ID or custom item name");
    }

    return this.prisma.groceryEntry.create({
      data: {
        listId,
        itemId: data.itemId,
        customText: data.customText?.trim(),
        qty: data.qty,
        unit: data.unit,
        source: "MANUAL",
      },
      include: { item: true },
    });
  }

  async updateEntry(id: string, checked: boolean) {
    const entry = await this.prisma.groceryEntry.findUnique({
      where: { id },
    });

    if (!entry) throw new NotFoundException("Grocery entry not found");

    return this.prisma.groceryEntry.update({
      where: { id },
      data: { checked },
      include: { item: true },
    });
  }

  async removeEntry(id: string) {
    const entry = await this.prisma.groceryEntry.findUnique({
      where: { id },
    });

    if (!entry) throw new NotFoundException("Grocery entry not found");

    return this.prisma.groceryEntry.delete({ where: { id } });
  }
}
