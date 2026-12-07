import { Test, TestingModule } from '@nestjs/testing';
import { GroceryListController } from './grocery-list.controller';

describe('GroceryListController', () => {
  let controller: GroceryListController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GroceryListController],
    }).compile();

    controller = module.get<GroceryListController>(GroceryListController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
