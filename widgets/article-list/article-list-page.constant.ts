export const ARTICLE_LIST_PAGE_BAR = { EYEBROW: 'ARCHIVE', TITLE: '글', COUNT_UNIT: '편' } as const

export const ARTICLE_LIST_LEDGER_LABEL = '글 목록'

export const ARTICLE_LIST_LEDGER_CLASS = '-mb-px flex flex-col'

export const ARTICLE_LIST_PENDING_GROUP_CLASS = 'group/article-list'

export const ARTICLE_LIST_RESULT_AREA_CLASS =
    'flex flex-1 flex-col bg-background transition-opacity duration-150 ease-standard group-has-[[data-article-link-pending]]/article-list:opacity-60 group-has-[[aria-busy=true]]/article-list:opacity-60'
