import { demoPassword } from './identity'

/**
 * Deterministic customer accounts for the mock adapter only.
 * They are not production credentials and no email is ever sent.
 */
export type CustomerAccountSeed = Readonly<{
  id: string
  name: string
  email: string
  phone: string
  address?: string
  emailVerified: boolean
  password: string
  memberId?: string
  membershipStatus?: string
  resetToken?: string
}>

export const customerAccountsSeed: readonly CustomerAccountSeed[] = [
  {
    id: 'siti-aminah',
    name: 'Ibu Siti Aminah',
    email: 'siti.aminah@wargamandiri.id',
    phone: '0812-3456-1048',
    address: 'Condongcatur, Sleman',
    emailVerified: true,
    password: demoPassword,
    resetToken: 'mock-reset-siti-aminah',
  },
  {
    id: 'rina-kusuma',
    name: 'Mbak Rina Kusuma',
    email: 'rina.kusuma@wargamandiri.id',
    phone: '0812-7788-7721',
    address: 'Mlati, Sleman',
    emailVerified: true,
    password: demoPassword,
  },
  {
    id: 'ahmad-fauzi',
    name: 'Bapak Ahmad Fauzi',
    email: 'ahmad.fauzi@wargamandiri.id',
    phone: '0812-3390-3391',
    address: 'Sariharjo, Sleman',
    emailVerified: true,
    password: demoPassword,
  },
  {
    id: 'sri-wahyuni',
    name: 'Ibu Sri Wahyuni',
    email: 'sri.wahyuni@wargamandiri.id',
    phone: '0812-4490-6120',
    address: 'Ngaglik, Sleman',
    emailVerified: true,
    password: demoPassword,
    memberId: 'KSU-ANG-0019',
    membershipStatus: 'Anggota Aktif',
  },
  {
    id: 'budi-unverified',
    name: 'Budi Calon Anggota',
    email: 'budi.unverified@wargamandiri.id',
    phone: '0812-0000-1111',
    emailVerified: false,
    password: demoPassword,
  },
]

export const customerCartSeed: Readonly<Record<string, readonly { productId: string; quantity: number }[]>> = {
  'siti-aminah': [{ productId: 'myk-grg-1l', quantity: 1 }],
}
