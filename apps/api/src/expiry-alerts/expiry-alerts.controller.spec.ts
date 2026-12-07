import { Test, TestingModule } from '@nestjs/testing';
import { ExpiryAlertsController } from './expiry-alerts.controller';

describe('ExpiryAlertsController', () => {
  let controller: ExpiryAlertsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ExpiryAlertsController],
    }).compile();

    controller = module.get<ExpiryAlertsController>(ExpiryAlertsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
