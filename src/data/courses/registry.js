// Content modules are registered here. Course pages and assessment runners
// consume this registry without course-specific application changes.
import { phase5Courses as priorityCoreCourses } from './phase5-core.js';
import { phase6Courses as foundationCourses } from './phase6-foundations.js';
import { phase7Courses as statisticsAndMarketsCourses } from './phase7-statistics-markets.js';
import { phase8Courses as advancedFinanceCourses } from './phase8-advanced-finance.js';
import { phase9Courses as riskResearchCourses } from './phase9-risk-research.js';
import { phase10Courses as systematicResearchCourses } from './phase10-systematic-research.js';
import { curriculumCompletionCourses } from './phase14-curriculum-completion.js';

export const phase5Courses = {
  ...priorityCoreCourses,
  ...foundationCourses,
  ...statisticsAndMarketsCourses,
  ...advancedFinanceCourses,
  ...riskResearchCourses,
  ...systematicResearchCourses,
  ...curriculumCompletionCourses
};

export const phase5CourseIds = Object.keys(phase5Courses);
