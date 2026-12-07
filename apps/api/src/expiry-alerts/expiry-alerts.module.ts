import { Module } from "@nestjs/common";
import { ExpiryAlertsController } from "./expiry-alerts.controller";
import { ExpiryAlertsService } from "./expiry-alerts.service";

@Module({
  controllers: [ExpiryAlertsController],
  providers: [ExpiryAlertsService],
})
export class ExpiryAlertsModule {}
