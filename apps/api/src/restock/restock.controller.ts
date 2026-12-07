import { Controller, Get, Query, BadRequestException } from "@nestjs/common";
import { RestockService } from "./restock.service";

@Controller("restock")
export class RestockController {
  constructor(private readonly restockService: RestockService) {}

  @Get()
  getSuggestions(@Query("householdId") householdId: string) {
    if (!householdId) {
      throw new BadRequestException("Household ID is required");
    }

    return this.restockService.getSuggestions(householdId);
  }
}
