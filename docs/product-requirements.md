# Product requirements

## Purpose

A small monthly tracker for recording the value of each financial category on the first day of the month and seeing how values change over time.

## Requirements

- Users create named categories and optional nested subcategories, and can rename or delete them later on a dedicated Categories page.
- On the monthly check-in, users enter or update one euro value for each category or subcategory.
- The selected month is the only time period shown. A saved value can be corrected without creating a duplicate.
- Parent category values are calculated from subcategories; each value is counted once.
- Show the total, each category's value, and its change from the previous month when both months have values.
- Show monthly totals over time and leave gaps for months without recorded values.
- Missing values are visibly missing; show progress for how many categories have been recorded.
- Save data in browser localStorage behind the repository interface. Keep existing saved values when the app is updated.
- Category edits are persisted through the same repository as monthly values; renaming a category does not detach its saved history.
- Deleting a category archives it from future tracking rather than removing its record. Its captured values remain visible in past months, and the category can be restored.
- Support English and Portuguese, defaulting to English.

## Out of scope

Transaction entry, income and expense reports, budgets, bank synchronization, multiple currencies, and shared accounts.
