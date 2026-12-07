import { Controller, Get, Query, BadRequestException } from "@nestjs/common";
import { ExpiryAlertsService } from "./expiry-alerts.service";

@Controller("expiry-alerts")
export class ExpiryAlertsController {
  constructor(private readonly expiryService: ExpiryAlertsService) {}

  @Get()
  getAlerts(@Query("householdId") householdId: string) {
    if (!householdId) {
      throw new BadRequestException("Household ID is required");
    }

    return this.expiryService.getAlerts(householdId);
  }
}
