// Opens the site-wide "Join Our Family" popup (see components/join/JoinFamilyPopup)
export const JOIN_FAMILY_EVENT = 'ldce:join-family'

export function openJoinFamily() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(JOIN_FAMILY_EVENT))
  }
}
