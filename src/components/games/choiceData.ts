import type { Choice } from './ChoiceRound';

const LEARNING = [
  'Regression',
  'Classification',
  'Clustering',
  'Dimensionality reduction',
  'Semi-supervised',
  'Reinforcement',
];

const learning = (prompt: string, answer: string, why: string): Choice => ({
  prompt,
  options: LEARNING,
  answer: LEARNING.indexOf(answer),
  why,
});

export const LEARNING_CASES: Choice[] = [
  learning(
    'Predict how many dollars a customer will spend on health care next year.',
    'Regression',
    'The output is a continuous number, learned from labelled history.',
  ),
  learning(
    'Decide whether a bank transaction is fraud or not.',
    'Classification',
    'Two categories, learned from labelled transactions.',
  ),
  learning(
    'Group shoppers by behaviour. Nobody has named the groups yet.',
    'Clustering',
    'No labels, and the goal is groups.',
  ),
  learning(
    'A program learns chess by winning and losing games.',
    'Reinforcement',
    'It learns from rewards and penalties.',
  ),
  learning(
    'You have 100 labelled X-rays and 50,000 unlabelled ones, and want to use both.',
    'Semi-supervised',
    'A few labels combined with many unlabelled examples.',
  ),
  learning(
    'Compress 64 pixel features into 2, without labels.',
    'Dimensionality reduction',
    'Fewer variables. Here it is feature extraction.',
  ),
  learning(
    'Recognise which digit, 0 to 9, is in an image.',
    'Classification',
    'The digit is a category, not a quantity. There are ten classes.',
  ),
  learning(
    'Estimate tomorrow’s temperature in °C.',
    'Regression',
    'The output is a continuous number.',
  ),
  learning(
    'A robot learns to walk by falling over and trying again.',
    'Reinforcement',
    'Feedback from its own actions is reinforcement.',
  ),
  learning(
    'Sort thousands of articles into topics that no one has defined.',
    'Clustering',
    'Undefined topics mean no labels, so it is clustering.',
  ),
];

const chart = (prompt: string, answer: string, others: string[], why: string): Choice => {
  const options = [answer, ...others].sort();
  return { prompt, options, answer: options.indexOf(answer), why };
};

export const CHART_CASES: Choice[] = [
  chart(
    'Show how the weekly price of rice changed over two years.',
    'Line graph',
    ['Pie chart', 'Histogram', 'Scatter plot'],
    'It is change over time, along an ordered axis.',
  ),
  chart(
    'Show the distribution of 500 exam scores.',
    'Histogram',
    ['Line graph', 'Pie chart', 'Scatter plot'],
    'Numerical data cut into bins shows the distribution.',
  ),
  chart(
    'See whether taller students also weigh more.',
    'Scatter plot',
    ['Bar chart', 'Histogram', 'Pie chart'],
    'It asks about the relationship between two numerical variables.',
  ),
  chart(
    'Compare the number of students in five departments.',
    'Bar chart',
    ['Histogram', 'Line graph', 'Scatter plot'],
    'Departments are categories, so use separate bars.',
  ),
  chart(
    'Find unusual salaries in three companies, side by side.',
    'Box plot',
    ['Area chart', 'Line graph', 'Pie chart'],
    'Box plots show the five-number summary and mark outliers.',
  ),
  chart(
    'Show how one family splits a single month’s budget into four parts.',
    'Pie chart',
    ['Box plot', 'Histogram', 'Scatter plot'],
    'A few proportions of one whole.',
  ),
  chart(
    'For each of four shops, show total sales and how much each product adds.',
    'Stacked bar',
    ['Box plot', 'Histogram', 'Pie chart'],
    'It shows the parts of a total, in each category.',
  ),
  chart(
    'Show monthly rainfall and stress how large the amounts are.',
    'Area chart',
    ['Box plot', 'Pie chart', 'Scatter plot'],
    'An area chart is a line with shading that stresses magnitude.',
  ),
];

const METRICS = ['Precision', 'Recall', 'MAE', 'R²'];
const metric = (prompt: string, answer: string, why: string): Choice => ({
  prompt,
  options: METRICS,
  answer: METRICS.indexOf(answer),
  why,
});

export const METRIC_CASES: Choice[] = [
  metric(
    'A missed cancer patient could die. Which metric matters most?',
    'Recall',
    'Recall asks how many of the real positives were found.',
  ),
  metric(
    'A good email in the spam folder could cost you a job offer. Which metric matters most?',
    'Precision',
    'Precision asks how many flagged emails really were spam.',
  ),
  metric(
    '“On average, how many dollars is the price prediction off by?”',
    'MAE',
    'The mean absolute error is in the same unit as the target.',
  ),
  metric(
    '“How much of the variation in house prices does the model explain?”',
    'R²',
    'R² is the share of variance explained.',
  ),
];
