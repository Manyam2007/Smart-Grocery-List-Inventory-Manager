import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseFloatPipe,
} from "@nestjs/common";
import { InventoryService } from "./inventory.service";
import { Unit } from "@prisma/client";

@Controller("inventory")
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  getAll() {
    return this.inventoryService.getAll();
  }

  @Post()
  add(
    @Body()
    body: {
      name: string;
      qty: number;
      unit: Unit;
      householdId: string;
      expiryAt?: string;
      category?: string;
    },
  ) {
    return this.inventoryService.add(body);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() body: { qty?: number; expiryAt?: string },
  ) {
    return this.inventoryService.update(id, body);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.inventoryService.remove(id);
  }
}
