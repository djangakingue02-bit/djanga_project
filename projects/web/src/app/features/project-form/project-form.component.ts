import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProjectService } from 'core';

@Component({
  selector: 'app-project-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './project-form.component.html',
  styleUrl: './project-form.component.css',
})
export class ProjectFormComponent {
  private readonly service = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly idParam = inject(ActivatedRoute).snapshot.paramMap.get('id');

  readonly id = this.idParam === null ? undefined : Number(this.idParam);
  readonly error = signal('');
  readonly busy = signal(this.id !== undefined); // bloque l'envoi pendant le chargement

  readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', Validators.maxLength(500)],
  });

  async ngOnInit() {
    if (this.id === undefined) return;
    try {
      const project = await this.service.getById(this.id);
      if (!project) {
        await this.router.navigateByUrl('/projects');
        return;
      }
      this.form.patchValue(project);
      this.busy.set(false);
    } catch {
      this.error.set('Impossible de charger le projet.');
    }
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      await this.service.save(this.form.getRawValue(), this.id);
      await this.router.navigateByUrl('/projects');
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Enregistrement impossible.');
      this.busy.set(false);
    }
  }
}