import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import {
  countByType,
  filterInstitutes,
  flagEmoji,
  formatCoordinates,
  typeLabel,
} from '../../utils/ror-utils';

@Component({
  selector: 'app-favorites-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.scss',
})
export class FavoritesPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly favoritesService = inject(FavoritesService);

  readonly search = new FormControl('', { nonNullable: true });
  readonly country = new FormControl('', { nonNullable: true });
  readonly term = signal('');
  readonly countryFilter = signal('');
  readonly confirmClear = signal(false);

  readonly flagEmoji = flagEmoji;
  readonly formatCoordinates = formatCoordinates;
  readonly typeLabel = typeLabel;

  readonly countries = computed(() => {
    const map = new Map<string, string>();
    for (const f of this.favoritesService.favorites()) if (f.countryCode) map.set(f.countryCode, f.countryName);
    return [...map.entries()].map(([code, name]) => ({ code, name })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  });

  readonly filtered = computed(() => {
    const byCountry = this.countryFilter()
      ? this.favoritesService.favorites().filter((f) => f.countryCode === this.countryFilter())
      : this.favoritesService.favorites();
    return filterInstitutes(byCountry, this.term());
  });

  readonly byType = computed(() => countByType(this.favoritesService.favorites()));

  ngOnInit(): void {
    this.search.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.term.set(v));
    this.country.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.countryFilter.set(v));
  }

  remove(id: string): void {
    this.favoritesService.remove(id);
  }

  clear(): void {
    if (!this.confirmClear()) {
      this.confirmClear.set(true);
      return;
    }
    this.favoritesService.clear();
    this.confirmClear.set(false);
  }
}
