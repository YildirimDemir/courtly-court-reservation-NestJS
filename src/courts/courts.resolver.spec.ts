import { Test, TestingModule } from '@nestjs/testing';
import { CourtsResolver } from './courts.resolver';
import { CourtsService } from './courts.service';

describe('CourtsResolver', () => {
  let resolver: CourtsResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CourtsResolver, CourtsService],
    }).compile();

    resolver = module.get<CourtsResolver>(CourtsResolver);
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });
});
