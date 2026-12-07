import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { PrismaModule } from "./prisma/prisma.module";
import { InventoryModule } from "./inventory/inventory.module";
import { GroceryListModule } from "./grocery-list/grocery-list.module";
import { ExpiryAlertsModule } from "./expiry-alerts/expiry-alerts.module";
import { RestockModule } from "./restock/restock.module";

@Module({
  imports: [
    PrismaModule,
    InventoryModule,
    GroceryListModule,
    ExpiryAlertsModule,
    RestockModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
