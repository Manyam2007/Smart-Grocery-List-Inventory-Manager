import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from "@nestjs/common";
import { GroceryListService } from "./grocery-list.service";
import { Unit } from "@prisma/client";

@Controller("grocery-lists")
export class GroceryListController {
  constructor(private readonly groceryService: GroceryListService) {}

  @Get()
  getLists(@Query("householdId") householdId: string) {
    return this.groceryService.getLists(householdId);
  }

  @Post()
  createList(
    @Body() body: { householdId: string; title: string },
  ) {
    return this.groceryService.createList(body.householdId, body.title);
  }

  @Post(":listId/entries")
  addEntry(
    @Param("listId") listId: string,
    @Body()
    body: {
      itemId?: string;
      customText?: string;
      qty?: number;
      unit?: Unit;
    },
  ) {
    return this.groceryService.addEntry(listId, body);
  }

  @Patch("entries/:id")
  updateEntry(
    @Param("id") id: string,
    @Body() body: { checked: boolean },
  ) {
    return this.groceryService.updateEntry(id, body.checked);
  }

  @Delete("entries/:id")
  removeEntry(@Param("id") id: string) {
    return this.groceryService.removeEntry(id);
  }
}
