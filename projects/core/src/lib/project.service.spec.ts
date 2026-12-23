import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ProjectRepository } from './project.repository';
import { ProjectService } from './project.service';

describe('ProjectService', () => {
  const repository = { create: vi.fn(), update: vi.fn() };
  let service: ProjectService;

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: ProjectRepository, useValue: repository }] });
    service = TestBed.inject(ProjectService);
  });

  it('refuse un nom trop court', async () => {
    await expect(service.save({ name: ' a ', description: '' })).rejects.toThrow('3 caractères');
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('nettoie les espaces avant la création', async () => {
    await service.save({ name: ' Intranet ', description: ' x ' });
    expect(repository.create).toHaveBeenCalledWith({ name: 'Intranet', description: 'x' });
  });
});