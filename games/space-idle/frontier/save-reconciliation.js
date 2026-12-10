export function revisionOf(document) {
  return Number.isSafeInteger(document?.revision) && document.revision > 0 ? document.revision : 0;
}

// A snapshot can only advance the exact revision from which it was derived.
export function reconcileSave(local, remote, signature) {
  if (!remote) return local ? (local.revision > 0 ? 'retain-local' : 'publish-local') : 'choose-start';
  if (!local) return 'take-cloud';
  if (local.revision > revisionOf(remote)) return 'retain-local';
  if (signature(local.state) === signature(remote.state)) return 'same';
  if (!local.dirty) return 'take-cloud';
  return local.revision > 0 && local.revision === revisionOf(remote)
    ? 'publish-local'
    : 'recover-local';
}
