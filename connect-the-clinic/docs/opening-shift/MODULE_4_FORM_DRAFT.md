# Module 4 check-in: Addresses and masks

The real Module 4 Forms are built. They're in the connect-the-clinic Forms folder:

- `module-4/forms-spec.json`
- `module-4/Build_Module4_Forms.gs`
- `module-4/START_HERE.md`

`Build_Opening_Shift_Forms.gs`, one folder up, makes all five Forms.

Until the student Form is published, the game says "Your teacher will post it on Google Classroom" and shows no link. Once it's published:

1. Put its link in `dist/apprentice/modules.js` (`MODULE_ADDRESSES.form`).
2. Update the test in `tests/apprentice/module.test.js` that expects no Module 4 link.
3. Run `npm test`.

Outcome: IBDS 3.4. Finer alignment: ALIGNMENT PENDING.
