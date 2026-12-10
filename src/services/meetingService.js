import api from './api'

// Create a meeting
export const createMeeting = async (
  meetingTitle = 'Instant Meeting',
  description = ''
) => {
  const response = await api.post(
    '/method/meetflow.api.create_meeting',
    {
      meeting_title: meetingTitle,
      description: description,
    }
  )

  return response.data.message
}

// Join a meeting
export const joinMeeting = async (meetingCode) => {
  const response = await api.post(
    '/method/meetflow.api.join_meeting',
    {
      meeting_code: meetingCode,
    }
  )

  return response.data.message
}

// Get LiveKit access token
export const getLiveKitToken = async (meetingCode) => {
  const response = await api.post(
    '/method/meetflow.api.get_livekit_token',
    {
      meeting_code: meetingCode,
    }
  )

  return response.data.message
}

// Start a meeting
export const startMeeting = async (meetingCode) => {
  const response = await api.post(
    '/method/meetflow.api.start_meeting',
    {
      meeting_code: meetingCode,
    }
  )

  return response.data.message
}


// End a meeting
export const endMeeting = async (meetingCode) => {
  const response = await api.post(
    '/method/meetflow.api.end_meeting',
    {
      meeting_code: meetingCode,
    }
  )

  return response.data.message
}


// Schedule a meeting
export const scheduleMeeting = async (
  meetingTitle,
  scheduledStart,
  description = ''
) => {
  const response = await api.post(
    '/method/meetflow.api.schedule_meeting',
    {
      meeting_title: meetingTitle,
      scheduled_start: scheduledStart,
      description: description,
    }
  )

  return response.data.message
}

// Get upcoming meetings
export const getUpcomingMeetings = async () => {
  const response = await api.get(
    '/method/meetflow.api.get_upcoming_meetings'
  )

  return response.data.message
}

// Reschedule an existing meeting
export const rescheduleMeeting = async (
  meetingCode,
  meetingTitle,
  scheduledStart,
  description = ''
) => {
  const response = await api.post(
    '/method/meetflow.api.reschedule_meeting',
    {
      meeting_code: meetingCode,
      meeting_title: meetingTitle,
      scheduled_start: scheduledStart,
      description: description,
    }
  )

  return response.data.message
}


// Cancel a scheduled meeting
export const cancelMeeting = async (meetingCode) => {
  const response = await api.post(
    '/method/meetflow.api.cancel_meeting',
    {
      meeting_code: meetingCode,
    }
  )

  return response.data.message
}

// Get meeting history
export const getMeetingHistory = async (
  page = 1,
  search = '',
  status = 'All'
) => {
  const response = await api.get(
    '/method/meetflow.api.get_meeting_history',
    {
      params: {
        page,
        search,
        status,
      },
    }
  )

  return response.data.message
}

// Get meeting details and attendance
export const getMeetingDetails = async (meetingCode) => {
  const response = await api.get(
    '/method/meetflow.api.get_meeting_details',
    {
      params: {
        meeting_code: meetingCode,
      },
    }
  )

  return response.data.message
}


// Retrieve open meetings
export const getOpenMeetings = async () => {
  const response = await api.get(
    '/method/meetflow.api.get_open_meetings'
  )

  return response.data.message
}