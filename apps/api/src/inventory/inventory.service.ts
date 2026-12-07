import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Unit } from "@prisma/client";

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async getAll() {
    return this.prisma.inventoryLot.findMany({
      include: { item: true },
      orderBy: { boughtAt: "desc" },
    });
  }

  async add(data: {
    name: string;
    qty: number;
    unit: Unit;
    householdId: string;
    expiryAt?: string;
    category?: string;
  }) {
    if (!data.householdId || !data.name || data.qty <= 0) {
      throw new BadRequestException("Name, householdId and a positive quantity are required");
    }

    const item = await this.prisma.item.create({
      data: {
        householdId: data.householdId,
        name: data.name,
        defaultUnit: data.unit,
        category: data.category,
      },
    });

    return this.prisma.inventoryLot.create({
      data: {
        itemId: item.id,
        qty: data.qty,
        unit: data.unit,
        expiryAt: data.expiryAt ? new Date(data.expiryAt) : undefined,
      },
      include: { item: true },
    });
  }

  async update(id: string, data: { qty?: number; expiryAt?: string }) {
    const existing = await this.prisma.inventoryLot.findUnique({
      where: { id },
    });

    if (!existing) throw new NotFoundException("Inventory item not found");

    return this.prisma.inventoryLot.update({
      where: { id },
      data: {
        qty: data.qty,
        expiryAt: data.expiryAt ? new Date(data.expiryAt) : undefined,
      },
      include: { item: true },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.inventoryLot.findUnique({
      where: { id },
    });

    if (!existing) throw new NotFoundException("Inventory item not found");

    return this.prisma.inventoryLot.delete({ where: { id } });
  }
}
