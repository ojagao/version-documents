import { EventHandler } from '@create-figma-plugin/utilities'

export interface Comment {
  id: string
  author: string
  content: string
  timestamp: number
  category: 'operation' | 'design' | 'development'
}

export interface Document {
  id: string
  nodeId: string
  comments: Comment[]
}

export interface SaveDocumentHandler extends EventHandler {
  name: 'SAVE_DOCUMENT'
  handler: (document: Document) => void
}

export interface LoadDocumentHandler extends EventHandler {
  name: 'LOAD_DOCUMENT'
  handler: (nodeId: string) => void
}

export interface GetUserHandler extends EventHandler {
  name: 'GET_USER'
  handler: () => void
}

export interface DocumentLoadedHandler extends EventHandler {
  name: 'DOCUMENT_LOADED'
  handler: (document: Document | null) => void
}

export interface UserInfoHandler extends EventHandler {
  name: 'USER_INFO'
  handler: (user: { name: string }) => void
}
