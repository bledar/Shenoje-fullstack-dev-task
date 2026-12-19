// Runs one request per id in parallel and waits for all of them, even if
// some fail (Promise.allSettled). Used by the trash's "restore / delete
// selected", which call the single-note endpoints once per note.
// Returns { doneIds, failures: [{ id, error }] }.
export async function settleEach(ids, request) {
  const results = await Promise.allSettled(ids.map((id) => request(id)));
  const doneIds = [];
  const failures = [];
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') doneIds.push(ids[i]);
    else failures.push({ id: ids[i], error: result.reason });
  });
  return { doneIds, failures };
}
