// Real contact details, shown in the footer and on /contact.
// Anything left blank is hidden. With all three blank, Contact links are hidden too.
export const STORE = {
  phone: '',   // e.g. '+91 98xxxxxxxx'
  email: '',
  address: '',
}

export const hasContact = Boolean(STORE.phone || STORE.email || STORE.address)
