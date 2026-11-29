import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type { CandidateApi, PlatformSupportTicket } from '../contracts'
import { crmSeed, emptyCrmData, fixtureAccounts, getAdminSeed, organizations, platformData, stores } from '../fixtures'

import type { MockContext } from './context'
import { sameStore } from './helpers'

import { demoPassword } from '../fixtures/identity'

export function createWorkspaceApi(context: MockContext): Pick<CandidateApi, 'authenticate' | 'signOut' | 'availableStores' | 'platform' | 'admin' | 'crm' | 'updateCustomer' | 'appendComplaintFollowUp' | 'appendSupportTicketReply'> {
  const {
    issued,
    customers,
    followUps,
    supportTickets,
    profileAudit,
    requireStaff,
    requireStore,
    isPrimaryFixture,
  } = context
  return {
    authenticate(email, password) {
      const account = fixtureAccounts.find((item) => item.email === email.trim().toLowerCase())
      if (!account || password !== demoPassword) {
        throw new ApiError('UNAUTHENTICATED', apiErrorCopy.invalidCredentials)
      }
      const grants = account.stores.map((scope) => Object.freeze({ ...scope }))
      const session = Object.freeze({ ...account, stores: Object.freeze(grants) })
      issued.add(session)
      return session
    },

    signOut(session) {
      issued.delete(session)
    },

    availableStores(session) {
      requireStaff(session)
      return structuredClone(stores.filter((store) => session.stores.some((grant) => sameStore(grant, store))))
    },

    platform(session) {
      requireStaff(session, ['superadmin'])
      return structuredClone({
        ...platformData,
        supportTickets: platformData.supportTickets.map((ticket) => supportTickets.get(ticket.id) ?? ticket),
      })
    },

    admin(session, scope) {
      const store = requireStore(session, scope, ['admin'])
      const organization = organizations.find((item) => item.id === store.organizationId)
      if (!organization) throw new ApiError('NOT_FOUND', apiErrorCopy.organizationNotFound)
      const allowedStores = organization.stores.filter((item) => session.stores.some((grant) => sameStore(grant, item)))
      const data = getAdminSeed(store, { ...organization, stores: allowedStores })
      const activity = isPrimaryFixture(scope) ? [...profileAudit].reverse().concat(data.activity) : data.activity
      const team = data.team.map((person) => ({
        ...person,
        storeIds: person.storeIds.filter((id) => allowedStores.some((allowedStore) => allowedStore.id === id)),
      }))
      return structuredClone({ ...data, activity, team })
    },

    crm(session, scope) {
      requireStore(session, scope, ['crm'])
      if (!isPrimaryFixture(scope)) return structuredClone(emptyCrmData)
      return structuredClone({
        ...crmSeed,
        customers: crmSeed.customers.map((customer) => customers.get(customer.id) ?? customer),
        complaints: crmSeed.complaints.map((complaint) => followUps.get(complaint.id) ?? complaint),
      })
    },

    updateCustomer(session, scope, customerId, values) {
      requireStore(session, scope, ['crm'])
      const original = isPrimaryFixture(scope) && crmSeed.customers.find((item) => item.id === customerId)
      if (!original) throw new ApiError('NOT_FOUND', apiErrorCopy.customerNotFound)
      const name = values.name.trim()
      const reason = values.reason.trim()
      if (!name || !reason) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerChangeRequired)
      const customer = { ...(customers.get(customerId) ?? original), name, serviceNote: values.serviceNote.trim() }
      customers.set(customerId, customer)
      profileAudit.push({
        id: `crm-profile-${profileAudit.length + 1}`,
        title: 'Profil pelanggan diperbarui',
        description: `${session.name} · Perubahan profil CRM`,
        time: new Date().toISOString(),
        period: 'Hari Ini',
        reason,
      })
      return structuredClone(customer)
    },

    appendComplaintFollowUp(session, scope, complaintId, values) {
      requireStore(session, scope, ['crm'])
      const original = isPrimaryFixture(scope) && crmSeed.complaints.find((item) => item.id === complaintId)
      if (!original) throw new ApiError('NOT_FOUND', apiErrorCopy.complaintNotFound)
      const message = values.message.trim()
      if (!message || (values.visibility !== 'Publik' && values.visibility !== 'Internal')) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.followUpRequired)
      }
      const current = followUps.get(complaintId) ?? original
      const complaint = {
        ...current,
        timeline: [...current.timeline, { id: `${complaintId}-${current.timeline.length + 1}`, message, visibility: values.visibility }],
      }
      followUps.set(complaintId, complaint)
      return structuredClone(complaint)
    },

    appendSupportTicketReply(session, ticketId, values) {
      requireStaff(session, ['superadmin'])
      const original = platformData.supportTickets.find((item) => item.id === ticketId)
      if (!original) throw new ApiError('NOT_FOUND', apiErrorCopy.ticketNotFound)
      const body = values.body.trim()
      if (!body || (values.visibility !== 'Publik' && values.visibility !== 'Internal')) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.ticketReplyRequired)
      }
      const current = supportTickets.get(ticketId) ?? original
      const updated: PlatformSupportTicket = {
        ...current,
        messages: [
          ...current.messages,
          {
            id: `${ticketId}-${current.messages.length + 1}`,
            author: `${session.name} (${session.roleLabel})`,
            visibility: values.visibility,
            body,
            time: 'Baru saja',
          },
        ],
      }
      supportTickets.set(ticketId, updated)
      return structuredClone(updated)
    },
  }
}
