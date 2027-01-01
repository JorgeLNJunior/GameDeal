import { isSameDay } from './time'

describe('isSameDay', () => {
  it('should return true if two dates are equal', () => {
    const d1 = new Date('01/01/1990 00:00:00')
    const d2 = new Date('01/01/1990 00:00:00')

    expect(isSameDay(d1, d2)).toBe(true)
  })

  it('should return true if two dates are equal but the times are not', () => {
    const d1 = new Date('01/01/1990 22:15:45')
    const d2 = new Date('01/01/1990 09:22:13')

    expect(isSameDay(d1, d2)).toBe(true)
  })

  it('should return false if two dates are not equal because of diferent days', () => {
    const d1 = new Date('01/01/1990 00:00:00')
    const d2 = new Date('02/01/1990 00:00:00')

    expect(isSameDay(d1, d2)).toBe(false)
  })

  it('should return false if two dates are not equal because of diferent months', () => {
    const d1 = new Date('01/01/1990 00:00:00')
    const d2 = new Date('01/02/1990 00:00:00')

    expect(isSameDay(d1, d2)).toBe(false)
  })

  it('should return false if two dates are not equal because of diferent years', () => {
    const d1 = new Date('01/01/1990 00:00:00')
    const d2 = new Date('01/01/1991 00:00:00')

    expect(isSameDay(d1, d2)).toBe(false)
  })
})
