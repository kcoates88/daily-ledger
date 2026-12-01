DAILY LEDGER — PRIVATE SPENDING & WEIGHT TRACKER

Included:
- Monthly spending total and budget remaining
- Expense entries with category, payment method, date and note
- Category spending breakdown and optional category limits
- Daily weight entries, weight history and trend chart
- JSON backup/restore and CSV expense export
- Offline support after the first successful load
- No account, subscription, analytics, or server-side storage

IMPORTANT PRIVACY / BACKUP NOTES
Your entries are stored in IndexedDB in the browser on the device you use.
They do not automatically sync to another device. Export a JSON backup regularly.
Clearing Safari/Chrome website data can erase the app's local records.

HOW TO PUT IT ON YOUR IPHONE FOR FREE
This is a Progressive Web App (PWA). It needs to be served over HTTPS to install
reliably and to enable offline caching. One free way:

1. Create a free GitHub account if you don't already have one.
2. Create a new public repository named daily-ledger.
3. Upload all files and the icons folder from this package to the repository root.
4. In the repository, open Settings > Pages.
5. Under Build and deployment, choose Deploy from a branch, select main and /(root), then Save.
6. Wait for GitHub Pages to publish the site. Open the published HTTPS address in Safari.
7. Tap Share > Add to Home Screen > Add.

After the first visit, the app can work offline. Use the same iPhone/browser profile
to access your saved data. The app does not send your financial or weight entries
to GitHub; GitHub hosts only the app files.

To use it on a computer during setup, you can also serve the folder with any local
static web server. Opening index.html directly may allow local data entry, but PWA
installation/offline caching requires HTTPS or localhost.

This is a starter app, not a bank connection or financial adviser. Expenses are
entered manually. It currently tracks spending, not income or account balances.
