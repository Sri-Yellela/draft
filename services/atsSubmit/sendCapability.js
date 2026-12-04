// ⭐ A257 · The one door to a REAL keyed submit. A channel's submit() is a dry run unless it is called through this
// symbol, and the only production module allowed to import it is services/applicationRecords.js
// (test/atsSubmitChannel.test.js guards that), so a real application is always recorded with its evidence.
export const SEND_FOR_RECORD = Symbol("atsSubmit.sendForRecord");
