# InstaWrapped mobile + friendship upgrade

## Included
- Responsive conversation rows that wrap long chat names and metadata on narrow screens.
- Mobile-safe sizing and overflow handling for dashboard cards and metric cards.
- Content-aware story-card typography for dense titles and descriptions.
- Friendship timeline for the most active one-to-one chat, using monthly message counts.
- Longest consecutive active-day streak for the top one-to-one chat.
- Additional Wrapped story for the friendship peak month.

## Privacy and data handling
- Message bodies are not displayed or retained by these additions.
- Timeline and streak calculations use message timestamps and conversation metadata only.
- No sender/reply-balance claims are made because the current parser does not preserve sender identity.

## Validation
- JSX syntax parsed successfully with the installed TypeScript compiler.
- Core analytics JavaScript passed `node --check`.
- Full ESLint/Vite build could not be run in this environment because dependency installation did not finish before timeout. Run the project's normal lint and build commands after applying.
