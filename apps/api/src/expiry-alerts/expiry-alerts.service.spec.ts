import { Test, TestingModule } from '@nestjs/testing';
import { ExpiryAlertsService } from './expiry-alerts.service';

describe('ExpiryAlertsService', () => {
  let service: ExpiryAlertsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExpiryAlertsService],
    }).compile();

    service = module.get<ExpiryAlertsService>(ExpiryAlertsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
