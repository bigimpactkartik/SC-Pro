export interface ChatMessage {
  id: number
  sender: string
  message: string
  timestamp: string
}

export interface ChatConversation {
  id: number
  student: string
  lastMessage: string
  timestamp: string
  unread: boolean
}
