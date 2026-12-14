import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lessons = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    shortTitle: z.string(),
    minutes: z.number(),
    /** Lessons with the most exam calculations. */
    priority: z.boolean(),
    /** One line for the lesson list. */
    summary: z.string(),
    idea: z.string(),
    analogy: z.string(),
    goals: z.array(z.string()),
    tryThis: z.string(),
  }),
});

const question = z.object({ id: z.string(), lesson: z.string(), question: z.string() });

const multipleChoice = defineCollection({
  loader: file('src/content/questions/multiple-choice.json'),
  schema: question
    .extend({ options: z.array(z.string()).min(2), answer: z.number(), explanation: z.string() })
    .refine((q) => q.answer in q.options, { message: 'answer must be the position of an option' }),
});

const shortAnswer = defineCollection({
  loader: file('src/content/questions/short-answer.json'),
  schema: question.extend({ answer: z.string() }),
});

const calculations = defineCollection({
  loader: file('src/content/questions/calculations.json'),
  schema: question.extend({ title: z.string(), steps: z.array(z.string()) }),
});

const formulas = defineCollection({
  loader: file('src/content/formulas.json'),
  schema: z.object({ lesson: z.string(), name: z.string(), latex: z.string() }),
});

const axes = { xLabel: z.string(), yLabel: z.string() };
const range = z.tuple([z.number(), z.number()]);
const series = z.array(z.object({ name: z.string(), values: z.array(z.number()) })).max(3);

const chart = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('lines'),
    ...axes,
    x: z.array(z.string()),
    yMin: z.number(),
    yMax: z.number(),
    hideY: z.boolean().default(false),
    series,
  }),
  z.object({
    kind: z.literal('scatter'),
    ...axes,
    xRange: range,
    yRange: range,
    points: z.array(range),
    line: z.object({ w: z.number(), b: z.number() }).optional(),
  }),
  z.object({
    kind: z.literal('bars'),
    ...axes,
    touching: z.boolean().default(false),
    labels: z.array(z.string()),
    values: z.array(z.number()),
  }),
  z.object({
    kind: z.literal('groupedBars'),
    yLabel: z.string(),
    labels: z.array(z.string()),
    yMax: z.number(),
    series,
  }),
  z.object({ kind: z.literal('box'), xLabel: z.string(), range, values: z.array(z.number()) }),
  z.object({
    kind: z.literal('confusion'),
    tp: z.number(),
    fp: z.number(),
    fn: z.number(),
    tn: z.number(),
  }),
]);

const cases = defineCollection({
  loader: file('src/content/cases.yaml'),
  schema: z.object({
    id: z.string(),
    lesson: z.string(),
    title: z.string(),
    scenario: z.string(),
    chart: chart.optional(),
    question: z.string(),
    points: z.array(z.string()),
    answer: z.string(),
  }),
});

export const collections = { lessons, multipleChoice, shortAnswer, calculations, formulas, cases };
