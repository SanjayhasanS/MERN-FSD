const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/

export const validateName = (name) => {
  if (!name.trim()) return 'Name is required'
}

export const validateEmail = (email) => {
  if (!email.trim()) return 'Email is required'
  if (!EMAIL_REGEX.test(email.trim())) return 'Please provide a valid email address'
}

export const validatePassword = (password) => {
  if (!PASSWORD_REGEX.test(password)) {
    return 'Password needs 8+ characters with an uppercase letter, a lowercase letter and a special character'
  }
}

export const validateAge = (age) => {
  if (!Number.isInteger(Number(age)) || Number(age) < 18) {
    return 'Age must be a whole number, 18 or above'
  }
}
