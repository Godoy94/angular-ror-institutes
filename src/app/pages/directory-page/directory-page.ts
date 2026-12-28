import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { FacetOption, Institute } from '../../models/ror.models';
import { FavoritesService } from '../../services/favorites.service';
import { RorService } from '../../services/ror.service';
import {
  SUGGESTIONS,
  filterInstitutes,
  flagEmoji,
  formatCoordinates,
  formatNumber,
  mapUrl,
  statusLabel,
  totalPages,
  typeLabel,
} from '../../utils/ror-utils';

@Component({
  selector: 'app-directory-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './directory-page.html',
  styleUrl: './directory-page.scss',
})
export class DirectoryPageComponent implements OnInit {
  private readonly api = inject(RorService);
  private readonly destroyRef = inject(DestroyRef);
  readonly favoritesService = inject(FavoritesService);

  readonly suggestions = SUGGESTIONS;
  readonly typeLabel = typeLabel;
  readonly statusLabel = statusLabel;
  readonly flagEmoji = flagEmoji;
  readonly formatCoordinates = formatCoordinates;
  readonly formatNumber = formatNumber;
  readonly mapUrl = mapUrl;

  readonly form = new FormGroup({
    query: new FormControl('universidade', { nonNullable: true }),
    country: new FormControl('', { nonNullable: true }),
    type: new FormControl('', { nonNullable: true }),
  });
  readonly refine = new FormControl('', { nonNullable: true });

  readonly items = signal<Institute[]>([]);
  readonly total = signal(0);
  readonly countries = signal<FacetOption[]>([]);
  readonly types = signal<FacetOption[]>([]);
  readonly page = signal(1);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly searchedQuery = signal('');
  readonly refineTerm = signal('');
  readonly selected = signal<Institute | null>(null);

  private sub: Subscription | null = null;

  readonly visibleItems = computed(() => filterInstitutes(this.items(), this.refineTerm()));
  readonly pages = computed(() => totalPages(this.total()));
  readonly countryCount = computed(() => new Set(this.items().map((i) => i.countryCode).filter(Boolean)).size);

  ngOnInit(): void {
    this.refine.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.refineTerm.set(v));
    this.search();
  }

  submit(): void {
    this.search();
  }

  useSuggestion(term: string): void {
    this.form.controls.query.setValue(term);
    this.search();
  }

  changeFilter(): void {
    this.search();
  }

  clearFilters(): void {
    this.form.patchValue({ country: '', type: '' });
    this.search();
  }

  search(page = 1): void {
    const { query, country, type } = this.form.getRawValue();
    this.page.set(page);
    this.loading.set(true);
    this.error.set(null);
    this.searchedQuery.set(query.trim());
    this.selected.set(null);
    this.sub?.unsubscribe();
    this.sub = this.api.search(query, country, type, page).subscribe({
      next: (result) => {
        this.items.set(result.items);
        this.total.set(result.total);
        if (result.countries.length) this.countries.set(result.countries);
        if (result.types.length) this.types.set(result.types);
        this.loading.set(false);
      },
      error: () => {
        this.items.set([]);
        this.total.set(0);
        this.loading.set(false);
        this.error.set('Não foi possível consultar o ROR agora. Verifique sua conexão e tente novamente.');
      },
    });
  }

  retry(): void {
    this.search(this.page());
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.pages() || page === this.page() || this.loading()) return;
    this.search(page);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  select(item: Institute): void {
    this.selected.set(this.selected()?.id === item.id ? null : item);
  }

  toggleFavorite(item: Institute): void {
    this.favoritesService.toggle(item);
  }

  relationshipLabel(type: string): string {
    const labels: Record<string, string> = {
      parent: 'Organização superior',
      child: 'Organização vinculada',
      related: 'Relacionada',
      predecessor: 'Antecessora',
      successor: 'Sucessora',
    };
    return labels[type] ?? type;
  }
}
