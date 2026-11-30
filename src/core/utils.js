export const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const pct = (value) => `${Math.max(0, Math.min(100, Math.round(value || 0)))}%`;
export const courseKey = (courseId, lessonId) => `${courseId}:${lessonId}`;
export const initials = (name = 'Learner') => name.trim().split(/\s+/).slice(0,2).map(part => part[0]?.toUpperCase() || '').join('') || 'L';
export const formatDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, {month:'short', day:'numeric'});
export const totalLessons = (course) => course?.lessons?.length || 0;
