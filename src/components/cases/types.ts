import type { CollectionEntry } from 'astro:content';

export type CaseStudy = CollectionEntry<'cases'>['data'];
export type CaseChartData = NonNullable<CaseStudy['chart']>;
