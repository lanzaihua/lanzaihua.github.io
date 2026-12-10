const SUBJECTS = ['gaodai', 'shufen', 'jieji', 'xijing'];

function string(value, limit = 240) {
  return typeof value === 'string' ? value.slice(0, limit) : '';
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

function fields(value, keys) {
  return Object.fromEntries(keys.map(key => [key, string(value?.[key])]));
}

export function summarizeNotebook(state) {
  const entries = {};
  const counts = {};
  for (const subject of SUBJECTS) {
    const items = list(state.entries[subject]);
    counts[subject] = {
      entries: items.length,
      mastered: items.filter(item => item?.status === 'mastered').length,
      templates: list(state.userTemplates?.[subject]).length,
      bank: list(state.userBank?.[subject]).length
    };
    entries[subject] = items.filter(item => item?.id).slice(-100).map(item => ({
      ...fields(item, ['id', 'code', 'chapter', 'status', 'date', 'createdAt', 'updatedAt', 'source', 'type', 'templateTitle']),
      summary: string(item.summary || item.title),
      stars: Number(item.stars) || 0,
      points: list(item.points).slice(0, 5).map(point => string(point, 120)),
      errorTypes: list(item.errorTypes).slice(0, 10).map(error => string(error, 60)),
      tags: list(item.tags).slice(0, 10).map(tag => string(tag, 60)),
      review: { nextAt: string(item.review?.nextAt) }
    }));
  }
  const finalExam = state.finalExam || {};
  const prefs = state.prefs || {};
  return {
    entries,
    counts,
    noteBooks: list(state.noteBooks).filter(book => book?.id).slice(-100).map(book => ({
      ...fields(book, ['id', 'title', 'subject', 'createdAt', 'updatedAt']),
      cover: /^[a-z-]{1,30}$/.test(book.cover || '') ? book.cover : '',
      pages: list(book.pages).slice(0, 2000).map(() => ({}))
    })),
    knowledgeNotes: list(state.knowledgeNotes).filter(note => note?.id).slice(-80).map(note => ({
      ...fields(note, ['id', 'title', 'subject', 'createdAt', 'updatedAt']),
      tags: list(note.tags).slice(0, 10).map(tag => string(tag, 60)),
      body: string(note.body, 480)
    })),
    kbSeeded: state.kbSeeded === true,
    finalExam: {
      ...fields(finalExam, ['date', 'subject']),
      duration: Number(finalExam.duration) || 120,
      done: Object.fromEntries(Object.entries(finalExam.done || {}).slice(-366).filter(([date]) => /^\d{4}-\d{2}-\d{2}$/.test(date)).map(([date, done]) => [date, !!done])),
      papers: list(finalExam.papers).filter(paper => paper?.id).slice(-50).map(paper => ({
        ...fields(paper, ['id', 'title', 'subject', 'createdAt', 'updatedAt']),
        duration: Number(paper.duration) || 120,
        items: []
      }))
    },
    prefs: fields(prefs, ['userName', 'theme', 'lang', 'finalSection'])
  };
}
