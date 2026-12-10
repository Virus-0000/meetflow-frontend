import api from './api'

// Request permission to join
export const requestAdmission = async (meetingCode) => {
  const response = await api.post(
    '/method/meetflow.admission.request_admission',
    {
      meeting_code: meetingCode,
    }
  )

  return response.data.message
}

// Check admission status
export const getAdmissionStatus = async (meetingCode) => {
  const response = await api.get(
    '/method/meetflow.admission.get_admission_status',
    {
      params: {
        meeting_code: meetingCode,
      },
    }
  )

  return response.data.message
}

// Retrieve waiting participants
export const getWaitingParticipants = async (meetingCode) => {
  const response = await api.get(
    '/method/meetflow.admission.get_waiting_participants',
    {
      params: {
        meeting_code: meetingCode,
      },
    }
  )

  return response.data.message
}

// Admit or deny participant
export const decideAdmission = async (
  meetingCode,
  requestName,
  decision
) => {
  const response = await api.post(
    '/method/meetflow.admission.decide_admission',
    {
      meeting_code: meetingCode,
      request_name: requestName,
      decision,
    }
  )

  return response.data.message
}

// Withdraw a waiting request
export const withdrawAdmission = async (meetingCode) => {
  const response = await api.post(
    '/method/meetflow.admission.withdraw_admission',
    {
      meeting_code: meetingCode,
    }
  )

  return response.data.message
}
// Remove participant from meeting
export const removeParticipant = async (
  meetingCode,
  participantIdentity
) => {
  const response = await api.post(
    '/method/meetflow.admission.remove_participant',
    {
      meeting_code: meetingCode,
      participant_identity: participantIdentity,
    }
  )

  return response.data.message
}